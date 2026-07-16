import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

const FLOATING_ITEMS = [
  { icon: '📿', label: 'Necklace', delay: 0,    x: '-30%', y: '-20%' },
  { icon: '💍', label: 'Ring',     delay: 0.15,  x: '30%',  y: '-25%' },
  { icon: '💎', label: 'Bracelet', delay: 0.3,   x: '-38%', y: '15%'  },
  { icon: '🌹', label: 'Flowers',  delay: 0.45,  x: '38%',  y: '10%'  },
  { icon: '🍫', label: 'Choco',    delay: 0.6,   x: '-18%', y: '32%'  },
  { icon: '🕯️', label: 'Candle',   delay: 0.75,  x: '20%',  y: '30%'  },
];

function MiniGiftBox({ isOpen }) {
  return (
    <svg viewBox="0 0 120 130" className="w-full h-full drop-shadow-2xl">
      <defs>
        <linearGradient id="t-boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9EEF0" />
          <stop offset="100%" stopColor="#E8C8CC" />
        </linearGradient>
        <linearGradient id="t-lidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF0F2" />
          <stop offset="100%" stopColor="#EDD4D8" />
        </linearGradient>
        <radialGradient id="t-glow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FFF8D4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>
        <filter id="t-shadow">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#B76E79" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Shadow */}
      <ellipse cx="60" cy="127" rx="38" ry="5" fill="rgba(0,0,0,0.08)" />

      {/* Box body */}
      <rect x="12" y="66" width="96" height="58" rx="3" fill="url(#t-boxGrad)" filter="url(#t-shadow)" />
      <rect x="12" y="66" width="8" height="58" fill="#D4B0B4" opacity="0.5" />
      <rect x="55" y="66" width="10" height="58" fill="#D4AF37" opacity="0.2" />
      <rect x="12" y="118" width="96" height="5" rx="2" fill="#D4AF37" opacity="0.25" />

      {/* Inner glow when open */}
      <AnimatePresence>
        {isOpen && (
          <motion.rect
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            x="12" y="66" width="96" height="58"
            fill="url(#t-glow)"
          />
        )}
      </AnimatePresence>

      {/* Lid */}
      <motion.g
        animate={isOpen ? { y: -34, rotate: -10 } : { y: 0, rotate: 0 }}
        transition={{ duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ transformOrigin: '60px 66px' }}
      >
        <rect x="8" y="52" width="104" height="18" rx="3" fill="url(#t-lidGrad)" filter="url(#t-shadow)" />
        <rect x="8" y="50" width="104" height="6" rx="2" fill="#F5E0E4" />
        <rect x="55" y="50" width="10" height="20" fill="#D4AF37" opacity="0.25" />
        <rect x="8" y="50" width="104" height="2" rx="1" fill="#D4AF37" opacity="0.5" />

        <text x="60" y="63" textAnchor="middle" fontFamily="Georgia, serif" fontSize="6" letterSpacing="2" fill="#B76E79" opacity="0.7">
          ZIVARA
        </text>

        {/* Ribbon */}
        <motion.g animate={isOpen ? { opacity: 0 } : { opacity: 1 }} transition={{ duration: 0.5 }}>
          <rect x="57" y="24" width="6" height="30" rx="1.5" fill="#B76E79" opacity="0.85" />
          <rect x="8" y="50" width="104" height="8" rx="1.5" fill="#B76E79" opacity="0.65" />
          <path d="M60,42 C48,32 32,31 35,40 C37,47 53,45 60,42Z" fill="#C88490" />
          <path d="M60,42 C72,32 88,31 85,40 C83,47 67,45 60,42Z" fill="#C88490" />
          <ellipse cx="60" cy="43" rx="5" ry="4" fill="#B76E79" />
          <ellipse cx="60" cy="42" rx="3" ry="2.5" fill="#C88090" />
        </motion.g>
      </motion.g>

      {/* Interior sparkle when open */}
      <AnimatePresence>
        {isOpen && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            clipPath="url(#t-clip)"
          >
            <clipPath id="t-clip"><rect x="12" y="66" width="96" height="58" /></clipPath>
            <rect x="13" y="67" width="94" height="56" fill="#F5E0E4" />
            <text x="60" y="93" textAnchor="middle" fontSize="18" opacity="0.7">✨</text>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

export default function GiftStudioTeaser() {
  const [boxOpen, setBoxOpen] = useState(false);
  const [ribbonDone, setRibbonDone] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!isInView) return;
    const t1 = setTimeout(() => setRibbonDone(true), 900);
    const t2 = setTimeout(() => setBoxOpen(true), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isInView]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden py-16 sm:py-24"
      style={{
        background: 'linear-gradient(160deg, #1A0A0C 0%, #2C1215 35%, #1E1010 65%, #150808 100%)',
      }}
      aria-label="Gift Studio — Build Your Own Hamper"
    >
      {/* Soft radial glow in background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(183,110,121,0.18) 0%, transparent 65%)' }}
        />
        <div
          className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.12) 0%, transparent 70%)' }}
        />
        {/* Floating gold dust particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-0.5 h-0.5 rounded-full"
            style={{
              left: `${5 + (i * 4.7) % 90}%`,
              top: `${10 + (i * 7.3) % 80}%`,
              background: i % 3 === 0 ? '#D4AF37' : '#B76E79',
              opacity: 0.4 + (i % 4) * 0.1,
            }}
            animate={{
              y: [0, -18, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 3 + (i % 3),
              delay: (i * 0.23) % 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

          {/* Left: copy */}
          <div className="flex-1 text-center lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7 }}
              className="font-sans text-[11px] tracking-[0.45em] uppercase text-rose-gold-300 mb-4"
            >
              ✦ Gift Studio ✦
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-tight mb-5"
              style={{ color: '#F9F0E8' }}
            >
              Every Unforgettable<br />
              Gift Starts with<br />
              <span style={{ color: '#D4AF37' }}>Your Touch</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-sans text-sm sm:text-base leading-relaxed mb-8 max-w-md mx-auto lg:mx-0"
              style={{ color: 'rgba(255,240,230,0.65)' }}
            >
              Build a completely personalised hamper — jewellery, flowers, chocolates,
              candles and more. Curated by you, wrapped in luxury.
            </motion.p>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="flex flex-wrap gap-2.5 justify-center lg:justify-start mb-10"
            >
              {['Free Gift Wrapping', 'Message Card', 'Same-day Dispatch'].map(pill => (
                <span
                  key={pill}
                  className="font-sans text-[10px] tracking-wider uppercase px-3.5 py-1.5 rounded-full border"
                  style={{ borderColor: 'rgba(212,175,55,0.3)', color: 'rgba(212,175,55,0.8)', background: 'rgba(212,175,55,0.07)' }}
                >
                  {pill}
                </span>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
            >
              <Link
                to="/gift-studio"
                className="group inline-flex items-center justify-center gap-2.5 px-8 py-4 font-sans font-semibold text-sm tracking-[0.2em] uppercase transition-all duration-300 rounded"
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #B8962E 100%)',
                  color: '#1A0A0C',
                  boxShadow: '0 8px 32px rgba(212,175,55,0.3)',
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 12px 40px rgba(212,175,55,0.5)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 8px 32px rgba(212,175,55,0.3)'}
              >
                <Sparkles size={15} />
                Build Your Hamper
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                to="/hampers"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 font-sans text-sm tracking-[0.2em] uppercase border transition-all duration-300 rounded"
                style={{ borderColor: 'rgba(249,240,232,0.2)', color: 'rgba(249,240,232,0.7)' }}
              >
                View Hampers
              </Link>
            </motion.div>
          </div>

          {/* Right: gift box with orbiting items */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 flex-shrink-0"
          >
            {/* Orbiting items */}
            {FLOATING_ITEMS.map((item, i) => (
              <motion.div
                key={item.id}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
                initial={{ opacity: 0, scale: 0 }}
                animate={isInView ? {
                  opacity: 1,
                  scale: 1,
                  x: item.x,
                  y: item.y,
                } : {}}
                transition={{
                  opacity: { duration: 0.5, delay: 0.6 + item.delay },
                  scale: { duration: 0.5, delay: 0.6 + item.delay, type: 'spring', stiffness: 250 },
                  x: { duration: 0.8, delay: 0.6 + item.delay, type: 'spring', stiffness: 150 },
                  y: { duration: 0.8, delay: 0.6 + item.delay, type: 'spring', stiffness: 150 },
                }}
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2.5 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
                  className="flex flex-col items-center gap-0.5"
                >
                  <div
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-xl sm:text-2xl shadow-lg border border-white/10 backdrop-blur-sm"
                    style={{ background: 'rgba(255,240,230,0.08)' }}
                  >
                    {item.icon}
                  </div>
                  <span className="font-sans text-[8px] sm:text-[9px] tracking-wider" style={{ color: 'rgba(212,175,55,0.6)' }}>
                    {item.label}
                  </span>
                </motion.div>
              </motion.div>
            ))}

            {/* Central gift box */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-[18%]"
            >
              <MiniGiftBox isOpen={boxOpen} />
            </motion.div>

            {/* Outer glow ring */}
            <motion.div
              className="absolute inset-0 rounded-full pointer-events-none"
              animate={{ opacity: [0.3, 0.6, 0.3], scale: [0.95, 1.05, 0.95] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(circle, rgba(183,110,121,0.15) 0%, transparent 70%)' }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
