import React from 'react';
import { Heart, X } from 'lucide-react';

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlist,
  formatPrice,
  onMoveToBag,
  onRemove,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col p-6">
          <div className="flex items-center justify-between pb-4 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <h3 className="font-serif text-lg font-bold text-stone-900">Your Saved Wishlist</h3>
            </div>
            <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-4">
            {wishlist.length === 0 ? (
              <div className="text-center py-16 text-stone-400 space-y-2">
                <Heart className="w-10 h-10 mx-auto text-stone-300" />
                <p className="text-xs font-medium">You haven&apos;t saved any items yet.</p>
              </div>
            ) : (
              wishlist.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200 items-center"
                >
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-xs font-bold text-stone-900 line-clamp-1">
                      {item.name}
                    </h4>
                    <div className="text-xs text-gold-700 font-bold">{formatPrice(item.price)}</div>
                    <button
                      type="button"
                      onClick={() => onRemove(item)}
                      className="text-[11px] text-stone-400 hover:text-rose-600 mt-1"
                    >
                      Remove
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMoveToBag(item)}
                    className="bg-noir-900 hover:bg-gold-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                  >
                    Move to Bag
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
