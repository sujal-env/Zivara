import CategoryGrid from '../components/home/CategoryGrid';
import CategoryShowcase from '../components/home/CategoryShowcase';
import FeaturedCollections from '../components/home/FeaturedCollections';
import BestSelling from '../components/home/BestSelling';
import CategoryCarousels from '../components/home/CategoryCarousels';
import TrustBadges from '../components/home/TrustBadges';
import Testimonials from '../components/home/Testimonials';
import InstagramShowcase from '../components/home/InstagramShowcase';
import GiftStudio from '../components/home/GiftStudio';
import { Helmet } from 'react-helmet-async';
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
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ZIVARA',
    url: 'https://www.zivarajewels.online',
    logo: 'https://www.zivarajewels.online/favicon.png',
    description: 'Premium artificial jewellery brand offering necklaces, earrings, rings, bracelets and gift hampers.',
    contactPoint: { '@type': 'ContactPoint', email: 'jewelsbyzivara@gmail.com', contactType: 'customer service' },
    sameAs: ['https://www.instagram.com/zivara.jewels'],
  };

  return (
    <>
      <Helmet>
        <title>ZIVARA | Premium Artificial Jewellery — Crafted for Compliments</title>
        <meta name="description" content="Zivara Jewels — Crafted for Compliments. Stylish anti-tarnish jewellery including earrings, necklaces, rings, bracelets, jhumkas & curated gift hampers." />
        <link rel="canonical" href="https://www.zivarajewels.online/" />
        <meta property="og:title" content="ZIVARA | Premium Artificial Jewellery" />
        <meta property="og:description" content="Stylish anti-tarnish jewellery — earrings, necklaces, rings, bracelets & curated gift hampers. Crafted for Compliments." />
        <meta property="og:image" content="https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415161/zivara/hero-banner.jpg" />
        <meta property="og:url" content="https://www.zivarajewels.online/" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="ZIVARA | Premium Artificial Jewellery" />
        <meta name="twitter:description" content="Stylish anti-tarnish jewellery — earrings, necklaces, rings & curated gift hampers. Crafted for Compliments." />
        <meta name="twitter:image" content="https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415161/zivara/hero-banner.jpg" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <div className="bg-white">
      {/* 1. Category icon strip */}
      <CategoryShowcase />

      {/* 2. Hero banner — Crafted for Compliments */}
      <section className="relative overflow-hidden">
        <Link to="/collections">
          <img
            src="https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415161/zivara/hero-banner.jpg"
            alt="Zivara Jewels — Crafted for Compliments"
            className="w-full object-cover object-center"
          />
        </Link>
      </section>

      {/* 3. Category image grid */}
      <CategoryGrid />

      {/* 4. Shop by Occasion */}
      <section className="py-8 sm:py-10 bg-[#faf8f4]">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-serif text-xl sm:text-3xl font-normal text-luxury-black text-center mb-6 sm:mb-8">
            Shop by Occasion
          </h2>
          <div className="flex gap-3 sm:gap-5 overflow-x-auto pb-2 scrollbar-hide justify-start sm:justify-center">
            {occasionBanners.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className="flex-shrink-0 group flex flex-col items-center gap-2 sm:gap-3"
              >
                <div className="w-[100px] h-[100px] sm:w-[160px] sm:h-[160px] lg:w-[180px] lg:h-[180px] overflow-hidden rounded-2xl shadow-sm group-hover:shadow-md transition-all duration-300">
                  <img src={item.image} alt={item.label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <span className="text-[11px] sm:text-sm font-sans font-medium text-luxury-charcoal group-hover:text-rose-gold-600 transition-colors text-center">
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

      {/* 8. Gift Studio — interactive hamper builder */}
      <GiftStudio />

      {/* 11. Trust badges */}
      <TrustBadges />

      {/* 12. Testimonials */}
      <Testimonials />

      {/* 13. Instagram Showcase */}
      <InstagramShowcase />
    </div>
    </>
  );
}
