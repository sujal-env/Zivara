import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCartStore();
  const { toggle, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);
  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="product-card"
    >
      <div className="relative overflow-hidden bg-cream aspect-square">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.primary_image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600'}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_new_arrival && <span className="badge-new">New</span>}
          {discount > 0 && <span className="badge-sale">{discount}% Off</span>}
          {product.is_bestseller && (
            <span className="bg-gold text-luxury-black text-xs font-sans font-medium tracking-widest uppercase px-2 py-1">
              Bestseller
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={() => toggle(product.id)}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
        >
          <Heart
            size={14}
            className={wishlisted ? 'fill-rose-gold-500 text-rose-gold-500' : 'text-luxury-gray'}
          />
        </button>

        {/* Quick Add */}
        <motion.button
          onClick={() => addItem(product.id)}
          className="absolute bottom-0 left-0 right-0 bg-luxury-black text-white py-3 font-sans text-xs tracking-[0.15em] uppercase sm:translate-y-full sm:group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-center gap-2"
        >
          <ShoppingBag size={14} />
          Quick Add
        </motion.button>
      </div>

      <div className="p-4">
        {product.category_name && (
          <p className="text-xs tracking-[0.2em] uppercase text-rose-gold-400 font-sans mb-1">
            {product.category_name}
          </p>
        )}
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-serif text-lg text-luxury-black line-clamp-2 hover:text-rose-gold-500 transition-colors leading-snug">
            {product.name}
          </h3>
        </Link>

        {product.average_rating > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={12}
                  className={i <= Math.round(product.average_rating) ? 'fill-gold text-gold' : 'text-gray-200 fill-gray-200'}
                />
              ))}
            </div>
            <span className="text-xs text-luxury-gray font-sans">({product.review_count})</span>
          </div>
        )}

        <div className="flex items-center gap-2 mt-2">
          <span className="font-sans font-semibold text-base text-luxury-black">
            ₹{parseFloat(product.price).toLocaleString('en-IN')}
          </span>
          {product.compare_price && (
            <span className="text-sm text-luxury-gray line-through font-sans">
              ₹{parseFloat(product.compare_price).toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {product.stock_quantity === 0 && (
          <p className="text-xs text-red-400 font-sans mt-1 uppercase tracking-wider">Out of Stock</p>
        )}
      </div>
    </motion.div>
  );
}
