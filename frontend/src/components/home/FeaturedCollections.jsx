import { useRef } from 'react';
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

  const scroll = (dir) => scrollRef.current?.scrollBy({ left: dir * 260, behavior: 'smooth' });

  return (
    <section className="py-8 sm:py-12 bg-[#f9f5f2]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-5 sm:mb-8">
          <h2 className="font-serif text-xl sm:text-3xl text-luxury-black">New Arrivals</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => scroll(-1)} className="w-8 h-8 border border-gray-300 flex items-center justify-center hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors">
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => scroll(1)} className="w-8 h-8 border border-gray-300 flex items-center justify-center hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {isLoading
            ? Array(5).fill(0).map((_, i) => <div key={i} className="flex-shrink-0 w-[150px] sm:w-52"><ProductCardSkeleton /></div>)
            : products.map((product, i) => (
                <div key={product.id} className="flex-shrink-0 w-[150px] sm:w-52">
                  <ProductCard product={product} index={i} />
                </div>
              ))
          }
        </div>

        <div className="text-center mt-8">
          <Link to="/collections?is_new_arrival=true"
            className="inline-block bg-rose-gold-500 text-white px-12 py-3 font-sans text-xs tracking-[0.3em] uppercase hover:bg-rose-gold-600 transition-colors">
            VIEW ALL
          </Link>
        </div>
      </div>
    </section>
  );
}
