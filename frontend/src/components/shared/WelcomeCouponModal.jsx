import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Copy, Check, Gift } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const COUPON_CODE = 'WELCOME10';

export default function WelcomeCouponModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(COUPON_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShop = () => {
    onClose();
    navigate('/collections');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
          >
            <div className="pointer-events-auto bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">

              {/* Top rose-gold band */}
              <div className="bg-gradient-to-r from-rose-gold-400 to-[#C9A96E] px-6 pt-8 pb-6 text-center relative">
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Gift size={28} className="text-white" />
                </div>
                <h2 className="font-serif text-2xl text-white tracking-wide leading-tight">
                  Welcome to Zivara!
                </h2>
                <p className="font-sans text-white/80 text-sm mt-1 tracking-wide">
                  Here's a little gift from us
                </p>
              </div>

              {/* Body */}
              <div className="px-6 py-6 text-center">
                <p className="font-sans text-luxury-gray text-sm mb-4 leading-relaxed">
                  Use this code at checkout to enjoy <span className="font-semibold text-luxury-black">10% off</span> your first order.
                </p>

                {/* Coupon code block */}
                <div className="flex items-center gap-2 bg-cream border-2 border-dashed border-rose-gold-300 rounded-xl px-4 py-3 mb-5">
                  <span className="flex-1 font-serif text-xl tracking-[0.25em] text-luxury-black text-center">
                    {COUPON_CODE}
                  </span>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs font-sans uppercase tracking-widest text-rose-gold-500 hover:text-rose-gold-600 transition-colors flex-shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="text-green-500" />
                        <span className="text-green-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={handleShop}
                  className="w-full bg-luxury-black text-white font-sans text-xs uppercase tracking-[0.2em] py-3.5 rounded-xl hover:bg-luxury-charcoal transition-colors"
                >
                  Start Shopping
                </button>

                <p className="font-sans text-luxury-gray/60 text-xs mt-3">
                  Valid once per account · No minimum order
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
