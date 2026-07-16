import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useInView, useMotionValue, useTransform, animate } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

// ─── Hamper items with SVG emoji-style icons ───────────────────────────────
const ITEMS = [
  {
    id: 'necklace',
    label: 'Necklace',
    price: 1299,
    icon: '📿',
    desc: 'Gold-plated pendant',
    color: '#D4AF37',
  },
  {
    id: 'bracelet',
    label: 'Bracelet',
    price: 799,
    icon: '💎',
    desc: 'Rose gold charm',
    color: '#B76E79',
  },
  {
    id: 'ring',
    label: 'Ring',
    price: 599,
    icon: '💍',
    desc: 'Adjustable band',
    color: '#C9A96E',
  },
  {
    id: 'flowers',
    label: 'Flowers',
    price: 499,
    icon: '🌹',
    desc: 'Fresh bouquet',
    color: '#E8A0A0',
  },
  {
    id: 'chocolate',
    label: 'Chocolate',
    price: 249,
    icon: '🍫',
    desc: 'Premium dark box',
    color: '#7B4F35',
  },
  {
    id: 'card',
    label: 'Gift Card',
    price: 99,
    icon: '💌',
    desc: 'Handwritten note',
    color: '#D4AF37',
  },
  {
    id: 'candle',
    label: 'Candle',
    price: 349,
    icon: '🕯️',
    desc: 'Rose & oud scent',
    color: '#C8B89A',
  },
  {
    id: 'perfume',
    label: 'Perfume',
    price: 899,
    icon: '🌸',
    desc: 'Floral eau de parfum',
    color: '#C88080',
  },
];

// Positions for items arranged in a circle around the box
const ITEM_POSITIONS = [
  { top: '8%',  left: '2%' },
  { top: '8%',  right: '2%' },
  { top: '38%', left: '-2%' },
  { top: '38%', right: '-2%' },
  { bottom: '14%', left: '4%' },
  { bottom: '14%', right: '4%' },
  { top: '70%', left: '24%' },
  { top: '70%', right: '24%' },
];

// ─── Animated counter ──────────────────────────────────────────────────────
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    const from = prev.current;
    const to = value;
    prev.current = value;
    if (from === to) return;

    const start = performance.now();
    const duration = 600;
    const raf = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * ease));
      if (t < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [value]);

  return <span>{display.toLocaleString('en-IN')}</span>;
}

// ─── Floating sparkle particle ────────────────────────────────────────────
function Sparkle({ x, y, delay = 0 }) {
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0, y: 0 }}
      animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.5], y: -40 }}
      transition={{ duration: 2, delay, repeat: Infinity, repeatDelay: Math.random() * 3 + 2 }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="#D4AF37">
        <path d="M12 2L13.5 9.5H21L14.5 14L17 21.5L12 17L7 21.5L9.5 14L3 9.5H10.5Z" />
      </svg>
    </motion.div>
  );
}

