import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gift, Heart, Sparkles, Crown, Watch } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid';

const hamperTypes = [
  {
    name: 'Birthday Hamper',
    slug: 'birthday',
    icon: Gift,
    desc: 'Make her day magical',
    bg: 'bg-rose-50',
    iconColor: 'text-rose-gold-500',
    border: 'border-rose-gold-200',
    filters: { occasion: 'Birthday' },
  },
  {
    name: 'Anniversary Hamper',
    slug: 'anniversary',
    icon: Heart,
    desc: 'Celebrate love & togetherness',
    bg: 'bg-pink-50',
    iconColor: 'text-pink-500',
    border: 'border-pink-200',
    filters: { occasion: 'Anniversary' },
  },
  {
    name: 'Festive Hamper',
    slug: 'festive',
    icon: Sparkles,
    desc: 'Joy for every celebration',
    bg: 'bg-amber-50',
    iconColor: 'text-amber-500',
    border: 'border-amber-200',
    filters: { occasion: 'Festive' },
  },
  {
    name: 'For Her',
    slug: 'for-her',
    icon: Crown,
    desc: 'Curated just for the women you love',
    bg: 'bg-rose-50',
    iconColor: 'text-rose-gold-500',
    border: 'border-rose-gold-200',
    filters: { occasion: 'For Her' },
  },
  {
    name: 'For Him',
    slug: 'for-him',
    icon: Watch,
    desc: 'Thoughtful gifting for every man',
    bg: 'bg-blue-50',
    iconColor: 'text-blue-400',
    border: 'border-blue-200',
    filters: { occasion: 'For Him' },
  },
];

export default function HampersPage() {
  const { type } = useParams();
  const selected = type ? hamperTypes.find((h) => h.slug === type) : null;

  return (
    <div className="bg-white min-h-screen">
      {/* Banner */}
      <div className="relative w-full overflow-hidden">
        <img
          src="https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415158/zivara/gift-hampers-banner.jpg"
          alt="Zivara Gift Hampers"
          className="w-full object-cover object-center"
        />
        {!type && (
          <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center pb-7">
            <p className="text-white font-sans text-sm tracking-[0.3em] uppercase">✦ Curated with Love ✦</p>
          </div>
        )}
      </div>

      {/* Shop by Hamper Type — only on /hampers (no type selected) */}
      {!type && (
        <section className="py-14 bg-[#FDF0F1]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-10">
              <p className="text-rose-gold-500 font-sans text-xs tracking-[0.4em] uppercase mb-2">Gift with Purpose</p>
              <h2 className="font-serif text-3xl text-luxury-black">Shop by Hamper Type</h2>
            </div>
            <div className="flex flex-wrap gap-4 justify-center">
              {hamperTypes.map((h, i) => {
                const Icon = h.icon;
                return (
                  <motion.div
                    key={h.slug}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <Link
                      to={`/hampers/${h.slug}`}
                      className={`flex flex-col items-center gap-3 w-[175px] sm:w-[200px] h-[230px] sm:h-[250px] p-6 rounded-2xl border ${h.bg} ${h.border} hover:shadow-luxury transition-all duration-300 justify-center`}
                    >
                      <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm">
                        <Icon size={28} className={h.iconColor} />
                      </div>
                      <div className="text-center">
                        <p className="font-sans font-semibold text-[14px] text-luxury-charcoal leading-tight mb-1">{h.name}</p>
                        <p className="font-sans text-[12px] text-luxury-gray leading-tight">{h.desc}</p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Products */}
      <section id="products" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-serif text-2xl text-luxury-black mb-8 text-center">
            {selected ? selected.name : 'All Gift Hampers'}
          </h2>
          <ProductGrid
            category={selected ? undefined : 'gift-hamper'}
            occasion={selected ? selected.filters.occasion : undefined}
            limitFilters
          />
        </div>
      </section>
    </div>
  );
}
