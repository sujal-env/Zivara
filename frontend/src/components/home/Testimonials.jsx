import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Priya Sharma',
    location: 'Mumbai',
    rating: 5,
    text: 'I ordered the Kundan necklace set for my wedding and the quality exceeded my expectations! Every guest was complimenting it. The hallmark certification gave me so much confidence. Zivara is my go-to for all things precious.',
    product: 'Kundan Bridal Necklace Set',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
  },
  {
    name: 'Sneha Patel',
    location: 'Ahmedabad',
    rating: 5,
    text: 'The diamond earrings I gifted my mother-in-law were absolutely gorgeous. The packaging was luxurious, the stones were sparkling, and delivery was on time. Will definitely buy again for Diwali!',
    product: 'Diamond Hoop Earrings',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
  },
  {
    name: 'Meera Nair',
    location: 'Kochi',
    rating: 5,
    text: 'From browsing to delivery, the experience was seamless. The gold bangles are exactly as shown — the colour, the weight, the finish. Worth every rupee. Customer service also resolved my query within minutes!',
    product: 'Classic Gold Bangles',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
  },
];

export default function Testimonials() {
  const [current, setCurrent] = useState(0);

  return (
    <section className="py-20 bg-gradient-rose overflow-hidden">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <p className="section-subtitle">Customer Stories</p>
          <h2 className="section-title">What Our Customers Say</h2>
          <div className="w-16 h-px bg-rose-gold-300 mx-auto mt-4" />
        </motion.div>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-8 sm:p-12 shadow-luxury text-center"
            >
              <Quote size={32} className="text-rose-gold-200 mx-auto mb-6" />
              <p className="font-serif text-lg sm:text-xl text-luxury-black leading-relaxed italic mb-8">
                "{testimonials[current].text}"
              </p>
              <div className="flex justify-center gap-1 mb-4">
                {Array(testimonials[current].rating).fill(0).map((_, i) => (
                  <Star key={i} size={16} className="fill-gold text-gold" />
                ))}
              </div>
              <div className="flex items-center justify-center gap-3">
                <img src={testimonials[current].avatar} alt={testimonials[current].name}
                  className="w-12 h-12 rounded-full object-cover" />
                <div className="text-left">
                  <p className="font-serif text-luxury-black">{testimonials[current].name}</p>
                  <p className="text-xs text-luxury-gray font-sans">{testimonials[current].location} · {testimonials[current].product}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <button onClick={() => setCurrent(c => (c - 1 + testimonials.length) % testimonials.length)}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 bg-white shadow-luxury flex items-center justify-center hover:bg-rose-gold-50">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setCurrent(c => (c + 1) % testimonials.length)}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 bg-white shadow-luxury flex items-center justify-center hover:bg-rose-gold-50">
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex justify-center gap-2 mt-6">
          {testimonials.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-rose-gold-500 w-6' : 'bg-rose-gold-200'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
