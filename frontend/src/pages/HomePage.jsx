import HeroBanner from '../components/home/HeroBanner';
import CategoryGrid from '../components/home/CategoryGrid';
import CategoryShowcase from '../components/home/CategoryShowcase';
import FeaturedCollections from '../components/home/FeaturedCollections';
import BestSelling from '../components/home/BestSelling';
import CategoryCarousels from '../components/home/CategoryCarousels';
import PromoBanner from '../components/home/PromoBanner';
import WatchAndBuy from '../components/home/WatchAndBuy';
import TrustBadges from '../components/home/TrustBadges';
import Testimonials from '../components/home/Testimonials';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const occasionBanners = [
  { label: 'Bridal', image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600&q=80', path: '/collections?occasion=Bridal' },
  { label: 'Daily Wear', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80', path: '/collections?occasion=Daily Wear' },
  { label: 'Festive', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80', path: '/collections?occasion=Festive' },
  { label: 'Gifts', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80', path: '/collections?occasion=Gift' },
];

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* 1. Hero slider */}
      <HeroBanner />

      {/* 2. Category icon strip */}
      <CategoryShowcase />

      {/* 3. Category image grid */}
      <CategoryGrid />

      {/* 4. New Arrivals carousel */}
      <FeaturedCollections />

      {/* 5. Best Selling carousel */}
      <BestSelling />

      {/* 6. Per-category carousels with EXPLORE ALL buttons */}
      <CategoryCarousels />

      {/* 7. Mid-page promo banner */}
      <PromoBanner />

      {/* 8. Watch & Buy video section */}
      <WatchAndBuy />

      {/* 9. Shop by Occasion */}
      <section className="py-14 bg-[#f9f5f2]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-serif text-2xl sm:text-3xl text-luxury-black">Shop by Occasion</h2>
            <Link to="/collections" className="hidden sm:flex items-center gap-1.5 text-xs font-sans uppercase tracking-widest text-rose-gold-500 hover:underline">
              View All <ArrowRight size={13} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {occasionBanners.map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link to={item.path} className="group block relative overflow-hidden aspect-[3/4] rounded-xl">
                  <img src={item.image} alt={item.label} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="font-serif text-xl text-white">{item.label}</p>
                    <p className="text-white/80 text-xs font-sans mt-1 flex items-center gap-1 group-hover:gap-2 transition-all">
                      Explore <ArrowRight size={11} />
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Bridal Banner */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=1920&q=80" alt="Bridal" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/55" />
        </div>
        <div className="relative text-center px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <p className="text-rose-gold-300 font-sans text-xs tracking-[0.5em] uppercase mb-4">Exclusive</p>
            <h2 className="font-serif text-4xl sm:text-6xl text-white mb-4">Bridal Collection 2025</h2>
            <p className="text-white/70 font-sans max-w-lg mx-auto mb-8">
              Complete bridal jewellery sets crafted for your most precious day. Hallmark-certified, every time.
            </p>
            <Link to="/collections?occasion=Bridal" className="inline-flex items-center gap-3 border border-rose-gold-400 text-rose-gold-300 px-10 py-3.5 font-sans text-xs tracking-[0.3em] uppercase hover:bg-rose-gold-500 hover:text-white hover:border-rose-gold-500 transition-all">
              ✦ Explore Bridal ✦
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 11. Trust badges */}
      <TrustBadges />

      {/* 12. Testimonials */}
      <Testimonials />

      {/* 13. Instagram Grid */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <p className="section-subtitle">@zivarajewellery</p>
            <h2 className="font-serif text-2xl sm:text-3xl text-luxury-black">Follow Our Journey</h2>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
            {[
              'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
              'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
              'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400',
              'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400',
              'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400',
              'https://images.unsplash.com/photo-1601121141499-4b34cc13eda7?w=400',
            ].map((url, i) => (
              <a key={i} href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="aspect-square overflow-hidden group">
                <img src={url} alt="Instagram" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
