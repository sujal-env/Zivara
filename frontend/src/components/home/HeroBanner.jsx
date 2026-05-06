import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const fallbackBanners = [
  {
    id: 1,
    title: 'Bridal Collection 2025',
    subtitle: 'Timeless elegance for your most beautiful moments',
    image_url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920&q=85',
    cta_text: 'Explore Collection',
    cta_link: '/collections?occasion=bridal',
  },
  {
    id: 2,
    title: 'Pure Gold Masterpieces',
    subtitle: 'Crafted with 22K gold & ethically-sourced gemstones',
    image_url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920&q=85',
    cta_text: 'Shop Gold',
    cta_link: '/collections?metal_type=Gold',
  },
  {
    id: 3,
    title: 'Diamond Elegance',
    subtitle: 'Where diamonds meet artisanal craftsmanship',
    image_url: 'https://images.unsplash.com/photo-1616611093516-e70a7f04b6db?w=1920&q=85',
    cta_text: 'Discover Diamonds',
    cta_link: '/collections?gemstone=Diamond',
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const { data } = useQuery({
    queryKey: ['banners'],
    queryFn: () => api.get('/admin/banners').then(r => r.data).catch(() => ({ data: [] })),
    staleTime: 600000,
  });

  const banners = data?.data?.length ? data.data.filter(b => b.is_active) : fallbackBanners;

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % banners.length), 5500);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <div className="relative w-full h-[75vh] sm:h-[85vh] overflow-hidden bg-cream">
      <AnimatePresence mode="sync">
        {banners.map((banner, i) =>
          i === current ? (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              <img
                src={banner.image_url}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />

              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-8 sm:px-16">
                  <motion.div
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.7 }}
                  >
                    <p className="text-rose-gold-300 font-sans text-xs sm:text-sm tracking-[0.4em] uppercase mb-4">
                      Zivara Jewellery
                    </p>
                    <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl text-white leading-tight mb-4 max-w-2xl">
                      {banner.title}
                    </h1>
                    <p className="font-sans text-white/80 text-sm sm:text-base mb-8 max-w-lg">
                      {banner.subtitle}
                    </p>
                    {banner.cta_link && (
                      <Link to={banner.cta_link} className="inline-block btn-primary bg-white text-luxury-black hover:bg-rose-gold-500 hover:text-white">
                        {banner.cta_text || 'Shop Now'}
                      </Link>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ) : null
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5">
        {banners.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`h-0.5 transition-all duration-500 bg-white ${i === current ? 'w-8 opacity-100' : 'w-4 opacity-50'}`} />
        ))}
      </div>

      <button onClick={() => setCurrent(c => (c - 1 + banners.length) % banners.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/40 transition-colors">
        <ChevronLeft size={20} />
      </button>
      <button onClick={() => setCurrent(c => (c + 1) % banners.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/40 transition-colors">
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
