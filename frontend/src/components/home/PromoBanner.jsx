import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { imgUrl } from '../../lib/imgUrl';

export default function PromoBanner() {
  return (
    <section className="relative overflow-hidden h-64 sm:h-80">
      <img
        src={imgUrl('https://images.unsplash.com/photo-1611591437281-460bfbe1220a', { w: 1200, q: 'auto' })}
        srcSet={`${imgUrl('https://images.unsplash.com/photo-1611591437281-460bfbe1220a', { w: 640, q: 'auto' })} 640w, ${imgUrl('https://images.unsplash.com/photo-1611591437281-460bfbe1220a', { w: 1200, q: 'auto' })} 1200w`}
        sizes="100vw"
        alt="Zivara Jewellery"
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
        decoding="async"
      />
      <div className="absolute inset-0 bg-luxury-black/60" />

      <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-rose-gold-300 font-sans text-xs tracking-[0.6em] uppercase mb-3">
            Crafted For You
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl text-white mb-2 leading-tight">
            Celebrate Every Moment
          </h2>
          <p className="text-white/65 font-sans text-sm max-w-md mx-auto mb-7">
            Discover our curated collections for weddings, festivals, and everyday elegance.
          </p>
          <Link
            to="/collections"
            className="inline-flex items-center gap-3 border border-rose-gold-400 text-rose-gold-300 px-10 py-3 font-sans text-xs tracking-[0.35em] uppercase hover:bg-rose-gold-500 hover:text-white hover:border-rose-gold-500 transition-all duration-300"
          >
            ✦ Shop Now ✦
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
