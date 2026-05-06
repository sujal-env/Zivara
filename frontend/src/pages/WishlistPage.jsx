import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useWishlistStore } from '../store/wishlistStore';
import ProductCard from '../components/product/ProductCard';

export default function WishlistPage() {
  const { items, toggle } = useWishlistStore();

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="section-title mb-8">My Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-center py-20">
          <Heart size={64} className="text-pink-200 mx-auto mb-6" />
          <p className="font-serif text-2xl mb-3">Your wishlist is empty</p>
          <p className="text-luxury-gray font-sans mb-8">Save items you love to come back to later</p>
          <Link to="/collections" className="btn-primary">Explore Collections</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((item, i) => (
            <ProductCard key={item.product_id || item.id} product={{ ...item, id: item.product_id, slug: item.slug, primary_image: item.image }} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
