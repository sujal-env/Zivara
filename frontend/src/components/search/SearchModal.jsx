import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, Loader } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function SearchModal({ isOpen, onClose }) {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
    else setQ('');
  }, [isOpen]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const { data, isFetching } = useQuery({
    queryKey: ['search', q],
    queryFn: () => api.get('/products/search', { params: { q, limit: 8 } }).then(r => r.data),
    enabled: q.trim().length >= 2,
    staleTime: 30000,
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && q.trim().length >= 2) {
      onClose();
      navigate(`/collections?search=${encodeURIComponent(q.trim())}`);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none' }}
            onClick={onClose} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-0 left-0 right-0 z-50 bg-white shadow-2xl"
          >
            <div className="max-w-3xl mx-auto px-4">
              <div className="flex items-center border-b border-pink-100 py-4 gap-4">
                <Search size={20} className="text-rose-gold-500 flex-shrink-0" />
                <input
                  ref={inputRef}
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search for jewellery, metals, collections..."
                  className="flex-1 font-sans text-base focus:outline-none text-luxury-black placeholder-gray-400"
                />
                {isFetching && <Loader size={16} className="animate-spin text-rose-gold-500" />}
                <button onClick={onClose}><X size={20} /></button>
              </div>

              <div className="py-4 max-h-[60vh] overflow-y-auto">
                {q.length < 2 && (
                  <p className="text-xs font-sans text-luxury-gray py-6 text-center tracking-widest uppercase">
                    Type at least 2 characters to search
                  </p>
                )}
                {data?.data?.length === 0 && q.length >= 2 && (
                  <p className="text-sm font-sans text-luxury-gray py-6 text-center">No results found for "{q}"</p>
                )}
                {data?.data?.map(product => (
                  <Link key={product.id} to={`/product/${product.slug}`} onClick={onClose}
                    className="flex items-center gap-4 px-2 py-3 hover:bg-pink-50 transition-colors">
                    <img src={product.primary_image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=100'}
                      alt={product.name} className="w-14 h-14 object-cover bg-cream flex-shrink-0" />
                    <div>
                      <p className="font-serif text-sm text-luxury-black">{product.name}</p>
                      <p className="text-xs text-rose-gold-500 font-sans mt-0.5">₹{parseFloat(product.price).toLocaleString('en-IN')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
