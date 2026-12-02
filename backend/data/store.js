import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PRODUCTS, REVIEWS, FAQ_ITEMS } from '../../frontend/src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

const PROMO_CODES = {
  GLOW20: { code: 'GLOW20', discount: 0.2, description: '20% off your Parisian ritual' },
  LUMEA10: { code: 'LUMEA10', discount: 0.1, description: '10% off welcome privilege' },
  VIP15: { code: 'VIP15', discount: 0.15, description: '15% off Private Club reward' }
};

function createInitialDb() {
  return {
    products: PRODUCTS.map((p) => ({
      ...p,
      stock: p.stock ?? 25
    })),
    reviews: REVIEWS.map((r) => ({
      ...r,
      productId: PRODUCTS.find((p) => p.name === r.product)?.id || 1
    })),
    faqs: FAQ_ITEMS,
    orders: [],
    newsletter: []
  };
}

export function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }
}

export function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export function validatePromoCode(code) {
  if (!code || typeof code !== 'string') return null;
  return PROMO_CODES[code.trim().toUpperCase()] || null;
}
