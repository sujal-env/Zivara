import { useState, useCallback, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, ChevronUp, Flame, Sparkles, ArrowUp, ArrowDown } from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';
import api from '../../lib/api';
import ProductCard from './ProductCard';
import ProductCardSkeleton from './ProductCardSkeleton';

const metalColors = ['Gold', 'Silver', 'Rose Gold', 'Oxidised', 'Antique'];
const occasions = ['Birthday', 'Anniversary', 'For Her', 'For Him', 'Festive', 'Bridal', 'Daily Wear', 'Party', 'Gift'];
const sortOptions = [
  { value: 'relevance', label: 'Popularity', Icon: Flame },
  { value: 'created_at_desc', label: 'New Arrivals', Icon: Sparkles },
  { value: 'price_asc', label: 'Price: Low to High', Icon: ArrowUp },
  { value: 'price_desc', label: 'Price: High to Low', Icon: ArrowDown },
];

const STYLES_BY_CATEGORY = {
  earrings:     ['Chandelier', 'Daily Wear', 'Danglers', 'Drops', 'Ear Chain', 'Ear Cuffs', 'Hoops', 'Huggies', 'Jhumkas', 'Party Wear', 'Pearl', 'Studs', 'Tassel'],
  jhumka:       ['Traditional Jhumka', 'Lightweight Jhumka', 'Oxidised Jhumka', 'Gold Jhumka', 'Silver Jhumka', 'Chandbali', 'Matte Jhumka'],
  necklace:     ['Alphabetical', 'Braided', 'Chain', 'Charm', 'Choker', 'Layered', 'Long', 'Pure', 'Pendant', 'Statement', 'Mangalsutra Style', 'Coin'],
  necklaces:    ['Alphabetical', 'Braided', 'Chain', 'Charm', 'Choker', 'Layered', 'Long', 'Pure', 'Pendant', 'Statement', 'Mangalsutra Style', 'Coin'],
  pendant:      ['Initial', 'Heart', 'Coin', 'Evil Eye', 'Floral', 'Geometric', 'Religious', 'Locket', 'Name', 'Charm'],
  pendants:     ['Initial', 'Heart', 'Coin', 'Evil Eye', 'Floral', 'Geometric', 'Religious', 'Locket', 'Name', 'Charm'],
  rings:        ['Band', 'Cocktail', 'Couple', 'Daily Wear', 'Engagement', 'Adjustable', 'Knuckle', 'Statement', 'Stackable', 'Midi'],
  bracelets:    ['Bangle Style', 'Beaded', 'Chain', 'Charm', 'Cuff', 'Friendship', 'Layered', 'Link', 'Tennis', 'Thread'],
  bangles:      ['Traditional', 'Oxidised', 'Openable', 'Kada', 'Floral', 'Broad', 'Thin', 'Set of Bangles', 'Stone Studded'],
  anklets:      ['Single Chain', 'Double Chain', 'Beaded', 'Ghungroo', 'Charm', 'Adjustable', 'Layered', 'Pearl'],
  mangalsutra:  ['Traditional', 'Short', 'Long', 'Tanmaniya', 'Modern', 'Solitaire', 'Double Strand'],
};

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

  const getParam = (key) => searchParams.get(key) || '';

  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const navigate = useNavigate();
  const [priceMin, setPriceMin] = useState(getParam('price_min'));
  const [priceMax, setPriceMax] = useState(getParam('price_max'));

  // Keep local price state in sync when URL params change externally (e.g. clear all)
  useEffect(() => { setPriceMin(getParam('price_min')); }, [searchParams.get('price_min')]);
  useEffect(() => { setPriceMax(getParam('price_max')); }, [searchParams.get('price_max')]);

  const commitPrice = useCallback(() => {
    const params = new URLSearchParams(searchParams);
    if (priceMin) params.set('price_min', priceMin); else params.delete('price_min');
    if (priceMax) params.set('price_max', priceMax); else params.delete('price_max');
    params.delete('page');
    setSearchParams(params);
  }, [priceMin, priceMax, searchParams, setSearchParams]);

  const updateParam = useCallback((key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  // Toggle a value in a comma-separated param
  const toggleMultiParam = useCallback((key, value) => {
    const params = new URLSearchParams(searchParams);
    const current = params.get(key) ? params.get(key).split(',') : [];
    const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    if (next.length) params.set(key, next.join(','));
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const filters = {
    category: category
      ? [category, ...getParam('category').split(',').filter(Boolean)].filter((v,i,a)=>a.indexOf(v)===i).join(',')
      : getParam('category'),
    metal_color: getParam('metal_color'),
    occasion: occasionProp
      ? [...new Set([occasionProp, ...getParam('occasion').split(',').filter(Boolean)])].join(',')
      : getParam('occasion'),
    gender: genderProp || getParam('gender'),
    price_min: getParam('price_min'),
    price_max: getParam('price_max'),
    product_style: getParam('product_style'),
    sort: getParam('sort') || 'relevance',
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

  const { data: categoriesData } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => api.get('/categories').then(r => r.data.data || []),
    staleTime: 300000,
  });

  const categories = categoriesData || [];
  const selectedCategories = filters.category ? filters.category.split(',') : [];
  const activeFilterCount = [filters.metal_color, filters.occasion, filters.price_min, filters.price_max, filters.product_style,
    ...(filters.category && !category ? filters.category.split(',') : [])].filter(Boolean).length;

  // Determine which style options to show based on the active single category
  const activeSingleSlug = selectedCategories.length === 1 ? selectedCategories[0]
    : (category && !getParam('category') ? category : null);
  const styleOptions = activeSingleSlug ? (STYLES_BY_CATEGORY[activeSingleSlug] || []) : [];
  const selectedStyles = filters.product_style ? filters.product_style.split(',').filter(Boolean) : [];

  const filterPanel = (
    <div className="space-y-0">
      {/* Jewellery Type */}
      {!limitFilters && (
        <FilterSection title="Jewellery Type">
          <div className="space-y-2.5 mt-2">
            {categories.map(cat => (
              <label key={cat.slug} className="flex items-center justify-between gap-2.5 cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <input type="checkbox"
                    checked={selectedCategories.includes(cat.slug)}
                    onChange={() => toggleMultiParam('category', cat.slug)}
                    className="accent-rose-gold-500" />
                  <span className="text-sm font-sans text-luxury-black group-hover:text-rose-gold-500 transition-colors">{cat.name}</span>
                </div>
                {cat.product_count > 0 && (
                  <span className="text-xs text-luxury-gray font-sans">({cat.product_count})</span>
                )}
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Price Range */}
      <FilterSection title="Price Range">
        {/* Dual-handle slider */}
        <div className="mt-3 px-1">
          <Slider.Root
            className="relative flex items-center w-full h-5 cursor-pointer select-none"
            min={0} max={5000} step={10} minStepsBetweenThumbs={1}
            value={[Number(priceMin) || 0, Number(priceMax) || 5000]}
            onValueChange={([min, max]) => {
              setPriceMin(min === 0 ? '' : String(min));
              setPriceMax(max === 5000 ? '' : String(max));
            }}
            onValueCommit={commitPrice}
          >
            <Slider.Track className="relative h-1 flex-1 bg-gray-200 rounded-full">
              <Slider.Range className="absolute h-full bg-rose-gold-500 rounded-full" />
            </Slider.Track>
            <Slider.Thumb className="block w-4 h-4 bg-white border-2 border-rose-gold-500 rounded-full shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-rose-gold-300 transition-shadow" />
            <Slider.Thumb className="block w-4 h-4 bg-white border-2 border-rose-gold-500 rounded-full shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-rose-gold-300 transition-shadow" />
          </Slider.Root>
        </div>
        {/* Inputs synced with slider */}
        <div className="flex gap-2 mt-3">
          <input type="number" placeholder="Min ₹" value={priceMin}
            onChange={e => setPriceMin(e.target.value)}
            onBlur={() => {
              const min = Number(priceMin) || 0;
              const max = Number(priceMax) || 5000;
              if (min >= max) setPriceMin(String(Math.max(0, max - 10)));
              commitPrice();
            }}
            onKeyDown={e => { if (e.key === 'Enter') { const min = Number(priceMin)||0, max = Number(priceMax)||5000; if (min >= max) setPriceMin(String(Math.max(0,max-10))); commitPrice(); }}}
            className="w-1/2 border border-gray-200 px-3 py-2 text-sm font-sans focus:outline-none focus:border-rose-gold-500" />
          <input type="number" placeholder="Max ₹" value={priceMax}
            onChange={e => setPriceMax(e.target.value)}
            onBlur={() => {
              const min = Number(priceMin) || 0;
              const max = Number(priceMax) || 5000;
              if (max <= min) setPriceMax(String(Math.min(5000, min + 10)));
              commitPrice();
            }}
            onKeyDown={e => { if (e.key === 'Enter') { const min = Number(priceMin)||0, max = Number(priceMax)||5000; if (max <= min) setPriceMax(String(Math.min(5000,min+10))); commitPrice(); }}}
            className="w-1/2 border border-gray-200 px-3 py-2 text-sm font-sans focus:outline-none focus:border-rose-gold-500" />
        </div>
      </FilterSection>

      {/* Style — only when a single category with known styles is active */}
      {!limitFilters && styleOptions.length > 0 && (
        <FilterSection title="Style">
          <div className="space-y-2.5 mt-2">
            {styleOptions.map(s => (
              <label key={s} className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" value={s}
                  checked={selectedStyles.includes(s)}
                  onChange={() => toggleMultiParam('product_style', s)}
                  className="accent-rose-gold-500" />
                <span className="text-sm font-sans text-luxury-black">{s}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Metal Color */}
      {!limitFilters && (
        <FilterSection title="Metal Color">
          <div className="space-y-2.5 mt-2">
            {metalColors.map(c => (
              <label key={c} className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" value={c}
                  checked={filters.metal_color.split(',').filter(Boolean).includes(c)}
                  onChange={() => toggleMultiParam('metal_color', c)}
                  className="accent-rose-gold-500" />
                <span className="text-sm font-sans text-luxury-black">{c}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Occasion */}
      {!limitFilters && (
        <FilterSection title="Occasion">
          <div className="space-y-2.5 mt-2">
            {occasions.map(o => (
              <label key={o} className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" value={o}
                  checked={filters.occasion.split(',').filter(Boolean).includes(o)}
                  onChange={() => toggleMultiParam('occasion', o)}
                  className="accent-rose-gold-500" />
                <span className="text-sm font-sans text-luxury-black">{o}</span>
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
          {filterPanel}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-1.5 text-xs font-sans uppercase tracking-widest border border-gray-200 px-3 py-2 whitespace-nowrap"
            >
              <SlidersHorizontal size={13} />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
            {data && <p className="text-xs sm:text-sm text-luxury-gray font-sans whitespace-nowrap">{data.pagination?.total || 0} products</p>}
          </div>

          <div className="relative flex-shrink-0">
            <button onClick={() => setShowSort(v => !v)}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-sans border border-gray-200 px-3 py-2 bg-white hover:border-rose-gold-400 transition-colors whitespace-nowrap">
              <span className="text-luxury-gray hidden sm:inline">Sort By:</span>
              <span className="font-semibold text-luxury-black flex items-center gap-1">
                {(() => { const o = sortOptions.find(o => o.value === filters.sort); return o ? <><o.Icon size={13} /><span className="hidden xs:inline">{o.label}</span></> : null; })()}
              </span>
              <ChevronDown size={13} className={`text-luxury-gray transition-transform ${showSort ? 'rotate-180' : ''}`} />
            </button>
            {showSort && (
              <>
                <div className="fixed inset-0 z-10" onMouseDown={() => setShowSort(false)} />
                <div className="absolute right-0 top-full mt-1 w-48 sm:w-52 bg-white border border-gray-100 shadow-lg z-30 py-1">
                  {sortOptions.map(o => (
                    <button key={o.value}
                      onMouseDown={e => e.stopPropagation()}
                      onClick={() => { updateParam('sort', o.value); setShowSort(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-sans hover:bg-rose-gold-50 transition-colors text-left ${filters.sort === o.value ? 'text-rose-gold-500 font-semibold bg-rose-gold-50' : 'text-luxury-black'}`}>
                      <o.Icon size={16} className="flex-shrink-0" />
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile filters */}
        {showFilters && (
          <div className="lg:hidden mb-6 p-4 bg-pink-50 border border-pink-100">
            {filterPanel}
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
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
          <div className="text-center py-20 px-4">
            <div className="text-5xl mb-4">🪬</div>
            <p className="font-serif text-2xl text-luxury-black mb-2">Nothing here yet</p>
            <p className="text-luxury-gray font-sans text-sm mb-8">
              We're still adding pieces to this collection.<br />Explore what's new while you wait.
            </p>
            <button
              onClick={() => navigate('/collections?is_new_arrival=true')}
              className="inline-flex items-center gap-2 bg-luxury-black text-white font-sans text-xs uppercase tracking-[0.2em] px-8 py-4 hover:bg-rose-gold-500 transition-colors duration-300 group"
            >
              <Sparkles size={14} className="group-hover:animate-spin" />
              Explore New Arrivals
              <Sparkles size={14} className="group-hover:animate-spin" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
