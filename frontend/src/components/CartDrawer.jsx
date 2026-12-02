import React from 'react';
import { ShoppingBag, X, CheckCircle2, Trash2, Lock } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  subtotal,
  discountAmount,
  appliedDiscount,
  shippingFee,
  finalTotal,
  freeShippingThreshold,
  promoCode,
  setPromoCode,
  onApplyPromo,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  formatPrice,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-gold-600" />
              <h3 className="font-serif text-lg font-bold text-stone-900">Your Shopping Bag</h3>
              <span className="text-xs bg-gold-100 text-gold-800 font-bold px-2 py-0.5 rounded-full">
                {cart.reduce((t, i) => t + i.quantity, 0)}
              </span>
            </div>
            <button type="button" onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 py-3 bg-amber-50/70 border-b border-amber-100 text-xs text-amber-900">
            {subtotal >= freeShippingThreshold ? (
              <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>Congratulations! You unlocked complimentary Express Shipping!</span>
              </div>
            ) : (
              <div>
                <span>
                  Add <strong>{formatPrice(freeShippingThreshold - subtotal)}</strong> more to get{' '}
                  <strong>FREE Express Shipping</strong>!
                </span>
                <div className="w-full bg-amber-200/60 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-gold-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 text-stone-400 space-y-3">
                <ShoppingBag className="w-12 h-12 mx-auto text-stone-300 stroke-1" />
                <p className="text-sm font-medium text-stone-600">
                  Your shopping bag is currently empty.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-noir-900 text-white text-xs uppercase tracking-wider font-bold px-6 py-2.5 rounded-full"
                >
                  Discover Best Sellers
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 p-3 bg-stone-50 rounded-xl border border-stone-200"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 object-cover rounded-lg border border-stone-200"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-sm font-bold text-stone-900 line-clamp-1">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-stone-400 hover:text-rose-600 ml-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {item.selectedShade && (
                        <div className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-stone-300"
                            style={{ backgroundColor: item.selectedShade.hex }}
                          />
                          <span>{item.selectedShade.name}</span>
                        </div>
                      )}
                      <div className="text-xs font-semibold text-stone-800 mt-1">
                        {formatPrice(item.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-stone-300 rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          className="px-2.5 py-1 text-xs text-stone-600 hover:text-stone-900"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-bold text-stone-800">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          className="px-2.5 py-1 text-xs text-stone-600 hover:text-stone-900"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-bold text-stone-900 ml-auto">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-6 border-t border-stone-200 bg-stone-50 space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Promo code (e.g. GLOW20)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-grow px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg uppercase font-semibold focus:outline-none focus:ring-1 focus:ring-gold-500"
                />
                <button
                  type="button"
                  onClick={() => onApplyPromo(promoCode)}
                  className="bg-stone-800 hover:bg-stone-900 text-white px-4 py-2 text-xs font-bold rounded-lg uppercase"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-stone-900">{formatPrice(subtotal)}</span>
                </div>
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-rose-600 font-semibold">
                    <span>Discount ({(appliedDiscount * 100).toFixed(0)}% OFF)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Express Shipping</span>
                  <span>
                    {shippingFee === 0 ? (
                      <strong className="text-emerald-600 uppercase">FREE</strong>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-200">
                  <span>Estimated Total</span>
                  <span className="text-base text-gold-700">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onCheckout}
                className="w-full bg-noir-900 hover:bg-black text-white py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition flex items-center justify-center gap-2 shadow-lg"
              >
                <Lock className="w-4 h-4 text-gold-400" />
                <span>Secure Checkout • {formatPrice(finalTotal)}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
