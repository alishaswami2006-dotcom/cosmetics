import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { api } from '../api/client.js';

const GOALS = [
  'Glass Skin Radiance',
  'Deep Barrier Hydration',
  'Anti-Wrinkle & Firming',
  'Pore & Redness Calm',
];

const SKIN_TYPES = ['Dry & Sensitive', 'Combination', 'Normal / Oily'];

export default function SkinQuizModal({
  isOpen,
  onClose,
  formatPrice,
  onAddRoutineToCart,
}) {
  const [goal, setGoal] = useState(GOALS[0]);
  const [skinType, setSkinType] = useState(SKIN_TYPES[1]);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await api.recommendRoutine({ goal, skinType });
      setRecommendation(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl z-10 border border-stone-200 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex p-2.5 rounded-full bg-gold-300/30 text-gold-700">
            <Sparkles className="w-6 h-6 text-gold-600" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">
            Personalized Skin Diagnostic
          </h3>
          <p className="text-stone-500 text-xs">
            Select your goal and skin profile to receive a curated French botanical regimen.
          </p>
        </div>

        {!recommendation ? (
          <div className="space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
                1. Primary Complexion Goal
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {GOALS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`p-3 rounded-xl border text-left font-medium transition ${
                      goal === g
                        ? 'border-gold-500 bg-gold-300/20 text-stone-900 font-bold'
                        : 'border-stone-200 hover:border-gold-400 text-stone-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
                2. Skin Type
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {SKIN_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSkinType(type)}
                    className={`p-2.5 rounded-xl border text-center font-medium transition ${
                      skinType === type
                        ? 'border-gold-500 bg-gold-300/20 text-stone-900 font-bold'
                        : 'border-stone-200 hover:border-gold-400 text-stone-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-noir-900 hover:bg-gold-600 disabled:opacity-60 text-white py-3.5 rounded-full text-xs font-bold tracking-widest uppercase transition"
            >
              {loading ? 'Analyzing Skin Profile...' : 'Generate Custom Routine & 20% OFF'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 font-medium text-center">
              {recommendation.summary} Use code <strong>{recommendation.promoCode}</strong>!
            </div>

            <div className="space-y-2.5">
              {recommendation.products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-stone-50 border border-stone-200"
                >
                  <img src={prod.image} alt={prod.name} className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-xs font-bold text-stone-900 truncate">
                      {prod.name}
                    </div>
                    <div className="text-[11px] text-stone-500">{prod.subCategory || prod.category}</div>
                  </div>
                  <div className="text-xs font-bold text-gold-700">{formatPrice(prod.price)}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRecommendation(null)}
                className="px-4 py-3 rounded-full border border-stone-300 text-xs font-semibold text-stone-700"
              >
                Retake
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddRoutineToCart(recommendation.products, recommendation.promoCode);
                  setRecommendation(null);
                  onClose();
                }}
                className="flex-1 bg-noir-900 hover:bg-gold-600 text-white py-3 rounded-full text-xs font-bold tracking-widest uppercase transition"
              >
                Add Routine to Bag
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
