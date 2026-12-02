import React, { useState } from 'react';
import { X, Package, Search } from 'lucide-react';
import { api } from '../api/client.js';

export default function OrderTrackingModal({ isOpen, onClose, formatPrice }) {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const data = await api.trackOrder(orderId.trim());
      setOrder(data.order);
    } catch (err) {
      setError(err.message || 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl z-10 border border-stone-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 mb-5">
          <div className="inline-flex p-2.5 rounded-full bg-gold-300/30 text-gold-700">
            <Package className="w-6 h-6 text-gold-600" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">Track Your Order</h3>
          <p className="text-stone-500 text-xs">
            Enter your Luméa reference number (e.g. LUM-482910).
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex gap-2 mb-4">
          <input
            type="text"
            required
            placeholder="LUM-XXXXXX"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="flex-1 px-4 py-2.5 text-xs uppercase font-mono bg-stone-50 border border-stone-300 rounded-full focus:outline-none focus:ring-1 focus:ring-gold-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-noir-900 hover:bg-gold-600 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{loading ? '...' : 'Track'}</span>
          </button>
        </form>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 text-center">
            {error}
          </div>
        )}

        {order && (
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500">Order ID</span>
              <span className="font-mono font-bold text-stone-900">{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Status</span>
              <span className="font-bold text-emerald-700">{order.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Recipient</span>
              <span className="font-semibold text-stone-800">{order.customer.fullName}</span>
            </div>
            <div className="pt-2 border-t border-stone-200 space-y-1">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-stone-700">
                  <span className="truncate pr-2">
                    {item.quantity}x {item.name}
                  </span>
                  <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-stone-900">
              <span>Total Paid</span>
              <span className="text-gold-700">{formatPrice(order.total)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
