import React, { useState } from 'react';
import { Heart, Eye, Star, ShoppingBag } from 'lucide-react';

export default function ProductCard({
  product,
  isWishlisted,
  formatPrice,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}) {
  const [activeShadeIndex, setActiveShadeIndex] = useState(0);
  const selectedShade = product.shades ? product.shades[activeShadeIndex] : null;
  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="shimmer-card bg-white rounded-2xl border border-stone-200/90 overflow-hidden flex flex-col group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
          {product.badge && (
            <span className="bg-noir-900/90 backdrop-blur-sm text-gold-400 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full shadow">
              {product.badge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="bg-rose-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full w-fit">
              SAVE {discountPct}%
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleWishlist(product)}
          className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-full shadow-md text-stone-600 hover:text-rose-500 transition z-10"
          title="Add to Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        <div className="absolute inset-x-0 bottom-3 px-4 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="w-full bg-white/95 backdrop-blur-sm text-stone-900 hover:text-gold-700 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase shadow-lg transition flex items-center justify-center gap-1.5"
          >
            <Eye className="w-4 h-4" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-stone-400 mb-1.5">
            <span className="uppercase tracking-widest font-semibold text-[10px] text-gold-600">
              {product.category}
            </span>
            <div className="flex items-center text-amber-500 font-semibold text-[11px]">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
              <span>{product.rating}</span>
              <span className="text-stone-400 text-[10px] ml-1">({product.reviewsCount})</span>
            </div>
          </div>

          <h3
            onClick={() => onQuickView(product)}
            className="font-serif text-base font-bold text-stone-900 group-hover:text-gold-600 transition cursor-pointer line-clamp-1"
          >
            {product.name}
          </h3>
          <p className="text-stone-500 text-xs line-clamp-2 mt-1 leading-relaxed">
            {product.subtitle}
          </p>

          {product.shades && (
            <div className="flex items-center gap-1.5 mt-3">
              {product.shades.map((shade, idx) => (
                <button
                  key={shade.name}
                  type="button"
                  title={shade.name}
                  onClick={() => setActiveShadeIndex(idx)}
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    activeShadeIndex === idx
                      ? 'border-stone-900 scale-125 ring-1 ring-gold-500'
                      : 'border-stone-300 hover:scale-110'
                  }`}
                  style={{ backgroundColor: shade.hex }}
                />
              ))}
              <span className="text-[10px] text-stone-500 ml-1 truncate">
                {selectedShade?.name}
              </span>
            </div>
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
          <div>
            <div className="text-base font-bold text-stone-900">{formatPrice(product.price)}</div>
            {product.originalPrice > product.price && (
              <div className="text-xs text-stone-400 line-through">
                {formatPrice(product.originalPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product, 1, selectedShade)}
            className="bg-stone-900 hover:bg-gold-600 text-white px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition flex items-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
