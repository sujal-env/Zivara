import { motion } from 'framer-motion';
import { Truck, MessageCircle, CreditCard, ShieldCheck } from 'lucide-react';

const badges = [
  { icon: Truck, title: 'Free Shipping', desc: 'Free delivery on all orders above ₹1299 across India with premium packaging.' },
  { icon: MessageCircle, title: '24/7 Support', desc: 'Dedicated customer support available anytime for your assistance.' },
  { icon: CreditCard, title: 'Secure Payments', desc: '100% safe checkout with trusted payment gateways and encryption.' },
  { icon: ShieldCheck, title: 'Trusted Quality', desc: 'Handpicked premium jewellery crafted with elegance and perfection.' },
];

export default function TrustBadges() {
  return (
    <section className="py-10 sm:py-16 bg-[#f2ede8]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-4 sm:p-8 flex flex-col items-center text-center shadow-sm hover:shadow-luxury transition-shadow duration-300"
            >
              <div className="w-11 h-11 sm:w-16 sm:h-16 rounded-full bg-rose-gold-500 flex items-center justify-center mb-3 sm:mb-5 shadow-md">
                <badge.icon size={18} className="sm:hidden text-white" />
                <badge.icon size={26} className="hidden sm:block text-white" />
              </div>
              <h3 className="font-serif text-sm sm:text-lg text-luxury-black mb-1 sm:mb-2">{badge.title}</h3>
              <p className="font-sans text-[11px] sm:text-sm text-luxury-gray leading-relaxed hidden sm:block">{badge.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
