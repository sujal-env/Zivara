import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';

const DRAWER_BLOCKED_PATHS = ['/checkout', '/cart'];

export default function CartDrawer() {
  const { items, itemCount, subtotal, isDrawerOpen, closeDrawer, updateItem, removeItem } = useCartStore();
  const location = useLocation();
  const navigate = useNavigate();

  // Force close on any route change
  useEffect(() => {
    useCartStore.getState().closeDrawer();
  }, [location.pathname]);

  // Always restore scroll on unmount
  useEffect(() => {
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleClose = () => closeDrawer();

  const handleNavigate = (path) => {
    closeDrawer();
    navigate(path);
  };

  // Never show drawer on checkout or cart pages
  const path = location.pathname.replace(/\/$/, '');
  const blocked = DRAWER_BLOCKED_PATHS.includes(path);
  const show = isDrawerOpen && !blocked;

  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />
          <motion.div
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: 'easeIn' }}
            className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-white z-[60] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-pink-100">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-rose-gold-500" />
                <span className="font-serif text-xl text-luxury-black">Your Bag</span>
                <span className="text-xs font-sans text-luxury-gray">({itemCount} items)</span>
              </div>
              <button onClick={handleClose} className="p-1 hover:text-rose-gold-500 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-16">
                  <ShoppingBag size={48} className="text-pink-200 mb-4" />
                  <p className="font-serif text-xl text-luxury-black mb-2">Your bag is empty</p>
                  <p className="text-sm text-luxury-gray font-sans mb-6">Explore our beautiful collections</p>
                  <Link to="/collections" onClick={handleClose} className="btn-primary py-2.5 px-6">
                    Shop Now
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-4"
                    >
                      <Link to={`/product/${item.slug}`} onClick={handleClose}>
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200'}
                          alt={item.name}
                          className="w-20 h-20 object-cover bg-cream flex-shrink-0"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link to={`/product/${item.slug}`} onClick={handleClose} className="font-serif text-sm text-luxury-black line-clamp-2 hover:text-rose-gold-500">
                          {item.name}
                        </Link>
                        {item.size && <p className="text-xs text-luxury-gray font-sans mt-0.5">Size: {item.size}</p>}
                        <p className="text-rose-gold-600 font-sans font-medium text-sm mt-1">
                          ₹{(parseFloat(item.price) + parseFloat(item.price_adjustment || 0)).toLocaleString('en-IN')}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 border border-gray-200">
                            <button onClick={() => item.quantity > 1 ? updateItem(item.id, item.quantity - 1) : removeItem(item.id)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-pink-50">
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-sans w-6 text-center">{item.quantity}</span>
                            <button onClick={() => updateItem(item.id, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-pink-50">
                              <Plus size={12} />
                            </button>
                          </div>
                          <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-400 transition-colors p-1">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-pink-100 px-6 py-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-sans text-sm text-luxury-gray uppercase tracking-wider">Subtotal</span>
                  <span className="font-serif text-xl text-luxury-black">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-xs text-luxury-gray font-sans">Shipping & taxes calculated at checkout</p>
                <button onClick={() => handleNavigate('/checkout')} className="btn-primary w-full block text-center py-3.5">
                  Proceed to Checkout
                </button>
                <button onClick={() => handleNavigate('/cart')} className="btn-outline w-full block text-center py-3">
                  View Full Cart
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