// ─── The Gift Box SVG component ───────────────────────────────────────────
function GiftBox({ isOpen, ribbonAnimating }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      <svg
        viewBox="0 0 200 220"
        className="w-full h-full drop-shadow-2xl"
        style={{ filter: 'drop-shadow(0 20px 40px rgba(183,110,121,0.25))' }}
      >
        {/* ── Box body ── */}
        <defs>
          <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9EEF0" />
            <stop offset="50%" stopColor="#F0D8DC" />
            <stop offset="100%" stopColor="#E8C8CC" />
          </linearGradient>
          <linearGradient id="lidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF0F2" />
            <stop offset="100%" stopColor="#EDD4D8" />
          </linearGradient>
          <linearGradient id="sideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4B0B4" />
            <stop offset="100%" stopColor="#C8A0A4" />
          </linearGradient>
          <linearGradient id="glowGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFF8D4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#F9E4A8" stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id="innerGlow" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#FFF8D4" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#F9E4A8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
          <filter id="softShadow">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#B76E79" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* Box base shadow */}
        <ellipse cx="100" cy="215" rx="70" ry="8" fill="rgba(0,0,0,0.08)" />

        {/* Box body */}
        <rect x="25" y="110" width="150" height="100" rx="4" fill="url(#boxGrad)" filter="url(#softShadow)" />
        {/* Box side panel depth */}
        <rect x="25" y="110" width="12" height="100" rx="2" fill="url(#sideGrad)" opacity="0.6" />
        {/* Box front stripe (ribbon on body) */}
        <rect x="91" y="110" width="18" height="100" fill="#D4AF37" opacity="0.25" />
        {/* Velvet texture lines */}
        {[130, 150, 170, 190].map(y => (
          <line key={y} x1="37" y1={y} x2="163" y2={y} stroke="#D4A0A8" strokeWidth="0.4" strokeOpacity="0.4" />
        ))}
        {/* Gold accent bottom */}
        <rect x="25" y="204" width="150" height="6" rx="2" fill="#D4AF37" opacity="0.3" />

        {/* Inner box glow when open */}
        <AnimatePresence>
          {isOpen && (
            <motion.rect
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              x="25" y="110" width="150" height="100"
              fill="url(#innerGlow)"
            />
          )}
        </AnimatePresence>

        {/* ── Lid (animates up when open) ── */}
        <motion.g
          animate={isOpen ? { y: -55, rotate: -12 } : { y: 0, rotate: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ transformOrigin: '100px 110px' }}
        >
          {/* Lid body */}
          <rect x="20" y="90" width="160" height="28" rx="4" fill="url(#lidGrad)" filter="url(#softShadow)" />
          {/* Lid side depth */}
          <rect x="20" y="90" width="12" height="28" rx="2" fill="url(#sideGrad)" opacity="0.5" />
          {/* Lid top face */}
          <rect x="20" y="88" width="160" height="8" rx="3" fill="#F5E0E4" />
          {/* Lid ribbon stripe */}
          <rect x="91" y="88" width="18" height="30" fill="#D4AF37" opacity="0.3" />
          {/* Gold trim */}
          <rect x="20" y="88" width="160" height="3" rx="1" fill="#D4AF37" opacity="0.5" />
          <rect x="20" y="114" width="160" height="3" rx="1" fill="#D4AF37" opacity="0.4" />

          {/* ZIVARA logo on lid */}
          <text
            x="100" y="107"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="9"
            letterSpacing="3"
            fill="#B76E79"
            opacity="0.7"
          >
            ZIVARA
          </text>

          {/* ── Ribbon ── */}
          <motion.g
            animate={ribbonAnimating || isOpen ? { opacity: 0, scale: 0.8 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: isOpen ? 0 : 0 }}
          >
            {/* Vertical ribbon */}
            <rect x="94" y="50" width="12" height="45" rx="2" fill="#B76E79" opacity="0.85" />
            {/* Horizontal ribbon */}
            <rect x="20" y="88" width="160" height="12" rx="2" fill="#B76E79" opacity="0.7" />
            {/* Left bow loop */}
            <path d="M100,76 C80,60 55,58 60,72 C65,82 88,80 100,76Z" fill="#C88490" />
            <path d="M100,76 C80,60 55,58 60,72 C65,82 88,80 100,76Z" fill="rgba(255,255,255,0.15)" />
            {/* Right bow loop */}
            <path d="M100,76 C120,60 145,58 140,72 C135,82 112,80 100,76Z" fill="#C88490" />
            <path d="M100,76 C120,60 145,58 140,72 C135,82 112,80 100,76Z" fill="rgba(255,255,255,0.15)" />
            {/* Center knot */}
            <ellipse cx="100" cy="77" rx="8" ry="6" fill="#B76E79" />
            <ellipse cx="100" cy="76" rx="5" ry="3.5" fill="#C88090" />
            {/* Ribbon tails */}
            <path d="M94,88 C90,96 85,100 88,108" stroke="#B76E79" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M106,88 C110,96 115,100 112,108" stroke="#B76E79" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
          </motion.g>
        </motion.g>

        {/* ── Box interior items (shown when open) ── */}
        <AnimatePresence>
          {isOpen && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              clipPath="url(#boxClip)"
            >
              <clipPath id="boxClip">
                <rect x="25" y="110" width="150" height="100" />
              </clipPath>
              {/* Velvet interior background */}
              <rect x="26" y="111" width="148" height="98" fill="#F5E0E4" />
              {/* Velvet sheen */}
              <rect x="26" y="111" width="148" height="20" fill="rgba(255,255,255,0.3)" />
              {/* Placeholder items in box */}
              <text x="100" y="155" textAnchor="middle" fontSize="28" opacity="0.6">✨</text>
              <text x="100" y="175" textAnchor="middle" fontFamily="Georgia" fontSize="7" fill="#B76E79" opacity="0.6" letterSpacing="1">Your masterpiece</text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
}

// ─── Individual draggable/clickable hamper item ───────────────────────────
function HamperItem({ item, position, isInBox, onAdd }) {
  const [hovered, setHovered] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleAdd = () => {
    if (isInBox || adding) return;
    setAdding(true);
    setTimeout(() => {
      onAdd(item);
      setAdding(false);
    }, 600);
  };

  return (
    <motion.div
      className="absolute"
      style={position}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={
        adding
          ? { opacity: 0, scale: 0.3, x: 0, y: 40 }
          : isInBox
          ? { opacity: 0, scale: 0 }
          : { opacity: 1, scale: 1, x: 0, y: 0 }
      }
      transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
    >
      <motion.button
        onClick={handleAdd}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        animate={
          hovered && !isInBox
            ? { scale: 1.12, y: -4 }
            : { scale: 1, y: 0 }
        }
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className="relative flex flex-col items-center gap-1 cursor-pointer group focus:outline-none"
        disabled={isInBox || adding}
        aria-label={`Add ${item.label} to hamper`}
      >
        {/* Glow ring on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                boxShadow: `0 0 20px 6px ${item.color}44`,
                borderRadius: '50%',
                width: '48px',
                height: '48px',
                top: '0',
                left: '50%',
                transform: 'translateX(-50%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Icon circle */}
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-md border border-white/60 backdrop-blur-sm"
          style={{ background: `linear-gradient(135deg, ${item.color}22, ${item.color}44)` }}
        >
          {item.icon}
        </div>

        {/* Label + price */}
        <div className="text-center">
          <p className="font-sans text-[10px] font-semibold text-luxury-charcoal leading-none">{item.label}</p>
          <p className="font-sans text-[9px] text-rose-gold-500">₹{item.price}</p>
        </div>

        {/* "Tap to add" tooltip on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-luxury-black text-white text-[8px] font-sans px-2 py-0.5 rounded pointer-events-none"
            >
              + Add
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}

// ─── Price summary card ───────────────────────────────────────────────────
function PriceSummary({ items }) {
  const total = items.reduce((s, i) => s + i.price, 0);

  return (
    <motion.div
      className="bg-white/80 backdrop-blur-md border border-rose-gold-100 rounded-2xl p-4 shadow-luxury"
      layout
    >
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-rose-gold-50">
        <span className="text-base">🎁</span>
        <p className="font-serif text-sm text-luxury-black">Your Hamper</p>
        <span className="ml-auto text-[10px] font-sans text-luxury-gray">{items.length} item{items.length !== 1 ? 's' : ''}</span>
      </div>

      <AnimatePresence>
        {items.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center font-sans text-xs text-luxury-gray/60 italic py-3"
          >
            Your masterpiece starts here...
          </motion.p>
        )}
      </AnimatePresence>

      <div className="space-y-1.5 min-h-[40px]">
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, x: -20, height: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="flex items-center justify-between"
            >
              <span className="font-sans text-[11px] text-luxury-gray flex items-center gap-1.5">
                <span>{item.icon}</span> {item.label}
              </span>
              <span className="font-sans text-[11px] text-luxury-black font-medium">₹{item.price.toLocaleString('en-IN')}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {items.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-rose-gold-100 mt-3 pt-2.5 flex items-center justify-between"
        >
          <span className="font-serif text-sm text-luxury-black">Total</span>
          <span className="font-serif text-base text-rose-gold-600 font-medium">
            ₹<AnimatedNumber value={total} />
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}

// ─── Main GiftStudio section ──────────────────────────────────────────────
export default function GiftStudio() {
  const [boxOpen, setBoxOpen] = useState(false);
  const [ribbonAnimating, setRibbonAnimating] = useState(false);
  const [inBoxItems, setInBoxItems] = useState([]);
  const [sparkles] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: `${Math.random() * 80 + 10}%`,
      y: `${Math.random() * 60 + 20}%`,
      delay: Math.random() * 4,
    }))
  );

  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  // Mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const boxRotateX = useTransform(mouseY, [-300, 300], [3, -3]);
  const boxRotateY = useTransform(mouseX, [-300, 300], [-3, 3]);

  const handleMouseMove = useCallback((e) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  }, [mouseX, mouseY]);

  // Open box when in view after a short delay
  useEffect(() => {
    if (!isInView) return;
    const t1 = setTimeout(() => setRibbonAnimating(true), 1200);
    const t2 = setTimeout(() => setBoxOpen(true), 1800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isInView]);

  const addItem = useCallback((item) => {
    setInBoxItems(prev => prev.some(i => i.id === item.id) ? prev : [...prev, item]);
  }, []);

  const resetBox = () => {
    setInBoxItems([]);
  };

  const showCTA = inBoxItems.length >= 3;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden py-16 sm:py-24"
      style={{
        background: 'linear-gradient(160deg, #FFF8F9 0%, #FAF0F2 30%, #F9F5F0 60%, #FAF8F4 100%)',
      }}
      aria-label="Gift Studio — Build Your Hamper"
    >
      {/* ── Decorative background elements ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft radial glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #F4C2C244 0%, transparent 70%)' }}
        />
        {/* Marble texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          }}
        />
        {/* Floating sparkles */}
        {!prefersReducedMotion && sparkles.map(s => (
          <Sparkle key={s.id} x={s.x} y={s.y} delay={s.delay} />
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10">

        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center mb-10 sm:mb-14"
        >
          <p className="section-subtitle mb-3">✦ Gift Studio ✦</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-luxury-black leading-tight mb-4 tracking-wide">
            Every Beautiful Gift<br className="hidden sm:block" /> Begins With A Box
          </h2>
          <p className="font-sans text-luxury-gray text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Craft unforgettable moments with jewellery, flowers, chocolates and thoughtful surprises.
            <br className="hidden sm:block" />Tap each item to build your perfect hamper.
          </p>
        </motion.div>

        {/* ── Main interactive area ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12"
        >

          {/* ── Gift box + items stage ── */}
          <div className="flex-1 w-full max-w-lg mx-auto lg:mx-0">
            {/* Progress bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-sans text-xs text-luxury-gray uppercase tracking-widest">Build Your Hamper</span>
                <span className="font-sans text-xs text-rose-gold-500">{inBoxItems.length} / {ITEMS.length} items</span>
              </div>
              <div className="h-1 bg-rose-gold-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #B76E79, #D4AF37)' }}
                  animate={{ width: `${(inBoxItems.length / ITEMS.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* Box stage */}
            <div className="relative" style={{ paddingBottom: '90%' }}>
              <div className="absolute inset-0">

                {/* Hamper items arranged around the box */}
                {ITEMS.map((item, i) => (
                  <HamperItem
                    key={item.id}
                    item={item}
                    position={ITEM_POSITIONS[i] || { top: '50%', left: '50%' }}
                    isInBox={inBoxItems.some(b => b.id === item.id)}
                    onAdd={addItem}
                  />
                ))}

                {/* Central gift box */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42%] h-[42%]">
                  <motion.div
                    style={{
                      rotateX: prefersReducedMotion ? 0 : boxRotateX,
                      rotateY: prefersReducedMotion ? 0 : boxRotateY,
                      perspective: 800,
                    }}
                    animate={prefersReducedMotion ? {} : { y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-full h-full"
                  >
                    <GiftBox isOpen={boxOpen} ribbonAnimating={ribbonAnimating} />
                  </motion.div>

                  {/* Golden glow under box when open */}
                  <AnimatePresence>
                    {boxOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-4 rounded-full pointer-events-none"
                        style={{ background: 'radial-gradient(ellipse, #D4AF3750 0%, transparent 70%)' }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Rising particles when box opens */}
                  <AnimatePresence>
                    {boxOpen && !prefersReducedMotion && (
                      <>
                        {[...Array(8)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="absolute bottom-8 pointer-events-none"
                            style={{ left: `${20 + i * 10}%` }}
                            initial={{ opacity: 1, y: 0, scale: 1 }}
                            animate={{ opacity: 0, y: -60, scale: 0.5 }}
                            transition={{ duration: 1.5, delay: 0.8 + i * 0.1 }}
                          >
                            <span style={{ fontSize: '10px' }}>✨</span>
                          </motion.div>
                        ))}
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* "All items added" state */}
                <AnimatePresence>
                  {inBoxItems.length === ITEMS.length && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center"
                    >
                      <p className="font-serif text-sm text-rose-gold-600 whitespace-nowrap">Perfect! Your hamper is ready ✨</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Reset + hint */}
            <div className="flex items-center justify-between mt-3">
              <p className="font-sans text-[11px] text-luxury-gray/60 italic">
                {inBoxItems.length === 0 ? 'Tap any item to add it to your hamper' : `${ITEMS.length - inBoxItems.length} item${ITEMS.length - inBoxItems.length !== 1 ? 's' : ''} remaining`}
              </p>
              {inBoxItems.length > 0 && (
                <button
                  onClick={resetBox}
                  className="font-sans text-[10px] text-luxury-gray/50 hover:text-luxury-gray transition-colors uppercase tracking-wider"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* ── Right panel: price summary + CTA ── */}
          <div className="w-full lg:w-72 xl:w-80 flex flex-col gap-4">

            {/* Price card */}
            <PriceSummary items={inBoxItems} />

            {/* Static CTA always visible */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.6 }}
            >
              <Link
                to="/hampers"
                className="block w-full btn-primary text-center py-4 text-xs tracking-[0.25em]"
              >
                Explore Gift Studio
              </Link>
            </motion.div>

            {/* Dynamic CTA after 3 items */}
            <AnimatePresence>
              {showCTA && (
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                >
                  <Link
                    to="/hampers"
                    className="flex items-center justify-center gap-2 w-full border border-gold text-gold-dark px-6 py-4 font-sans font-medium tracking-[0.2em] text-xs uppercase transition-all duration-300 hover:bg-gold/5 hover:shadow-luxury"
                    style={{ borderColor: '#D4AF37', color: '#B8962E' }}
                  >
                    <Sparkles size={14} />
                    Continue Building
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Feature bullets */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ delay: 0.8 }}
              className="space-y-2 pt-2"
            >
              {[
                '✦ Free gift wrapping on all hampers',
                '✦ Personalised message card included',
                '✦ Same-day dispatch available',
              ].map(text => (
                <p key={text} className="font-sans text-[11px] text-luxury-gray/70 tracking-wide">{text}</p>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
