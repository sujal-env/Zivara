import { useParams } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';

export default function CollectionsPage() {
  const { category } = useParams();

  const title = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : 'All Jewellery';

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <p className="section-subtitle">Our Catalogue</p>
        <h1 className="section-title">{title}</h1>
        <div className="w-12 h-px bg-rose-gold-300 mt-3" />
      </div>
      <ProductGrid category={category} />
    </div>
  );
}
