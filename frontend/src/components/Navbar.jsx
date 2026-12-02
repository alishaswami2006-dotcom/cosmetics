import React from 'react';
import { Sparkles, ShoppingBag, Heart, Search, X, ChevronDown, Package } from 'lucide-react';

export default function Navbar({
  currency,
  setCurrency,
  currencies,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  wishlistCount,
  cartCount,
  onOpenWishlist,
  onOpenCart,
  onOpenQuiz,
  onOpenTracking,
}) {
  return (
    <>
      <div className="bg-noir-900 text-gold-400 text-xs py-2 px-4 text-center font-medium tracking-wider flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 inline animate-pulse" />
        <span>COMPLIMENTARY EXPRESS WORLDWIDE DELIVERY ON ORDERS OVER $50</span>
        <span className="hidden md:inline">•</span>
        <span className="hidden md:inline">
          USE CODE <strong className="text-white underline">GLOW20</strong> FOR 20% OFF
        </span>
      </div>

      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-2.5">
              <div className="relative group">
                <button
                  type="button"
                  className="flex items-center text-xs font-semibold tracking-wider text-stone-600 hover:text-gold-600 uppercase border border-stone-300 rounded-full px-2.5 py-1 transition"
                >
                  <span>{currency}</span>
                  <ChevronDown className="w-3 h-3 ml-1" />
                </button>
                <div className="absolute left-0 mt-1 w-24 bg-white rounded-lg shadow-xl border border-stone-100 py-1 hidden group-hover:block z-50">
                  {Object.keys(currencies).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrency(curr)}
                      className={`w-full text-left px-3 py-1.5 text-xs flex justify-between hover:bg-gold-50 ${
                        currency === curr ? 'font-bold text-gold-600' : 'text-stone-700'
                      }`}
                    >
                      <span>{curr}</span>
                      <span>{currencies[curr].symbol}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenQuiz}
                className="hidden lg:flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-full transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                <span>Skin Quiz</span>
              </button>

              <button
                type="button"
                onClick={onOpenTracking}
                className="hidden sm:flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-stone-700 hover:text-gold-700 bg-stone-100 hover:bg-stone-200/70 px-3 py-1.5 rounded-full transition"
              >
                <Package className="w-3.5 h-3.5 text-gold-600" />
                <span>Track Order</span>
              </button>
            </div>

            <div
              className="text-center cursor-pointer"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
            >
              <span className="block font-serif text-2xl sm:text-3xl tracking-[0.25em] font-bold text-noir-900">
                LUMÉA
              </span>
              <span className="block text-[9px] tracking-[0.4em] uppercase text-gold-600 font-semibold -mt-1">
                PARIS • BOTANIQUE
              </span>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="relative hidden md:block">
                <input
                  type="text"
                  placeholder="Search serums, lipsticks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-44 lg:w-60 pl-9 pr-7 py-1.5 text-xs bg-stone-100 border border-stone-200 rounded-full focus:outline-none focus:ring-1 focus:ring-gold-500 transition"
                />
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onOpenWishlist}
                className="relative p-2 text-stone-700 hover:text-rose-500 transition rounded-full hover:bg-stone-100"
                title="Wishlist"
              >
                <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                className="relative flex items-center gap-2 bg-noir-900 hover:bg-black text-white px-3.5 py-2 rounded-full text-xs font-semibold tracking-wider transition shadow-sm"
              >
                <ShoppingBag className="w-4 h-4 text-gold-400" />
                <span className="hidden sm:inline">BAG</span>
                <span className="bg-gold-500 text-noir-900 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-6 py-2.5 border-t border-stone-100 text-xs tracking-wider uppercase font-medium overflow-x-auto">
            {['All', 'Skincare', 'Makeup', 'Fragrance', 'Bath & Body'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap pb-1 transition-all ${
                  activeCategory === cat
                    ? 'text-gold-600 font-bold border-b-2 border-gold-500'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>
    </>
  );
}
