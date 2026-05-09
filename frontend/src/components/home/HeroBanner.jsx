import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Gem, Shield, Star, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const fallbackBanners = [
  {
    id: 1,
    title: 'Timeless Beauty,\nCrafted for You',
    subtitle: 'Discover exquisite jewellery that celebrates every moment.',
    image_url: 'https://images.unsplash.com/photo-1616611093516-e70a7f04b6db?w=1920&q=90',
    cta_text: 'Explore Collection',
    cta_link: '/collections',
  },
  {
    id: 2,
    title: 'Bridal Collection\n2025',
    subtitle: 'Complete sets crafted for your most precious day.',
    image_url: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=1920&q=90',
    cta_text: 'Explore Bridal',
    cta_link: '/collections?occasion=Bridal',
  },
  {
    id: 3,
    title: 'Pure Gold\nMasterpieces',
    subtitle: '22K gold & ethically-sourced gemstones, hallmark certified.',
    image_url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920&q=90',
    cta_text: 'Shop Gold',
    cta_link: '/collections?metal_type=Gold',
  },
];

const heroBadges = [
  { icon: Gem, label: 'Exquisite\nCraftsmanship' },
  { icon: Shield, label: 'Premium\nQuality' },
  { icon: Star, label: 'Trusted\nLegacy' },
  { icon: Sparkles, label: 'Perfect for\nEvery Occasion' },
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
    <div className="relative w-full h-[70vh] sm:h-[88vh] overflow-hidden bg-luxury-black">
      <AnimatePresence mode="sync">
        {banners.map((banner, i) =>
          i === current ? (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0"
            >
              <img src={banner.image_url} alt={banner.title} className="w-full h-full object-cover" />
              {/* Rich dark overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Content */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-8 sm:px-16 w-full">
                  <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="max-w-xl"
                  >
                    {/* Brand name */}
                    <p className="font-serif text-xs sm:text-sm tracking-[0.5em] uppercase text-rose-gold-300 mb-3">
                      Zivara Jewellery
                    </p>
                    {/* Decorative line */}
                    <div className="w-10 h-px bg-rose-gold-400 mb-5" />

                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-white leading-tight mb-4 whitespace-pre-line">
                      {banner.title}
                    </h1>
                    <p className="font-sans text-white/75 text-sm sm:text-base mb-8 leading-relaxed">
                      {banner.subtitle}
                    </p>

                    {/* Badges row */}
                    <div className="hidden sm:flex gap-6 mb-8">
                      {heroBadges.map(({ icon: Icon, label }) => (
                        <div key={label} className="flex flex-col items-center gap-1.5">
                          <div className="w-10 h-10 border border-rose-gold-400/60 flex items-center justify-center">
                            <Icon size={16} className="text-rose-gold-300" />
                          </div>
                          <p className="text-white/70 text-[10px] font-sans text-center leading-tight whitespace-pre-line uppercase tracking-wide">
                            {label}
                          </p>
                        </div>
                      ))}
                    </div>

                    {banner.cta_link && (
                      <Link
                        to={banner.cta_link}
                        className="inline-flex items-center gap-3 border border-rose-gold-400 text-rose-gold-300 px-8 py-3.5 font-sans text-xs tracking-[0.3em] uppercase hover:bg-rose-gold-500 hover:text-white hover:border-rose-gold-500 transition-all duration-300"
                      >
                        ✦ {banner.cta_text || 'Discover the Collection'} ✦
                      </Link>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ) : null
        )}
      </AnimatePresence>

      {/* Dot indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5">
        {banners.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`h-px transition-all duration-500 bg-rose-gold-300 ${i === current ? 'w-10 opacity-100' : 'w-5 opacity-40'}`} />
        ))}
      </div>

      {/* Arrows */}
      <button onClick={() => setCurrent(c => (c - 1 + banners.length) % banners.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 border border-white/30 flex items-center justify-center text-white hover:border-rose-gold-400 hover:text-rose-gold-300 transition-colors">
        <ChevronLeft size={20} />
      </button>
      <button onClick={() => setCurrent(c => (c + 1) % banners.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 border border-white/30 flex items-center justify-center text-white hover:border-rose-gold-400 hover:text-rose-gold-300 transition-colors">
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
