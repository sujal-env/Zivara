import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';
import SearchModal from '../search/SearchModal';

const categoryLinks = [
  { label: 'New Arrivals', path: '/collections?is_new_arrival=true' },
  { label: 'Earrings', path: '/collections/earrings' },
  { label: 'Necklaces', path: '/collections/necklaces' },
  { label: 'Rings', path: '/collections/rings' },
  { label: 'Bracelets', path: '/collections/bracelets' },
  { label: 'Bangles', path: '/collections/bangles' },
  { label: 'Mangalsutra', path: '/collections/mangalsutra' },
  { label: 'Bridal', path: '/collections?occasion=Bridal' },
  { label: 'Sale', path: '/collections?has_sale=true' },
];
const navLinks = [
  { label: 'New Arrivals', path: '/collections?is_new_arrival=true' },
  {
    label: 'Collections',
    path: '/collections',
    children: [
      { label: 'Necklaces', path: '/collections/necklaces' },
      { label: 'Rings', path: '/collections/rings' },
      { label: 'Earrings', path: '/collections/earrings' },
      { label: 'Bracelets', path: '/collections/bracelets' },
      { label: 'Bangles', path: '/collections/bangles' },
      { label: 'Mangalsutra', path: '/collections/mangalsutra' },
    ],
  },
  { label: 'Bridal', path: '/collections?occasion=Bridal' },
  { label: 'Sale', path: '/collections?has_sale=true' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const { itemCount, openDrawer } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm'}`}>
        {/* Announcement bar */}
        <div className="bg-luxury-black text-white text-center text-xs tracking-[0.25em] uppercase py-2 font-sans">
          Free shipping on orders above ₹999 &nbsp;·&nbsp; Hallmark certified jewellery &nbsp;·&nbsp; 30-Day returns
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Mobile menu */}
            <button className="lg:hidden p-2 -ml-2" onClick={() => setIsMobileOpen(!isMobileOpen)}>
              {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Logo */}
            <Link to="/" className="flex flex-col items-center lg:items-start">
              <span className="font-serif text-3xl tracking-[0.35em] text-luxury-black leading-none">ZIVARA</span>
              <span className="text-[9px] tracking-[0.55em] uppercase text-rose-gold-500 font-sans">Premium Jewellery</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-10 mx-auto">
              {navLinks.map((link) => (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setActiveDropdown(link.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    to={link.path}
                    className="flex items-center gap-1 text-sm tracking-[0.12em] uppercase font-sans font-medium text-luxury-black hover:text-rose-gold-500 transition-colors"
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
                          transition={{ duration: 0.18 }}
                          className="absolute top-full left-0 mt-3 w-52 bg-white shadow-xl border border-pink-100 py-2 z-50"
                        >
                          {link.children.map((child) => (
                            <Link
                              key={child.label}
                              to={child.path}
                              className="block px-5 py-2.5 text-sm font-sans text-luxury-black hover:bg-pink-50 hover:text-rose-gold-500 transition-colors"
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

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSearchOpen(true)} className="p-1.5 hover:text-rose-gold-500 transition-colors">
                <Search size={21} />
              </button>
              <Link to="/wishlist" className="relative p-1.5 hover:text-rose-gold-500 transition-colors">
                <Heart size={21} />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-gold-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-sans font-bold">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
              <button onClick={openDrawer} className="relative p-1.5 hover:text-rose-gold-500 transition-colors">
                <ShoppingBag size={21} />
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-rose-gold-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-sans font-bold"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </button>
              {isAuthenticated() ? (
                <Link to="/account" className="p-1.5 hover:text-rose-gold-500 transition-colors">
                  <User size={21} />
                </Link>
              ) : (
                <Link to="/login" className="hidden sm:block text-xs font-sans font-medium uppercase tracking-widest border border-luxury-black px-4 py-2 hover:bg-luxury-black hover:text-white transition-colors">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden bg-white border-t border-pink-100 overflow-hidden shadow-lg"
            >
              <div className="px-6 py-4 space-y-1">
                {navLinks.map((link) => (
                  <div key={link.label}>
                    <Link
                      to={link.path}
                      onClick={() => setIsMobileOpen(false)}
                      className="block py-3 text-sm tracking-[0.15em] uppercase font-sans border-b border-gray-100 text-luxury-black"
                    >
                      {link.label}
                    </Link>
                    {link.children && link.children.map(child => (
                      <Link
                        key={child.label}
                        to={child.path}
                        onClick={() => setIsMobileOpen(false)}
                        className="block py-2 pl-4 text-xs tracking-widest uppercase font-sans text-luxury-gray hover:text-rose-gold-500"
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
        {/* Category strip */}
        <div className="hidden lg:block border-t border-gray-100">
          <div className="flex items-center justify-center gap-8 py-2">
            {categoryLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className={`text-xs font-sans tracking-[0.15em] uppercase whitespace-nowrap transition-colors py-1 ${
                  link.label === 'Sale'
                    ? 'text-red-500 font-semibold hover:text-red-600'
                    : 'text-luxury-gray hover:text-rose-gold-500'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <div className="h-[130px]" />
    </>
  );
}
