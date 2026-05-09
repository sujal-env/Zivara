import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../product/ProductCard';
import ProductCardSkeleton from '../product/ProductCardSkeleton';
import api from '../../lib/api';

export default function FeaturedCollections() {
  const scrollRef = useRef(null);
  const { data, isLoading } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: () => api.get('/products?is_new_arrival=true&limit=10').then(r => r.data),
    staleTime: 300000,
  });

  const products = data?.data || [];
  if (!isLoading && products.length === 0) return null;

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <p className="section-subtitle">Just Arrived</p>
            <h2 className="font-serif text-3xl text-luxury-black">New Arrivals</h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => scroll(-1)} className="w-9 h-9 border border-gray-200 flex items-center justify-center hover:border-rose-gold-500 hover:text-rose-gold-500 transition-colors">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => scroll(1)} className="w-9 h-9 border border-gray-200 flex items-center justify-center hover:border-rose-gold-500 hover:text-rose-gold-500 transition-colors">
              <ChevronRight size={18} />
            </button>
            <Link to="/collections?is_new_arrival=true" className="hidden sm:block text-xs font-sans uppercase tracking-widest text-rose-gold-500 hover:underline ml-2">
              View All
            </Link>
          </div>
        </motion.div>

        <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {isLoading
            ? Array(5).fill(0).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-56">
                  <ProductCardSkeleton />
                </div>
              ))
            : products.map((product, i) => (
                <div key={product.id} className="flex-shrink-0 w-56">
                  <ProductCard product={product} index={i} />
                </div>
              ))
          }
        </div>
      </div>
    </section>
  );
}
