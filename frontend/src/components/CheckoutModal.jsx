import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function CheckoutModal({
  isOpen,
  onClose,
  finalTotal,
  formatPrice,
  onPlaceOrder,
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onPlaceOrder({ fullName, email, address, city, postalCode });
      setFullName('');
      setEmail('');
      setAddress('');
      setCity('');
      setPostalCode('');
    } catch (err) {
      setError(err.message || 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl z-10 border border-stone-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-[10px] font-bold text-gold-600 uppercase tracking-widest">
            256-Bit SSL Encrypted Checkout
          </span>
          <h3 className="font-serif text-2xl font-bold text-stone-900">Complete Your Order</h3>
          <div className="text-xs text-stone-500 mt-1">
            Final Amount: <strong className="text-stone-900">{formatPrice(finalTotal)}</strong>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="Elena Rostova"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="elena@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Shipping Address</label>
            <input
              type="text"
              required
              placeholder="Avenue des Champs-Élysées 42"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700 block mb-1">City</label>
              <input
                type="text"
                required
                placeholder="Paris"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Postal Code</label>
              <input
                type="text"
                required
                placeholder="75008"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-stone-200">
            <label className="font-bold text-stone-700 block mb-2">Payment Method</label>
            <div className="p-3 border border-gold-400 bg-gold-300/10 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-stone-800">Credit / Debit Card</span>
                <span className="text-[10px] font-mono text-stone-500">VISA • MC • AMEX</span>
              </div>
              <input
                type="text"
                required
                placeholder="4000 1234 5678 9010"
                className="w-full p-2 bg-white border border-stone-300 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="MM/YY"
                  className="p-2 bg-white border border-stone-300 rounded-lg"
                />
                <input
                  type="password"
                  required
                  placeholder="CVV"
                  maxLength={4}
                  className="p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-noir-900 hover:bg-gold-600 disabled:opacity-60 text-white py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition mt-2 shadow-xl"
          >
            {submitting ? 'Processing Order...' : `Place Order • ${formatPrice(finalTotal)}`}
          </button>
        </form>
      </div>
    </div>
  );
}
