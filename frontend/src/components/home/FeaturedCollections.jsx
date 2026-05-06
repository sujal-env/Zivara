import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import ProductCard from '../product/ProductCard';
import ProductCardSkeleton from '../product/ProductCardSkeleton';
import api from '../../lib/api';

export default function FeaturedCollections() {
  const { data, isLoading } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: () => api.get('/products?is_new_arrival=true&limit=8').then(r => r.data),
    staleTime: 300000,
  });

  const products = data?.data || [];

  if (!isLoading && products.length === 0) return null;

  return (
    <section className="py-20 px-4 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <p className="section-subtitle">Just Arrived</p>
        <h2 className="section-title">New Arrivals</h2>
        <div className="w-16 h-px bg-rose-gold-300 mx-auto mt-4" />
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {isLoading
          ? Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
          : products.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)
        }
      </div>

      <div className="text-center mt-12">
        <Link to="/collections?is_new_arrival=true" className="btn-outline">View All New Arrivals</Link>
      </div>
    </section>
  );
}
