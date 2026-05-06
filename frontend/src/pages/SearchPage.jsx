import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <p className="section-subtitle">Search Results</p>
        <h1 className="section-title">{q ? `"${q}"` : 'All Products'}</h1>
        <div className="w-12 h-px bg-rose-gold-300 mt-3" />
      </div>
      <ProductGrid />
    </div>
  );
}
