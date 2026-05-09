import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const categoryImages = {
  necklaces: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300&q=80',
  rings: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=300&q=80',
  earrings: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=300&q=80',
  bracelets: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=300&q=80',
  bangles: 'https://images.unsplash.com/photo-1601121141499-4b34cc13eda7?w=300&q=80',
  mangalsutra: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=300&q=80',
  anklets: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=300&q=80',
  pendants: 'https://images.unsplash.com/photo-1584307833174-a3bbb76ab367?w=300&q=80',
};

const fallback = [
  { slug: 'earrings', name: 'Earrings' },
  { slug: 'necklaces', name: 'Necklaces' },
  { slug: 'bangles', name: 'Bangles' },
  { slug: 'rings', name: 'Rings' },
  { slug: 'bracelets', name: 'Bracelets' },
  { slug: 'mangalsutra', name: 'Mangalsutra' },
  { slug: 'anklets', name: 'Anklets' },
  { slug: 'pendants', name: 'Pendants' },
];

export default function CategoryShowcase() {
  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
    staleTime: 600000,
  });

  const categories = (data?.data?.length ? data.data : fallback).map(cat => ({
    ...cat,
    image: cat.image_url || categoryImages[cat.slug] || categoryImages.necklaces,
  }));

  return (
    <section className="py-10 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-2xl sm:text-3xl text-luxury-black text-center mb-8">Shop by Category</h2>

        <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-2 scrollbar-hide justify-start sm:justify-center">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/collections/${cat.slug}`}
              className="flex-shrink-0 group flex flex-col items-center gap-2.5"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 overflow-hidden rounded-xl border border-gray-100 group-hover:border-rose-gold-300 shadow-sm group-hover:shadow-luxury transition-all duration-300">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <span className="text-xs font-sans text-luxury-charcoal group-hover:text-rose-gold-500 transition-colors text-center leading-tight font-medium">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
