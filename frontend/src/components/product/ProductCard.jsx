import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useWishlistStore } from '../../store/wishlistStore';
import { imgUrl } from '../../lib/imgUrl';

export default function ProductCard({ product, index = 0 }) {
  const { toggle, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);
  const navigate = useNavigate();
  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-card-hover transition-shadow duration-300"
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-[#f7f3ef] aspect-square">
        <Link to={`/product/${product.slug}`}>
          <img
            src={imgUrl(product.primary_image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338', { w: 480, q: 'auto' })}
            alt={product.name}
            width={480}
            height={480}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        </Link>

        {/* Sale badge — top left */}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-sans font-semibold px-2 py-0.5 rounded">
            Sale
          </span>
        )}
        {product.is_new_arrival && !discount && (
          <span className="absolute top-2 left-2 bg-rose-gold-500 text-white text-[10px] font-sans font-semibold px-2 py-0.5 rounded">
            New
          </span>
        )}

        {/* Wishlist — top right */}
        <button
          onClick={() => toggle(product.id)}
          className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        >
          <Heart size={13} className={wishlisted ? 'fill-rose-gold-500 text-rose-gold-500' : 'text-luxury-gray'} />
        </button>
      </div>

      {/* Info */}
      <div className="p-3">
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-sans text-sm text-luxury-black line-clamp-2 hover:text-rose-gold-500 transition-colors leading-snug mb-1">
            {product.name}
          </h3>
        </Link>

        {product.average_rating > 0 && (
          <div className="flex items-center gap-1 mb-1.5">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={10} className={i <= Math.round(product.average_rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'} />
              ))}
            </div>
          </div>
        )}

        {/* Price row */}
        <div className="flex items-center gap-2 mb-2.5">
          <span className="font-sans font-semibold text-sm text-luxury-black">
            Rs. {parseFloat(product.price).toLocaleString('en-IN')}
          </span>
          {product.compare_price && (
            <span className="text-xs text-luxury-gray line-through font-sans">
              Rs. {parseFloat(product.compare_price).toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Add button */}
        {product.stock_quantity === 0 ? (
          <button disabled className="w-full py-2 text-xs font-sans font-medium tracking-widest uppercase bg-gray-100 text-gray-400 rounded cursor-not-allowed">
            Out of Stock
          </button>
        ) : (
          <button
            onClick={() => navigate(`/product/${product.slug}`)}
            className="w-full py-2 text-xs font-sans font-semibold tracking-widest uppercase bg-rose-gold-500 text-white rounded hover:bg-rose-gold-600 transition-colors flex items-center justify-center gap-1.5"
          >
            <ShoppingBag size={12} />
            Add
          </button>
        )}
      </div>
    </motion.div>
  );
}
