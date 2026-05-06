import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const categoryImages = {
  necklaces: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600',
  rings: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600',
  earrings: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600',
  bracelets: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600',
  bangles: 'https://images.unsplash.com/photo-1601121141499-4b34cc13eda7?w=600',
  mangalsutra: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600',
  anklets: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600',
  pendants: 'https://images.unsplash.com/photo-1584307833174-a3bbb76ab367?w=600',
};

const fallback = [
  { slug: 'necklaces', name: 'Necklaces' },
  { slug: 'rings', name: 'Rings' },
  { slug: 'earrings', name: 'Earrings' },
  { slug: 'bracelets', name: 'Bracelets' },
  { slug: 'bangles', name: 'Bangles' },
  { slug: 'mangalsutra', name: 'Mangalsutra' },
];

export default function CategoryShowcase() {
  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
    staleTime: 600000,
  });

  const categories = (data?.data?.length ? data.data.slice(0, 6) : fallback).map(cat => ({
    ...cat,
    image: cat.image_url || categoryImages[cat.slug] || categoryImages.necklaces,
  }));

  return (
    <section className="py-20 bg-cream-dark">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="section-subtitle">Shop by Category</p>
          <h2 className="section-title">Find Your Perfect Piece</h2>
          <div className="w-16 h-px bg-rose-gold-300 mx-auto mt-4" />
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Link to={`/collections/${cat.slug}`} className="group block text-center">
                <div className="relative aspect-square overflow-hidden rounded-full mb-4 shadow-luxury">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-black/0 transition-colors duration-300 rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="font-serif text-base text-white drop-shadow-lg font-medium">{cat.name}</p>
                  </div>
                </div>
                <p className="font-sans text-sm text-luxury-black group-hover:text-rose-gold-500 transition-colors tracking-wide">
                  {cat.name}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
