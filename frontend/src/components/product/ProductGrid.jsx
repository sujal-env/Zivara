import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../lib/api';
import ProductCard from './ProductCard';
import ProductCardSkeleton from './ProductCardSkeleton';

const metalTypes = ['Gold', 'Silver', 'Rose Gold', 'Platinum', 'Diamond'];
const occasions = ['Birthday', 'Anniversary', 'For Her', 'For Him', 'Festive', 'Bridal', 'Daily Wear', 'Party', 'Gift'];
const gemstones = ['Diamond', 'Ruby', 'Emerald', 'Sapphire', 'Pearl', 'Kundan', 'Polki'];
const sortOptions = [
  { value: 'created_at_desc', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-pink-100 py-4">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full font-sans text-sm tracking-[0.15em] uppercase font-semibold mb-2">
        {title}
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && children}
    </div>
  );
}

export default function ProductGrid({ category, occasion: occasionProp, gender: genderProp, limitFilters = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const getParam = (key) => searchParams.get(key) || '';

  const updateParam = useCallback((key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const filters = {
    category: category || getParam('category'),
    metal_type: getParam('metal_type'),
    gemstone: getParam('gemstone'),
    occasion: occasionProp || getParam('occasion'),
    gender: genderProp || getParam('gender'),
    price_min: getParam('price_min'),
    price_max: getParam('price_max'),
    sort: getParam('sort') || 'created_at_desc',
    page: getParam('page') || '1',
    is_new_arrival: getParam('is_new_arrival'),
    is_bestseller: getParam('is_bestseller'),
    search: getParam('search'),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => api.get('/products', { params: filters }).then(r => r.data),
    keepPreviousData: true,
  });

  const activeFilterCount = [filters.metal_type, filters.gemstone, filters.occasion, filters.price_min, filters.price_max].filter(Boolean).length;

  const FilterPanel = () => (
    <div className="space-y-0">
      <FilterSection title="Price Range">
        <div className="flex gap-2 mt-2">
          <input type="number" placeholder="Min ₹" value={filters.price_min}
            onChange={e => updateParam('price_min', e.target.value)}
            className="w-1/2 border border-gray-200 px-3 py-2 text-sm font-sans focus:outline-none focus:border-rose-gold-500" />
          <input type="number" placeholder="Max ₹" value={filters.price_max}
            onChange={e => updateParam('price_max', e.target.value)}
            className="w-1/2 border border-gray-200 px-3 py-2 text-sm font-sans focus:outline-none focus:border-rose-gold-500" />
        </div>
      </FilterSection>

      {!limitFilters && (
        <FilterSection title="Metal Type">
          <div className="space-y-2.5 mt-2">
            {metalTypes.map(m => (
              <label key={m} className="flex items-center gap-2.5 cursor-pointer">
                <input type="radio" name="metal" value={m}
                  checked={filters.metal_type === m}
                  onChange={() => updateParam('metal_type', filters.metal_type === m ? '' : m)}
                  className="accent-rose-gold-500" />
                <span className="text-sm font-sans text-luxury-black">{m}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {!limitFilters && (
        <FilterSection title="Occasion">
          <div className="space-y-2.5 mt-2">
            {occasions.map(o => (
              <label key={o} className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" value={o}
                  checked={filters.occasion === o}
                  onChange={() => updateParam('occasion', filters.occasion === o ? '' : o)}
                  className="accent-rose-gold-500" />
                <span className="text-sm font-sans text-luxury-black">{o}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {!limitFilters && (
        <FilterSection title="Gemstone">
          <div className="space-y-2.5 mt-2">
            {gemstones.map(g => (
              <label key={g} className="flex items-center gap-2.5 cursor-pointer">
                <input type="radio" name="gem" value={g}
                  checked={filters.gemstone === g}
                  onChange={() => updateParam('gemstone', filters.gemstone === g ? '' : g)}
                  className="accent-rose-gold-500" />
                <span className="text-sm font-sans text-luxury-black">{g}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {activeFilterCount > 0 && (
        <button onClick={() => setSearchParams(new URLSearchParams())}
          className="w-full mt-4 text-sm font-sans uppercase tracking-widest text-rose-gold-500 border border-rose-gold-500 py-2 hover:bg-rose-gold-50">
          Clear All Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="flex gap-8">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-28">
          <h3 className="font-sans text-sm tracking-[0.3em] uppercase font-semibold mb-4">Filter</h3>
          <FilterPanel />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 text-xs font-sans uppercase tracking-widest border border-gray-200 px-4 py-2"
            >
              <SlidersHorizontal size={14} />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
            {data && <p className="text-sm text-luxury-gray font-sans">{data.pagination?.total || 0} products</p>}
          </div>

          <select value={filters.sort} onChange={e => updateParam('sort', e.target.value)}
            className="text-sm font-sans border border-gray-200 px-4 py-2 focus:outline-none focus:border-rose-gold-500 bg-white">
            {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Mobile filters */}
        {showFilters && (
          <div className="lg:hidden mb-6 p-4 bg-pink-50 border border-pink-100">
            <FilterPanel />
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {isLoading
            ? Array(12).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
            : data?.data?.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)
          }
        </div>

        {/* Pagination */}
        {data?.pagination?.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: data.pagination.totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => updateParam('page', String(p))}
                className={`w-10 h-10 text-sm font-sans border transition-colors ${Number(filters.page) === p ? 'bg-rose-gold-500 text-white border-rose-gold-500' : 'border-gray-200 hover:border-rose-gold-500'}`}>
                {p}
              </button>
            ))}
          </div>
        )}

        {!isLoading && data?.data?.length === 0 && (
          <div className="text-center py-20">
            <p className="font-serif text-2xl text-luxury-black mb-3">No products found</p>
            <p className="text-luxury-gray font-sans text-sm">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
