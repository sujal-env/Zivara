import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';
import SearchModal from '../search/SearchModal';

const announcements = [
  '💎 Zivara Jewels — Crafted for Compliments',
  '✨ Stylish Anti-Tarnish Jewellery & Gift Hampers',
  '🚚 Free Shipping Across India on Orders Above ₹1299',
  '🎁 Flat 10% Off on Your First Order',
];

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'New Arrivals', path: '/collections?is_new_arrival=true' },
  {
    label: 'Collections',
    path: '/collections',
    children: [
      { label: 'Earrings',               path: '/collections/earrings' },
      { label: 'Jhumka',                 path: '/collections/jhumka' },
      { label: 'Necklace',               path: '/collections/necklaces' },
      { label: 'Anti Tarnish Jewellery', path: '/collections/anti-tarnish' },
      { label: 'Pendant',                path: '/collections/pendants' },
      { label: 'Ear Studs',              path: '/collections/ear-studs' },
      { label: 'Rings',                  path: '/collections/rings' },
      { label: 'Anklets',                path: '/collections/anklets' },
      { label: 'Bracelets',              path: '/collections/bracelets' },
    ],
  },
  {
    label: 'Hampers',
    path: '/hampers',
    children: [
      { label: 'All Hampers',        path: '/hampers#products' },
      { label: 'Birthday Hamper',    path: '/hampers/birthday' },
      { label: 'Anniversary Hamper', path: '/hampers/anniversary' },
      { label: 'Festive Hamper',     path: '/hampers/festive' },
      { label: 'For Her',            path: '/hampers/for-her' },
      { label: 'For Him',            path: '/hampers/for-him' },
    ],
  },
  { label: 'Sale', path: '/collections?has_sale=true' },
  { label: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const { itemCount, openDrawer } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'shadow-md' : ''} bg-white`}>

        {/* Announcement marquee */}
        <div className="bg-[#FDE8EE] border-b border-rose-gold-200 overflow-hidden py-2">
          <div
            className="flex w-max"
            style={{ animation: 'marquee 35s linear infinite' }}
          >
            {[...announcements, ...announcements].map((ann, i) => (
              <span key={i} className="text-[13px] tracking-[0.2em] font-sans text-rose-gold-700 mx-14 whitespace-nowrap">
                {ann}
              </span>
            ))}
          </div>
        </div>

        {/* Main nav row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Mobile menu btn */}
            <button className="lg:hidden p-2 -ml-2" onClick={() => setIsMobileOpen(!isMobileOpen)}>
              {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Logo */}
            <Link to="/" className="flex flex-col items-center lg:items-start shrink-0">
              <span className="font-serif text-2xl sm:text-3xl tracking-[0.35em] text-luxury-black leading-none">ZIVARA</span>
              <span className="text-[8px] tracking-[0.6em] uppercase text-rose-gold-500 font-sans">Premium Jewellery</span>
            </Link>

            {/* Desktop nav — centered */}
            <nav className="hidden lg:flex items-center gap-8 mx-auto">
              {navLinks.map((link) => (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setActiveDropdown(link.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    to={link.path}
                    className={`flex items-center gap-1 text-sm font-sans font-medium transition-colors whitespace-nowrap ${
                      location.pathname === link.path
                        ? 'text-red-500'
                        : 'text-luxury-black hover:text-red-500'
                    }`}
                  >
                    {link.label}
                    {link.children && <ChevronDown size={13} />}
                  </Link>

                  {link.children && (
                    <AnimatePresence>
                      {activeDropdown === link.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 mt-3 w-52 bg-white shadow-xl border-t-2 border-rose-gold-400 py-2 z-50"
                        >
                          {link.children.map((child) => (
                            <Link
                              key={child.label}
                              to={child.path}
                              className="block px-5 py-2.5 text-sm font-sans text-luxury-black hover:bg-rose-gold-50 hover:text-rose-gold-500 transition-colors"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              ))}
            </nav>

            {/* Action icons */}
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 shrink-0">
              <button onClick={() => setIsSearchOpen(true)} className="p-1.5 text-luxury-black hover:text-rose-gold-500 transition-colors">
                <Search size={20} />
              </button>
              <Link to="/wishlist" className="relative p-1.5 text-luxury-black hover:text-rose-gold-500 transition-colors hidden sm:block">
                <Heart size={20} />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-gold-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
              {isAuthenticated() ? (
                <Link to="/account" className="p-1.5 text-luxury-black hover:text-rose-gold-500 transition-colors hidden sm:block">
                  <User size={20} />
                </Link>
              ) : (
                <Link to="/login" className="hidden sm:block p-1.5 text-luxury-black hover:text-rose-gold-500 transition-colors">
                  <User size={20} />
                </Link>
              )}
              <button onClick={openDrawer} className="relative p-1.5 text-luxury-black hover:text-rose-gold-500 transition-colors">
                <ShoppingBag size={20} />
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-rose-gold-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom border accent */}
        <div className="h-px bg-gradient-to-r from-transparent via-rose-gold-300 to-transparent" />

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden bg-white border-t border-gray-100 overflow-hidden shadow-lg"
            >
              <div className="px-6 py-4 space-y-1">
                {navLinks.map((link) => (
                  <div key={link.label}>
                    <Link
                      to={link.path}
                      onClick={() => setIsMobileOpen(false)}
                      className={`block py-3 text-sm font-sans border-b border-gray-100 ${link.label === 'Sale' ? 'text-red-500 font-semibold' : 'text-luxury-black'}`}
                    >
                      {link.label}
                    </Link>
                    {link.children && link.children.map(child => (
                      <Link
                        key={child.label}
                        to={child.path}
                        onClick={() => setIsMobileOpen(false)}
                        className="block py-2 pl-4 text-xs font-sans text-luxury-gray hover:text-rose-gold-500"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ))}
                {!isAuthenticated() && (
                  <div className="flex gap-3 pt-4">
                    <Link to="/login" onClick={() => setIsMobileOpen(false)} className="flex-1 btn-outline py-2.5 text-center text-xs">Login</Link>
                    <Link to="/register" onClick={() => setIsMobileOpen(false)} className="flex-1 btn-primary py-2.5 text-center text-xs">Register</Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <div className="h-[104px]" />
    </>
  );
}
