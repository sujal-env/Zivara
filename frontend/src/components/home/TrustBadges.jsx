import { motion } from 'framer-motion';
import { Shield, Truck, RefreshCw, Award, Phone, Star, CreditCard, Clock } from 'lucide-react';

const badges = [
  { icon: Shield, title: '100% Certified', desc: 'BIS Hallmark on every piece' },
  { icon: Award, title: 'Lifetime Exchange', desc: 'Exchange your jewellery anytime' },
  { icon: RefreshCw, title: '30-Day Returns', desc: 'No questions asked' },
  { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: Phone, title: '24/7 Support', desc: 'Always here to help you' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'UPI, Cards, COD accepted' },
  { icon: Star, title: 'Premium Quality', desc: 'Crafted by master artisans' },
  { icon: Clock, title: 'On-Time Delivery', desc: '3–5 business days' },
];

export default function TrustBadges() {
  return (
    <section className="py-16 bg-luxury-black">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-rose-gold-400 font-sans text-xs tracking-[0.4em] uppercase mb-2">Why Choose Us</p>
          <h2 className="font-serif text-3xl text-white">The Zivara Promise</h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-6">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="text-center group"
            >
              <div className="w-14 h-14 border border-rose-gold-500/40 flex items-center justify-center mx-auto mb-3 group-hover:border-rose-gold-500 group-hover:bg-rose-gold-500/10 transition-all duration-300">
                <badge.icon size={22} className="text-rose-gold-400 group-hover:text-rose-gold-300 transition-colors" />
              </div>
              <p className="font-sans text-sm font-semibold text-white mb-1">{badge.title}</p>
              <p className="font-sans text-xs text-white/50 leading-relaxed">{badge.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
