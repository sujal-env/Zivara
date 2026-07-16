import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gift, Heart, Sparkles, Crown, Watch } from 'lucide-react';

const hampers = [
  {
    name: 'Birthday Hamper',
    icon: Gift,
    desc: 'Make her day magical',
    path: '/hampers/birthday',
    bg: 'bg-rose-50',
    iconColor: 'text-rose-gold-500',
    border: 'border-rose-gold-200',
  },
  {
    name: 'Anniversary Hamper',
    icon: Heart,
    desc: 'Celebrate love & togetherness',
    path: '/hampers/anniversary',
    bg: 'bg-pink-50',
    iconColor: 'text-pink-500',
    border: 'border-pink-200',
  },
  {
    name: 'Festive Hamper',
    icon: Sparkles,
    desc: 'Joy for every celebration',
    path: '/hampers/festive',
    bg: 'bg-amber-50',
    iconColor: 'text-amber-500',
    border: 'border-amber-200',
  },
  {
    name: 'For Her',
    icon: Crown,
    desc: 'Curated just for the women you love',
    path: '/hampers/for-her',
    bg: 'bg-rose-50',
    iconColor: 'text-rose-gold-500',
    border: 'border-rose-gold-200',
  },
  {
    name: 'For Him',
    icon: Watch,
    desc: 'Thoughtful gifting for every man',
    path: '/hampers/for-him',
    bg: 'bg-blue-50',
    iconColor: 'text-blue-400',
    border: 'border-blue-200',
  },
];

export default function GiftHampers() {
  return (
    <section>
      {/* Full-width banner — image already contains branding text */}
      <div className="relative w-full overflow-hidden">
        <img
          src="https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415158/zivara/gift-hampers-banner.jpg"
          alt="Zivara Gift Hampers"
          className="w-full object-cover object-center"
        />
        {/* Subtle bottom gradient + CTA */}
        <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center pb-7">
          <Link
            to="/hampers"
            className="inline-flex items-center gap-3 bg-rose-gold-500 text-white px-10 py-3.5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-rose-gold-600 transition-all duration-300 shadow-lg rounded-full"
          >
            ✦ SHOP ALL HAMPERS ✦
          </Link>
        </div>
      </div>

      {/* Hamper type cards */}
      <div className="bg-[#FDF0F1] py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide justify-start sm:justify-center">
            {hampers.map((h, i) => {
              const Icon = h.icon;
              return (
                <motion.div
                  key={h.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link
                    to={h.path}
                    className={`flex-shrink-0 group flex flex-col items-center gap-2 sm:gap-3 w-[130px] sm:w-[175px] lg:w-[195px] h-[170px] sm:h-[230px] lg:h-[250px] p-4 sm:p-6 rounded-2xl border ${h.bg} ${h.border} hover:shadow-luxury transition-all duration-300 justify-center`}
                  >
                    <div className={`w-11 h-11 sm:w-16 sm:h-16 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                      <Icon size={20} className={`sm:hidden ${h.iconColor}`} />
                      <Icon size={28} className={`hidden sm:block ${h.iconColor}`} />
                    </div>
                    <div className="text-center">
                      <p className="font-sans font-semibold text-[11px] sm:text-[14px] text-luxury-charcoal leading-tight mb-1">
                        {h.name}
                      </p>
                      <p className="font-sans text-[10px] sm:text-[12px] text-luxury-gray leading-tight hidden sm:block">
                        {h.desc}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
