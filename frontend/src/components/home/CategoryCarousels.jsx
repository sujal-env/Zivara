import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../product/ProductCard';
import ProductCardSkeleton from '../product/ProductCardSkeleton';
import api from '../../lib/api';

const CATEGORY_SECTIONS = [
  { slug: 'earrings',     label: 'Earrings',            bg: 'bg-white' },
  { slug: 'jhumka',       label: 'Jhumka',              bg: 'bg-[#f9f5f2]' },
  { slug: 'necklaces',    label: 'Necklace',             bg: 'bg-white' },
  { slug: 'anti-tarnish', label: 'Anti Tarnish',         bg: 'bg-[#f9f5f2]' },
  { slug: 'pendants',     label: 'Pendant',              bg: 'bg-white' },
  { slug: 'ear-studs',    label: 'Ear Studs',            bg: 'bg-[#f9f5f2]' },
  { slug: 'rings',        label: 'Rings',                bg: 'bg-white' },
  { slug: 'anklets',      label: 'Anklets',              bg: 'bg-[#f9f5f2]' },
  { slug: 'bracelets',    label: 'Bracelets',            bg: 'bg-white' },
  { slug: 'gift-hampers', label: 'Gift Hampers',         bg: 'bg-[#f9f5f2]' },
];

function CategoryCarousel({ slug, label, bg }) {
  const scrollRef = useRef(null);
  const { data, isLoading } = useQuery({
    queryKey: ['category-products', slug],
    queryFn: () => api.get(`/products?category=${slug}&limit=10`).then(r => r.data),
    staleTime: 300000,
  });

  const products = data?.data || [];
  if (!isLoading && products.length === 0) return null;

  const scroll = (dir) => scrollRef.current?.scrollBy({ left: dir * 260, behavior: 'smooth' });

  return (
    <section className={`py-8 sm:py-12 ${bg}`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="font-serif text-xl sm:text-3xl text-luxury-black">{label}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll(-1)}
              className="w-8 h-8 border border-gray-300 flex items-center justify-center hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => scroll(1)}
              className="w-8 h-8 border border-gray-300 flex items-center justify-center hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {isLoading
            ? Array(5).fill(0).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-[150px] sm:w-52"><ProductCardSkeleton /></div>
              ))
            : products.map((product, i) => (
                <div key={product.id} className="flex-shrink-0 w-[150px] sm:w-52">
                  <ProductCard product={product} index={i} />
                </div>
              ))
          }
        </div>
      </div>

      {/* Full-width EXPLORE ALL button */}
      <Link
        to={`/collections/${slug}`}
        className="mt-5 sm:mt-8 flex items-center justify-center w-full bg-luxury-black text-white py-3 sm:py-4 font-sans text-[11px] sm:text-sm tracking-[0.2em] sm:tracking-[0.4em] uppercase hover:bg-luxury-charcoal transition-colors"
      >
        Explore All {label}
      </Link>
    </section>
  );
}

export default function CategoryCarousels() {
  return (
    <>
      {CATEGORY_SECTIONS.map(section => (
        <CategoryCarousel key={section.slug} {...section} />
      ))}
    </>
  );
}
