import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readDb, writeDb, validatePromoCode } from './data/store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FREE_SHIPPING_THRESHOLD = Number(process.env.FREE_SHIPPING_THRESHOLD) || 50;
const STANDARD_SHIPPING_FEE = Number(process.env.STANDARD_SHIPPING_FEE) || 8.5;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((s) => s.trim()) }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'lumea-paris-api', timestamp: new Date().toISOString() });
});

app.get('/api/products', (req, res) => {
  const { category, search, sort } = req.query;
  const db = readDb();
  let items = [...db.products];

  if (category && category !== 'All') {
    items = items.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  }

  if (search) {
    const q = String(search).toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (sort === 'price-low') items.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') items.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') items.sort((a, b) => b.rating - a.rating);

  res.json({ products: items, total: items.length });
});

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = readDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const productReviews = db.reviews.filter((r) => r.productId === id || r.product === product.name);
  res.json({ product, reviews: productReviews });
});

app.post('/api/products/:id/reviews', (req, res) => {
  const id = Number(req.params.id);
  const { author, rating, title, comment } = req.body || {};

  if (!author?.trim() || !comment?.trim()) {
    return res.status(400).json({ error: 'Author name and review comment are required.' });
  }

  const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const db = readDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const newReview = {
    id: Date.now(),
    productId: id,
    product: product.name,
    author: author.trim(),
    role: 'Verified Buyer',
    rating: numericRating,
    title: (title || 'Luméa Review').trim(),
    comment: comment.trim(),
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    date: 'Just now'
  };

  db.reviews.unshift(newReview);
  const totalScore = product.rating * product.reviewsCount + numericRating;
  product.reviewsCount += 1;
  product.rating = Number((totalScore / product.reviewsCount).toFixed(1));
  writeDb(db);

  res.status(201).json({ review: newReview, product });
});

app.get('/api/reviews', (_req, res) => {
  const db = readDb();
  res.json({ reviews: db.reviews });
});

app.get('/api/faqs', (_req, res) => {
  const db = readDb();
  res.json({ faqs: db.faqs || [] });
});

app.post('/api/promo/validate', (req, res) => {
  const { code } = req.body || {};
  const match = validatePromoCode(code);
  if (!match) {
    return res.status(400).json({ valid: false, error: "Invalid promo code. Try 'GLOW20' or 'LUMEA10'." });
  }
  res.json({ valid: true, ...match });
});

app.post('/api/quiz/recommend', (req, res) => {
  const { goal = 'Glass Skin Radiance', skinType = 'Combination' } = req.body || {};
  const db = readDb();

  const goalMap = {
    'Glass Skin Radiance': [1, 10, 12],
    'Deep Barrier Hydration': [3, 7, 12],
    'Anti-Wrinkle & Firming': [1, 8, 11],
    'Pore & Redness Calm': [7, 3, 9]
  };

  const ids = goalMap[goal] || [1, 3, 8];
  const recommended = ids
    .map((id) => db.products.find((p) => p.id === id))
    .filter(Boolean);

  res.json({
    goal,
    skinType,
    promoCode: 'GLOW20',
    summary: `Tailored for ${skinType} skin seeking ${goal.toLowerCase()}.`,
    products: recommended
  });
});

app.post('/api/orders', (req, res) => {
  const { customer, items, promoCode } = req.body || {};

  if (!customer?.fullName?.trim() || !customer?.email?.trim() || !customer?.address?.trim()) {
    return res.status(400).json({ error: 'Please complete your name, email, and shipping address.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your shopping bag is empty.' });
  }

  const db = readDb();
  const normalizedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = db.products.find((p) => p.id === Number(item.productId || item.id));
    if (!product) {
      return res.status(400).json({ error: `Product ID ${item.productId || item.id} not found.` });
    }
    const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    subtotal += product.price * qty;
    product.stock = Math.max(0, (product.stock ?? 25) - qty);
    normalizedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      selectedShade: item.selectedShade || null,
      image: product.image
    });
  }

  const promo = validatePromoCode(promoCode);
  const discountRate = promo ? promo.discount : 0;
  const discountAmount = Number((subtotal * discountRate).toFixed(2));
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number(Math.max(0, subtotal - discountAmount + shippingFee).toFixed(2));

  const order = {
    id: `LUM-${Math.floor(100000 + Math.random() * 900000)}`,
    status: 'Preparing in Parisian Atelier',
    createdAt: new Date().toISOString(),
    customer: {
      fullName: customer.fullName.trim(),
      email: customer.email.trim(),
      address: customer.address.trim(),
      city: (customer.city || '').trim(),
      postalCode: (customer.postalCode || '').trim()
    },
    items: normalizedItems,
    promoCode: promo ? promo.code : null,
    subtotal: Number(subtotal.toFixed(2)),
    discountAmount,
    shippingFee,
    total
  };

  db.orders.unshift(order);
  writeDb(db);

  res.status(201).json({ order });
});

app.get('/api/orders/:orderId', (req, res) => {
  const orderId = String(req.params.orderId).trim().toUpperCase();
  const db = readDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) {
    return res.status(404).json({ error: `Order "${orderId}" was not found.` });
  }
  res.json({ order });
});

app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const db = readDb();
  const exists = db.newsletter.some((entry) => entry.email === cleanEmail);

  if (!exists) {
    db.newsletter.push({ email: cleanEmail, subscribedAt: new Date().toISOString() });
    writeDb(db);
  }

  res.status(exists ? 200 : 201).json({
    subscribed: true,
    alreadySubscribed: exists,
    voucherCode: 'GLOW20',
    message: exists
      ? 'You are already part of the Luméa Private Club! Your voucher code is GLOW20.'
      : 'Merci! Welcome to the Luméa Private Club. Enjoy 20% off with code GLOW20.'
  });
});

// Serve built Vite frontend if frontend/dist/ exists
const distDir = path.resolve(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`LUMÉA PARIS Backend API running at http://localhost:${PORT}`);
});
