import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Instagram, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

const INSTAGRAM_URL = 'https://www.instagram.com/zivara_jewells/';
const WHATSAPP_URL = 'https://wa.me/917258999512';

export default function Footer() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleHomeClick = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter/subscribe', { email });
      if (data.alreadySubscribed) {
        toast('You\'re already subscribed!', { icon: '💌' });
      } else {
        toast.success('Subscribed! Check your inbox for a welcome email.');
        setEmail('');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-white border-t border-gray-200">
      {/* Newsletter */}
      <div className="bg-rose-gold-500 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-serif text-2xl text-white mb-1">Stay in Touch</p>
          <p className="text-rose-gold-100 font-sans text-sm mb-5">Subscribe for exclusive offers, new arrivals & jewellery care tips</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 px-4 py-2.5 bg-white/20 border border-white/40 text-white placeholder-white/70 font-sans text-sm focus:outline-none focus:border-white rounded"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-luxury-black text-white px-7 py-2.5 font-sans text-xs tracking-widest uppercase hover:bg-luxury-charcoal transition-colors rounded flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-3 gap-10">

        {/* Useful Links */}
        <div>
          <h4 className="font-sans font-semibold text-luxury-black mb-5 text-sm">Useful Links</h4>
          <ul className="space-y-3">
            <li>
              <a href="/" onClick={handleHomeClick} className="text-luxury-gray text-sm font-sans hover:text-rose-gold-500 transition-colors">Home</a>
            </li>
            {[
              ['All Products', '/collections'],
              ['Earrings', '/collections/earrings'],
              ['Necklaces', '/collections/necklaces'],
              ['Bracelets', '/collections/bracelets'],
              ['Contact Us', '/contact'],
            ].map(([label, path]) => (
              <li key={label}>
                <Link to={path} className="text-luxury-gray text-sm font-sans hover:text-rose-gold-500 transition-colors">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Policy Pages */}
        <div>
          <h4 className="font-sans font-semibold text-luxury-black mb-5 text-sm">Policy Pages</h4>
          <ul className="space-y-3">
            {[
              ['Privacy Policy', '/privacy'],
              ['Refund Policy', '/returns'],
              ['Shipping Policy', '/shipping'],
              ['Terms of Service', '/terms'],
              ['Contact Us', '/contact'],
            ].map(([label, path]) => (
              <li key={label}>
                <Link to={path} className="text-luxury-gray text-sm font-sans hover:text-rose-gold-500 transition-colors">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* About */}
        <div>
          <h4 className="font-sans font-semibold text-luxury-black mb-5 text-sm">About Zivara</h4>
          <p className="text-luxury-gray text-sm font-sans leading-relaxed mb-3">
            At <strong className="text-luxury-black">Zivara Jewellery</strong>, our mission is to add{' '}
            <strong className="text-luxury-black">elegance, confidence, and timeless beauty</strong> to everyday style through
            thoughtfully crafted jewellery pieces. We believe jewellery is more than just an accessory.
          </p>
          <p className="text-luxury-gray text-sm font-sans leading-relaxed">
            Our goal is to create designs that are{' '}
            <strong className="text-luxury-black">stylish, comfortable, and made for every occasion</strong>,
            helping every customer feel confident and unique effortlessly. ✦
          </p>

          <div className="flex gap-3 mt-6">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
              className="w-12 h-12 border border-gray-200 flex items-center justify-center text-luxury-gray hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors rounded">
              <Instagram size={22} />
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
              className="w-12 h-12 border border-gray-200 flex items-center justify-center text-luxury-gray hover:border-green-400 hover:text-green-500 transition-colors rounded">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-100 py-5">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-luxury-gray font-sans">
          <p>© {new Date().getFullYear()} Zivara Jewellery. All rights reserved.</p>
          <div className="flex gap-5">
            <Link to="/privacy" className="hover:text-rose-gold-500 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-rose-gold-500 transition-colors">Terms of Service</Link>
            <Link to="/shipping" className="hover:text-rose-gold-500 transition-colors">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
