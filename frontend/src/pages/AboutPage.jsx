import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart, Award, Leaf, Users, ArrowRight } from 'lucide-react';

const values = [
  { icon: Heart, title: 'Crafted with Love', body: 'Every piece is handcrafted by our master artisans, who bring decades of tradition and precision to each creation.' },
  { icon: Award, title: 'Hallmark Certified', body: 'All our jewellery is BIS hallmark certified, ensuring the highest standards of metal purity and authenticity.' },
  { icon: Leaf, title: 'Ethically Sourced', body: 'We partner only with responsible mines and suppliers who share our commitment to ethical and sustainable practices.' },
  { icon: Users, title: 'Family Legacy', body: 'Founded in 2003, Zivara is a family-owned brand carrying forward three generations of jewellery craftsmanship.' },
];

const team = [
  { name: 'Aarav Mehta', role: 'Founder & Chief Designer', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400' },
  { name: 'Priya Kapoor', role: 'Head of Craftsmanship', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400' },
  { name: 'Rohan Shah', role: 'Gemstone Curator', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400' },
];

export default function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About Us | ZIVARA Premium Artificial Jewellery</title>
        <meta name="description" content="Learn about ZIVARA — a premium artificial jewellery brand crafted with love. Our story, values and commitment to quality jewellery at affordable prices." />
        <link rel="canonical" href="https://www.zivarajewels.online/about" />
        <meta property="og:title" content="About Us | ZIVARA" />
        <meta property="og:description" content="Learn about ZIVARA — premium artificial jewellery crafted with love." />
        <meta property="og:url" content="https://www.zivarajewels.online/about" />
      </Helmet>
    <div>
      {/* Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=1920&q=80"
          alt="About Zivara"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <motion.div
          className="relative text-center px-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-rose-gold-300 font-sans text-xs tracking-[0.5em] uppercase mb-4">Our Story</p>
          <h1 className="font-serif text-5xl sm:text-6xl text-white mb-4">About Zivara</h1>
          <p className="text-white/70 font-sans max-w-lg mx-auto text-sm leading-relaxed">
            Where tradition meets modernity — jewellery crafted to last a lifetime.
          </p>
        </motion.div>
      </section>

      {/* Story */}
      <section className="py-20 max-w-5xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <p className="section-subtitle">The Beginning</p>
            <h2 className="section-title text-3xl mb-6">Two Decades of Timeless Elegance</h2>
            <p className="font-sans text-sm text-luxury-gray leading-relaxed mb-4">
              Zivara was born in 2003 in Mumbai's bustling Zaveri Bazaar, where our founder Aarav Mehta dreamt of bringing
              the grandeur of fine jewellery to every Indian household — without compromise on quality or ethics.
            </p>
            <p className="font-sans text-sm text-luxury-gray leading-relaxed mb-6">
              From a single workshop with three craftsmen, we have grown into a brand trusted by over 1,000 families
              across India. Yet our philosophy remains the same: every piece of Zivara jewellery is a story waiting
              to be passed down through generations.
            </p>
            <Link to="/collections" className="inline-flex items-center gap-2 text-rose-gold-500 font-sans text-sm uppercase tracking-widest hover:gap-3 transition-all">
              Explore Collections <ArrowRight size={14} />
            </Link>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <img
              src="https://images.unsplash.com/photo-1584307833174-a3bbb76ab367?w=800&q=80"
              alt="Craftsman at work"
              className="w-full aspect-[4/5] object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-pink-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="section-subtitle">What We Stand For</p>
            <h2 className="section-title text-3xl">Our Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 text-center"
              >
                <div className="w-12 h-12 bg-rose-gold-50 flex items-center justify-center mx-auto mb-4">
                  <v.icon size={22} className="text-rose-gold-500" />
                </div>
                <h3 className="font-serif text-lg text-luxury-black mb-2">{v.title}</h3>
                <p className="font-sans text-xs text-luxury-gray leading-relaxed">{v.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-luxury-black">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[
              { value: '20+', label: 'Years of Excellence' },
              { value: '50K+', label: 'Happy Families' },
              { value: '2000+', label: 'Unique Designs' },
              { value: '100%', label: 'Hallmark Certified' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="font-serif text-4xl text-rose-gold-400 mb-2">{stat.value}</p>
                <p className="font-sans text-xs text-white/60 uppercase tracking-[0.2em]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="section-subtitle">The Artisans</p>
            <h2 className="section-title text-3xl">Meet Our Team</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="aspect-square overflow-hidden mb-4 bg-cream">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-serif text-lg text-luxury-black">{member.name}</h3>
                <p className="font-sans text-xs text-rose-gold-500 uppercase tracking-widest mt-1">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
