import CategoryGrid from '../components/home/CategoryGrid';
import CategoryShowcase from '../components/home/CategoryShowcase';
import FeaturedCollections from '../components/home/FeaturedCollections';
import BestSelling from '../components/home/BestSelling';
import CategoryCarousels from '../components/home/CategoryCarousels';
import TrustBadges from '../components/home/TrustBadges';
import GiftHampers from '../components/home/GiftHampers';
import Testimonials from '../components/home/Testimonials';
import InstagramShowcase from '../components/home/InstagramShowcase';
import { Link } from 'react-router-dom';

const occasionBanners = [
  { label: 'Bridal',      image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415169/zivara/occasion-bridal.jpg',      path: '/collections?occasion=Bridal' },
  { label: 'Daily Wear',  image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415171/zivara/occasion-daily-wear.jpg',  path: '/collections?occasion=Daily Wear' },
  { label: 'Party Wear',  image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415179/zivara/partywear.jpg',            path: '/collections?occasion=Party Wear' },
  { label: 'Festive',     image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415152/zivara/festive.jpg',              path: '/collections?occasion=Festive' },
  { label: 'Office Wear', image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415175/zivara/occasion-office-wear.jpg', path: '/collections?occasion=Office Wear' },
  { label: 'Gifts',       image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415173/zivara/occasion-gifts.jpg',       path: '/collections?occasion=Gift' },
];

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* 1. Category icon strip */}
      <CategoryShowcase />

      {/* 2. Gift Hampers banner */}
      <GiftHampers />

      {/* 3. Category image grid */}
      <CategoryGrid />

      {/* 4. Shop by Occasion */}
      <section className="py-10 bg-[#faf8f4]">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-luxury-black text-center mb-8">
            Shop by Occasion
          </h2>
          <div className="flex flex-wrap gap-5 justify-center">
            {occasionBanners.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className="flex-shrink-0 group flex flex-col items-center gap-3"
              >
                <div className="w-[160px] h-[160px] sm:w-[180px] sm:h-[180px] overflow-hidden rounded-2xl shadow-sm group-hover:shadow-md transition-all duration-300">
                  <img src={item.image} alt={item.label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <span className="text-[13px] sm:text-sm font-sans font-medium text-luxury-charcoal group-hover:text-rose-gold-600 transition-colors text-center">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. New Arrivals carousel */}
      <FeaturedCollections />

      {/* 6. Best Selling carousel */}
      <BestSelling />

      {/* 7. Per-category carousels with EXPLORE ALL buttons */}
      <CategoryCarousels />

      {/* Bridal Banner */}
      <section className="relative overflow-hidden">
        <Link to="/collections">
          <img
            src="https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415161/zivara/hero-banner.jpg"
            alt="Zivara Jewels — Crafted for Compliments"
            className="w-full object-cover object-center"
          />
        </Link>
      </section>

      {/* 11. Trust badges */}
      <TrustBadges />

      {/* 12. Testimonials */}
      <Testimonials />

      {/* 13. Instagram Showcase */}
      <InstagramShowcase />
    </div>
  );
}
