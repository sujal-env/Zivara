import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Diamond, Shield, Gem, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { imgUrl } from '../../lib/imgUrl';

const fallbackBanners = [
  {
    id: 1,
    image_url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a',
    cta_link: '/collections',
  },
  {
    id: 2,
    image_url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f',
    cta_link: '/collections?is_new_arrival=true',
  },
  {
    id: 3,
    image_url: 'https://images.unsplash.com/photo-1601121141499-4b34cc13eda7',
    cta_link: '/collections?metal_type=Gold',
  },
];

const trustBadges = [
  { icon: Diamond, label: 'Certified\nDiamonds' },
  { icon: Shield, label: 'Trusted\nLegacy' },
  { icon: Gem, label: 'Exquisite\nCraftsmanship' },
  { icon: Sparkles, label: 'Timeless\nElegance' },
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
    const timer = setInterval(() => setCurrent(c => (c + 1) % banners.length), 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const banner = banners[current];

  return (
    <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[560px] overflow-hidden bg-rose-gold-900">
      {/* Background image with crossfade */}
      {banners.map((b, i) => (
        <div
          key={b.id}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          <img
            src={imgUrl(b.image_url, { w: 1200, q: 'auto' })}
            srcSet={`${imgUrl(b.image_url, { w: 640, q: 'auto' })} 640w, ${imgUrl(b.image_url, { w: 1024, q: 'auto' })} 1024w, ${imgUrl(b.image_url, { w: 1440, q: 'auto' })} 1440w`}
            sizes="100vw"
            alt="Zivara Jewellery"
            className="w-full h-full object-cover object-center"
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchpriority={i === 0 ? 'high' : 'low'}
            decoding={i === 0 ? 'sync' : 'async'}
          />
        </div>
      ))}

      {/* Soft warm-pink overlay — matches page theme */}
      <div className="absolute inset-0 bg-rose-gold-700/50" />
      <div className="absolute inset-0 bg-gradient-to-b from-rose-gold-800/30 via-transparent to-rose-gold-800/40" />

      {/* Centered brand content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">

        {/* Ornate top emblem */}
        <div className="mb-3 flex items-center gap-3">
          <div className="h-px w-8 sm:w-14 bg-rose-gold-300/70" />
          <span className="text-rose-gold-200 text-base tracking-[0.5em]">✦</span>
          <div className="h-px w-8 sm:w-14 bg-rose-gold-300/70" />
        </div>

        {/* Brand name */}
        <h1
          className="font-serif text-[32px] sm:text-[52px] lg:text-[62px] text-white tracking-[0.3em] leading-none mb-1"
          style={{ textShadow: '0 2px 20px rgba(0,0,0,0.85)' }}
        >
          ZIVARA
        </h1>
        <p
          className="font-sans text-[8px] sm:text-[10px] lg:text-[11px] tracking-[0.65em] sm:tracking-[0.85em] uppercase text-rose-gold-200 mb-4 sm:mb-5"
          style={{ textShadow: '0 1px 12px rgba(0,0,0,0.85)' }}
        >
          JEWELLERY
        </p>

        {/* Tagline with decorative rules */}
        <div className="flex items-center gap-2 sm:gap-5 mb-4 sm:mb-6">
          <div className="h-px w-8 sm:w-16 bg-rose-gold-300/80" />
          <p
            className="font-script text-base sm:text-xl text-white/95 italic"
            style={{ textShadow: '0 1px 14px rgba(0,0,0,0.9)' }}
          >
            Shine with timeless grace.
          </p>
          <div className="h-px w-10 sm:w-16 bg-rose-gold-300/80" />
        </div>

        {/* Trust badges */}
        <div className="hidden sm:flex gap-8 mb-7">
          {trustBadges.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <div className="w-9 h-9 border border-rose-gold-300/70 rounded-full flex items-center justify-center">
                <Icon size={15} className="text-rose-gold-200" />
              </div>
              <p className="text-white/85 text-[9px] font-sans uppercase tracking-widest text-center leading-tight whitespace-pre-line">
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Mobile trust badges (icon-only row) */}
        <div className="flex sm:hidden gap-5 mb-6">
          {trustBadges.map(({ icon: Icon, label }) => (
            <div key={label} className="w-8 h-8 border border-rose-gold-300/70 rounded-full flex items-center justify-center">
              <Icon size={13} className="text-rose-gold-200" />
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <Link
          to={banner?.cta_link || '/collections'}
          className="inline-flex items-center gap-2 border border-rose-gold-300 text-rose-gold-100 px-7 sm:px-10 py-2.5 sm:py-3 font-sans text-[10px] sm:text-[11px] tracking-[0.3em] uppercase hover:bg-rose-gold-500 hover:text-white hover:border-rose-gold-500 transition-all duration-300"
        >
          DISCOVER THE COLLECTION &nbsp;›
        </Link>
      </div>

      {/* Slide dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2.5">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all duration-300 bg-rose-gold-300 ${i === current ? 'w-5 h-1.5 opacity-100' : 'w-1.5 h-1.5 opacity-40'}`}
          />
        ))}
      </div>

      {/* Prev / Next arrows */}
      <button
        onClick={() => setCurrent(c => (c - 1 + banners.length) % banners.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 border border-white/25 flex items-center justify-center text-white/70 hover:border-rose-gold-300 hover:text-rose-gold-200 transition-colors"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={() => setCurrent(c => (c + 1) % banners.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 border border-white/25 flex items-center justify-center text-white/70 hover:border-rose-gold-300 hover:text-rose-gold-200 transition-colors"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
