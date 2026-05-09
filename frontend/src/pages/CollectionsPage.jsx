import { useParams } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';

export default function CollectionsPage() {
  const { category } = useParams();

  const title = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : 'All Products';

  return (
    <div className="bg-white min-h-screen">
      {/* Page header */}
      <div className="bg-[#f9f5f2] border-b border-gray-100 py-8 px-4 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl text-luxury-black">{title}</h1>
        <div className="w-10 h-px bg-rose-gold-400 mx-auto mt-3" />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <ProductGrid category={category} />
      </div>
    </div>
  );
}
