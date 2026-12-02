import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Eye,
  Star,
  Check,
  CheckCircle2,
  AlertCircle,
  Truck,
  ShieldCheck,
  Feather,
  Gift,
  Mail,
  Instagram,
  Facebook,
  Twitter,
  Clock,
  ArrowRight,
  Award,
  SearchX,
  ChevronDown,
} from 'lucide-react';
import { api } from './api/client.js';
import { PRODUCTS as FALLBACK_PRODUCTS, REVIEWS as FALLBACK_REVIEWS, FAQ_ITEMS as FALLBACK_FAQS } from './data/products.js';
import Navbar from './components/Navbar.jsx';
import ProductCard from './components/ProductCard.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import WishlistDrawer from './components/WishlistDrawer.jsx';
import ProductModal from './components/ProductModal.jsx';
import SkinQuizModal from './components/SkinQuizModal.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import OrderTrackingModal from './components/OrderTrackingModal.jsx';

const CURRENCIES = {
  USD: { symbol: '$', rate: 1.0 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  INR: { symbol: '₹', rate: 84.5 },
};

const COMMUNITY_IMAGES = [
  'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1608248597359-009d13f9fcfe?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=400&q=80',
];

function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);
  const [faqs, setFaqs] = useState(FALLBACK_FAQS);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [apiConnected, setApiConnected] = useState(false);

  const [currency, setCurrency] = useState('USD');
  const [cart, setCart] = useState(() => loadSaved('lumea_cart', []));
  const [wishlist, setWishlist] = useState(() => loadSaved('lumea_wishlist', []));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [toast, setToast] = useState(null);

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    localStorage.setItem('lumea_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('lumea_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    let active = true;
    Promise.all([api.getProducts(), api.getReviews(), api.getFaqs()])
      .then(([prodRes, revRes, faqRes]) => {
        if (!active) return;
        if (prodRes.products?.length) setProducts(prodRes.products);
        if (revRes.reviews?.length) setReviews(revRes.reviews);
        if (faqRes.faqs?.length) setFaqs(faqRes.faqs);
        setApiConnected(true);
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const formatPrice = (amount) => {
    const { symbol, rate } = CURRENCIES[currency];
    const value = amount * rate;
    const formatted = value % 1 === 0 ? value.toFixed(0) : value.toFixed(2);
    return `${symbol}${formatted}`;
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#E5C07B', '#D87A68', '#FFFFFF'],
      });
    } catch {
      // Confetti optional
    }
  };

  const addToCart = (product, quantity = 1, shade = null) => {
    setCart((prev) => {
      const itemKey = `${product.id}-${shade?.name || 'default'}`;
      const existing = prev.find((item) => item.key === itemKey);
      if (existing) {
        return prev.map((item) =>
          item.key === itemKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, key: itemKey, selectedShade: shade, quantity }];
    });
    showToast(`Added "${product.name}" to your bag`);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key === key) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    showToast('Item removed from your bag', 'info');
  };

  const toggleWishlist = (product) => {
    if (wishlist.some((p) => p.id === product.id)) {
      setWishlist((prev) => prev.filter((p) => p.id !== product.id));
      showToast('Removed from your Wishlist', 'info');
    } else {
      setWishlist((prev) => [...prev, product]);
      showToast('Saved to your Wishlist');
    }
  };

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const appliedDiscount = appliedPromo?.discount || 0;
  const discountAmount = subtotal * appliedDiscount;
  const freeShippingThreshold = 50.0;
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 8.5;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyPromo = async (codeToApply) => {
    try {
      const data = await api.validatePromo(codeToApply);
      setAppliedPromo({ code: data.code, discount: data.discount });
      setPromoCode(data.code);
      showToast(`Promo ${data.code} applied! ${(data.discount * 100).toFixed(0)}% OFF`);
      triggerCelebration();
    } catch (err) {
      showToast(err.message || "Invalid code. Try 'GLOW20'!", 'error');
    }
  };

  const handlePlaceOrder = async (customer) => {
    const payload = {
      customer,
      promoCode: appliedPromo?.code || null,
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        selectedShade: item.selectedShade || null,
      })),
    };
    const data = await api.createOrder(payload);
    setIsCheckoutOpen(false);
    setCart([]);
    setAppliedPromo(null);
    setPromoCode('');
    setOrderSuccess(data.order);
    triggerCelebration();
    // Refresh stock from backend
    api.getProducts().then((res) => {
      if (res.products?.length) setProducts(res.products);
    }).catch(() => {});
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await api.subscribeNewsletter(newsletterEmail);
      showToast(data.message);
      setNewsletterEmail('');
      triggerCelebration();
    } catch (err) {
      showToast(err.message || 'Please enter a valid email address.', 'error');
    }
  };

  const handleAddRoutineToCart = async (routineProducts, code) => {
    routineProducts.forEach((p) => addToCart(p, 1, p.shades ? p.shades[0] : null));
    if (code) {
      await handleApplyPromo(code);
    }
    setIsCartOpen(true);
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          product.name.toLowerCase().includes(q) ||
          product.subtitle.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [products, activeCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-stone-900 selection:bg-gold-500 selection:text-white">
      <Navbar
        currency={currency}
        setCurrency={setCurrency}
        currencies={CURRENCIES}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        wishlistCount={wishlist.length}
        cartCount={cart.reduce((total, item) => total + item.quantity, 0)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
      />

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-noir-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-gold-500/40">
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-gold-400" />
          )}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#F7F3EA] via-[#FDFBF7] to-[#FDFBF7] py-16 lg:py-24 border-b border-stone-200/60">
          <div className="absolute inset-0 hero-glow pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-400/15 border border-gold-500/30 text-gold-700 text-xs font-semibold tracking-widest uppercase">
                  <Award className="w-3.5 h-3.5 text-gold-600" />
                  <span>2026 Parisian Beauty Excellence Laureate</span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-noir-900 leading-[1.15] font-normal">
                  The Poetry of <br />
                  <span className="italic font-serif font-light text-gold-700">
                    Luminous Botanicals
                  </span>{' '}
                  &amp; 24K Gold.
                </h1>

                <p className="text-stone-600 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Handcrafted in Grasse and Paris. We blend rare organic Alpine floras with clinically
                  proven biotechnical actives to reveal your most youthful, celestial radiance.
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                  <a
                    href="#collection"
                    className="bg-noir-900 hover:bg-stone-800 text-white px-8 py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4 text-gold-400" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsQuizOpen(true)}
                    className="bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 px-6 py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-gold-600" />
                    <span>Find Your Routine</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-8 border-t border-stone-200/80 max-w-md mx-auto lg:mx-0 text-center lg:text-left">
                  <div>
                    <div className="text-lg font-serif font-bold text-noir-900">100%</div>
                    <div className="text-[11px] text-stone-500 uppercase tracking-wider">
                      Cruelty-Free
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-serif font-bold text-noir-900">15+</div>
                    <div className="text-[11px] text-stone-500 uppercase tracking-wider">
                      Rare Botanicals
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-serif font-bold text-noir-900">4.9 ★</div>
                    <div className="text-[11px] text-stone-500 uppercase tracking-wider">
                      12,000+ Reviews
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 relative">
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-gold-300 via-rose-200 to-amber-100 opacity-60 blur-lg -z-10" />
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                    <img
                      src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80"
                      alt="Luméa Luxury Cosmetics"
                      className="w-full h-[460px] object-cover object-center transform hover:scale-105 transition-transform duration-700"
                    />

                    {products[0] && (
                      <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-lg border border-stone-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-gold-600 uppercase tracking-wider">
                            Featured Elixir
                          </span>
                          <h4 className="font-serif text-sm font-bold text-stone-900">
                            {products[0].name}
                          </h4>
                          <div className="text-xs text-stone-600 font-semibold">
                            {formatPrice(products[0].price)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(products[0])}
                          className="bg-noir-900 hover:bg-gold-600 text-white p-2.5 rounded-full transition"
                          title="Quick View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Bar */}
        <section className="bg-white border-b border-stone-200 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="flex flex-col items-center space-y-1">
                <Truck className="w-6 h-6 text-gold-600 mb-1" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Free Express Delivery
                </h5>
                <p className="text-[11px] text-stone-500">
                  Orders over $50 with carbon-neutral transit
                </p>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <ShieldCheck className="w-6 h-6 text-gold-600 mb-1" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  30-Day Radiant Guarantee
                </h5>
                <p className="text-[11px] text-stone-500">Love your glow or 100% money back</p>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <Feather className="w-6 h-6 text-gold-600 mb-1" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Clean Botanical Actives
                </h5>
                <p className="text-[11px] text-stone-500">No parabens, sulfates, or microplastics</p>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <Gift className="w-6 h-6 text-gold-600 mb-1" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  2 Free Deluxe Samples
                </h5>
                <p className="text-[11px] text-stone-500">Included with every single order</p>
              </div>
            </div>
          </div>
        </section>

        {/* Product Catalog */}
        <section id="collection" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-stone-200 gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-gold-600 font-bold">
                Curated Formulation
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-noir-900">
                The Luméa Haute Collection
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs text-stone-800 font-medium focus:ring-1 focus:ring-gold-500 focus:outline-none"
                >
                  <option value="featured">Featured &amp; Curated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              <span className="text-xs bg-stone-100 text-stone-600 px-3 py-1.5 rounded-full font-medium">
                {filteredProducts.length} Products
              </span>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-stone-200">
              <SearchX className="w-12 h-12 text-stone-400 mx-auto mb-3" />
              <h3 className="font-serif text-xl font-bold text-stone-800 mb-1">
                No products match your criteria
              </h3>
              <p className="text-sm text-stone-500 mb-4">
                Try clearing your search keyword or switching categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="bg-noir-900 text-white text-xs uppercase tracking-wider px-5 py-2.5 rounded-full font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.some((w) => w.id === product.id)}
                  formatPrice={formatPrice}
                  onToggleWishlist={toggleWishlist}
                  onQuickView={setSelectedProduct}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          )}
        </section>

        {/* Skin Consultation Promo Banner */}
        <section className="bg-gradient-to-r from-rose-900 via-stone-900 to-noir-900 text-white py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center md:text-left">
              <span className="text-xs font-bold text-gold-400 uppercase tracking-widest">
                AI Botanical Skin Analysis
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-light">
                Unsure which formulation suits your complexion?
              </h3>
              <p className="text-stone-300 text-sm max-w-lg">
                Take our 60-second diagnostic consultation to decode your skin barrier and receive a
                personalized French botanical regimen with 20% off.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsQuizOpen(true)}
              className="bg-gold-500 hover:bg-gold-400 text-noir-900 px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-widest shadow-xl transition hover:scale-105 whitespace-nowrap flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Skin Quiz</span>
            </button>
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="py-20 bg-stone-50/70 border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs uppercase tracking-widest text-gold-600 font-bold">
                Real Transformations
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900 mt-1">
                Loved by Beauty Connoisseurs
              </h2>
              <p className="text-stone-500 text-sm mt-2">
                Over 15,000 verified reviews across 42 countries. Click any product to leave yours.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {reviews.slice(0, 3).map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white p-7 rounded-2xl border border-stone-200/90 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex text-amber-400 mb-3">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    {rev.title && (
                      <h4 className="font-serif text-sm font-bold text-stone-900 mb-1.5">{rev.title}</h4>
                    )}
                    <p className="text-stone-700 text-sm italic leading-relaxed mb-6">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center gap-3">
                    <img
                      src={rev.avatar}
                      alt={rev.author}
                      className="w-10 h-10 rounded-full object-cover border border-gold-300"
                    />
                    <div>
                      <h5 className="text-xs font-bold text-stone-900">{rev.author}</h5>
                      <span className="text-[10px] text-stone-400">
                        {rev.role} • {rev.product}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs uppercase tracking-widest text-gold-600 font-bold">
              Atelier Concierge
            </span>
            <h2 className="font-serif text-3xl font-normal text-stone-900 mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between text-sm font-semibold text-stone-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gold-600 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-xs text-stone-600 leading-relaxed border-t border-stone-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Community Grid */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs uppercase tracking-widest text-gold-600 font-bold">
              @LUMEA.BEAUTE
            </span>
            <h3 className="font-serif text-2xl font-normal text-stone-900">#LumeaGlow Community</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {COMMUNITY_IMAGES.map((img, i) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden group relative cursor-pointer">
                <img
                  src={img}
                  alt="Community"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                  <Instagram className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Newsletter */}
        <section className="bg-cream-100 py-16 border-t border-stone-200">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <Mail className="w-8 h-8 text-gold-600 mx-auto mb-3" />
            <h3 className="font-serif text-3xl text-stone-900 font-normal">
              Join the Luméa Private Club
            </h3>
            <p className="text-stone-600 text-sm mt-2 mb-6">
              Enjoy an immediate 20% voucher, private atelier previews, and invitations to our
              masterclasses.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-grow px-5 py-3 rounded-full text-xs bg-white border border-stone-300 focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
              <button
                type="submit"
                className="bg-noir-900 hover:bg-black text-white px-8 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-noir-900 text-stone-400 py-16 border-t border-stone-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="space-y-4">
              <span className="block font-serif text-2xl tracking-[0.2em] font-bold text-white">
                LUMÉA
              </span>
              <p className="text-stone-400 leading-relaxed text-xs">
                Haute Parfumerie &amp; Botanical Skincare crafted with French artisanal discipline and
                pure biocompatible botanical actives.
              </p>
              <div className="flex space-x-3 text-stone-300">
                <span className="p-2 bg-stone-800 rounded-full hover:text-gold-400 cursor-pointer">
                  <Instagram className="w-4 h-4" />
                </span>
                <span className="p-2 bg-stone-800 rounded-full hover:text-gold-400 cursor-pointer">
                  <Facebook className="w-4 h-4" />
                </span>
                <span className="p-2 bg-stone-800 rounded-full hover:text-gold-400 cursor-pointer">
                  <Twitter className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-white font-bold uppercase tracking-wider mb-4">Collection</h4>
              <ul className="space-y-2.5">
                <li>
                  <a href="#collection" className="hover:text-gold-400 transition">
                    24K Radiance Serums
                  </a>
                </li>
                <li>
                  <a href="#collection" className="hover:text-gold-400 transition">
                    Velvet Lipsticks
                  </a>
                </li>
                <li>
                  <a href="#collection" className="hover:text-gold-400 transition">
                    Barrier Repair Creams
                  </a>
                </li>
                <li>
                  <a href="#collection" className="hover:text-gold-400 transition">
                    Extrait de Parfum
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold uppercase tracking-wider mb-4">
                Customer Atelier
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <button
                    type="button"
                    className="hover:text-gold-400 transition"
                    onClick={() => setIsQuizOpen(true)}
                  >
                    Skin Diagnostic Quiz
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="hover:text-gold-400 transition"
                    onClick={() => setIsTrackingOpen(true)}
                  >
                    Order Tracking
                  </button>
                </li>
                <li>
                  <span className="hover:text-gold-400 transition cursor-pointer">
                    30-Day Radiant Guarantee
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold uppercase tracking-wider mb-4">
                Parisian Flagship
              </h4>
              <p className="leading-relaxed">
                28 Rue du Faubourg Saint-Honoré
                <br />
                75008 Paris, France
                <br />
                concierge@lumeaparis.com
                <br />
                +33 1 42 68 55 00
              </p>
              <div className="mt-4 pt-4 border-t border-stone-800 flex items-center gap-2 text-gold-400">
                <Clock className="w-4 h-4" />
                <span>Mon - Sat: 10:00 - 19:30 CET</span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[11px]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    apiConnected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span>{apiConnected ? 'Backend API Connected' : 'Offline Catalog Mode'}</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
            <p>© 2026 LUMÉA PARIS. All Rights Reserved. Clean &amp; Cruelty-Free certified.</p>
            <div className="flex space-x-6">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        subtotal={subtotal}
        discountAmount={discountAmount}
        appliedDiscount={appliedDiscount}
        shippingFee={shippingFee}
        finalTotal={finalTotal}
        freeShippingThreshold={freeShippingThreshold}
        promoCode={promoCode}
        setPromoCode={setPromoCode}
        onApplyPromo={handleApplyPromo}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeFromCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        formatPrice={formatPrice}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        formatPrice={formatPrice}
        onMoveToBag={(item) => {
          addToCart(item, 1, item.shades ? item.shades[0] : null);
          toggleWishlist(item);
        }}
        onRemove={toggleWishlist}
      />

      <ProductModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlist.some((w) => w.id === selectedProduct.id) : false}
        formatPrice={formatPrice}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onToggleWishlist={toggleWishlist}
        onReviewSubmitted={(updatedProduct, newReview) => {
          setProducts((prev) =>
            prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
          );
          setSelectedProduct(updatedProduct);
          setReviews((prev) => [newReview, ...prev]);
          showToast('Thank you! Your review has been published.');
        }}
      />

      <SkinQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        formatPrice={formatPrice}
        onAddRoutineToCart={handleAddRoutineToCart}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        finalTotal={finalTotal}
        formatPrice={formatPrice}
        onPlaceOrder={handlePlaceOrder}
      />

      <OrderTrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        formatPrice={formatPrice}
      />

      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md" />
          <div className="relative bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl z-10 text-center space-y-4 border border-gold-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold text-gold-600 uppercase tracking-widest block">
              Order Successfully Placed
            </span>
            <h3 className="font-serif text-2xl font-bold text-stone-900">
              Merci for Choosing Luméa!
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Your order reference is{' '}
              <strong className="text-stone-900 font-mono">{orderSuccess.id}</strong>. Status:{' '}
              <span className="font-semibold text-emerald-700">{orderSuccess.status}</span>.
            </p>
            <div className="bg-stone-50 p-3 rounded-xl text-xs text-stone-700">
              Total Paid: <strong>{formatPrice(orderSuccess.total)}</strong>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrderSuccess(null);
                  setIsTrackingOpen(true);
                }}
                className="flex-1 border border-stone-300 text-stone-800 py-3 rounded-full text-xs font-bold tracking-wider uppercase"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => setOrderSuccess(null)}
                className="flex-1 bg-noir-900 text-white py-3 rounded-full text-xs font-bold tracking-wider uppercase"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
