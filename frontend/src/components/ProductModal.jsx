import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, Heart } from 'lucide-react';
import { api } from '../api/client.js';

export default function ProductModal({
  product,
  isWishlisted,
  formatPrice,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onReviewSubmitted,
}) {
  const [selectedShadeIndex, setSelectedShadeIndex] = useState(0);
  const [activeImage, setActiveImage] = useState(product?.image || '');
  const [reviews, setReviews] = useState([]);
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedShadeIndex(0);
    setActiveImage(product.image);
    api
      .getProductDetail(product.id)
      .then((data) => setReviews(data.reviews || []))
      .catch(() => setReviews([]));
  }, [product]);

  if (!product) return null;

  const selectedShade = product.shades ? product.shades[selectedShadeIndex] : null;
  const gallery = product.gallery?.length ? product.gallery : [product.image];

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    setSubmitting(true);
    try {
      const data = await api.submitReview(product.id, { author, rating, title, comment });
      setReviews((prev) => [data.review, ...prev]);
      setAuthor('');
      setTitle('');
      setComment('');
      setRating(5);
      onReviewSubmitted?.(data.product, data.review);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl z-10 border border-stone-200 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-800 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden bg-stone-100 aspect-square border border-stone-200">
              <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-2">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                      activeImage === img ? 'border-gold-500' : 'border-stone-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-gold-600 uppercase tracking-widest">
                {product.category} • {product.volume}
              </span>
              <h3 className="font-serif text-2xl font-bold text-stone-900 mt-1">{product.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs text-stone-500">
                  {product.rating} ({product.reviewsCount} reviews)
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-stone-900">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-stone-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {typeof product.stock === 'number' && (
                <span className="ml-auto text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  {product.stock > 0 ? `${product.stock} in atelier stock` : 'Sold out'}
                </span>
              )}
            </div>

            <p className="text-stone-600 text-xs leading-relaxed">{product.description}</p>

            {product.shades && (
              <div>
                <div className="text-xs font-semibold text-stone-800 mb-2">
                  Shade: <span className="text-gold-700">{selectedShade?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  {product.shades.map((shade, idx) => (
                    <button
                      key={shade.name}
                      type="button"
                      onClick={() => setSelectedShadeIndex(idx)}
                      title={shade.name}
                      className={`w-7 h-7 rounded-full border-2 transition ${
                        selectedShadeIndex === idx
                          ? 'border-stone-900 scale-110 ring-2 ring-gold-400'
                          : 'border-stone-200'
                      }`}
                      style={{ backgroundColor: shade.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-100 space-y-1.5 text-xs">
              <div className="font-semibold text-stone-800">
                Ideal For: <span className="font-normal text-stone-600">{product.skinType}</span>
              </div>
              <ul className="space-y-1 text-stone-600 list-disc list-inside">
                {product.benefits?.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            {product.ingredients && (
              <div className="text-[11px] text-stone-500 leading-relaxed">
                <strong className="text-stone-700">Key Ingredients:</strong> {product.ingredients}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, 1, selectedShade);
                  onClose();
                }}
                className="flex-1 bg-noir-900 hover:bg-gold-600 text-white py-3 rounded-full text-xs font-bold tracking-widest uppercase transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-gold-400" />
                <span>Add To Bag</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                className="p-3 border border-stone-300 rounded-full hover:bg-stone-100 text-stone-600 hover:text-rose-500 transition"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Verified Reviews + Write a Review */}
        <div className="mt-8 pt-6 border-t border-stone-200 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="font-serif text-base font-bold text-stone-900">
              Customer Impressions ({reviews.length})
            </h4>
            {reviews.length === 0 ? (
              <p className="text-xs text-stone-500">
                Be the first to share your experience with {product.name}.
              </p>
            ) : (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-stone-900">{rev.author}</span>
                      <div className="flex items-center text-amber-400">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    {rev.title && <div className="font-semibold text-stone-800">{rev.title}</div>}
                    <p className="text-stone-600 mt-0.5 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-2.5 bg-cream-50 p-4 rounded-2xl border border-stone-200 text-xs">
            <h4 className="font-serif text-base font-bold text-stone-900">Write a Review</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gold-500"
              >
                <option value={5}>5 Stars ★★★★★</option>
                <option value={4}>4 Stars ★★★★</option>
                <option value={3}>3 Stars ★★★</option>
                <option value={2}>2 Stars ★★</option>
                <option value={1}>1 Star ★</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Headline (e.g. Radiant overnight glow)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
            <textarea
              rows={3}
              required
              placeholder="Share how this formulation felt on your skin..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-noir-900 hover:bg-gold-600 disabled:opacity-60 text-white py-2.5 rounded-full font-bold uppercase tracking-wider transition"
            >
              {submitting ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
