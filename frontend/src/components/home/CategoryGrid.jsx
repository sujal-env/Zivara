import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const categories = [
  { label: 'Earrings', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80', path: '/collections/earrings' },
  { label: 'Necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80', path: '/collections/necklaces' },
  { label: 'Bangles', image: 'https://images.unsplash.com/photo-1601121141499-4b34cc13eda7?w=600&q=80', path: '/collections/bangles' },
  { label: 'Rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80', path: '/collections/rings' },
  { label: 'Bracelets', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80', path: '/collections/bracelets' },
  { label: 'Mangalsutra', image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600&q=80', path: '/collections/mangalsutra' },
];

export default function CategoryGrid() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <p className="section-subtitle">Browse by Style</p>
          <h2 className="font-serif text-2xl sm:text-3xl text-luxury-black">Shop by Category</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
            >
              <Link to={cat.path} className="group block relative overflow-hidden aspect-[4/5] rounded-xl">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                  <h3 className="font-serif text-xl sm:text-2xl text-white">{cat.label}</h3>
                  <p className="text-white/70 text-xs font-sans mt-0.5 tracking-widest uppercase">Explore →</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
