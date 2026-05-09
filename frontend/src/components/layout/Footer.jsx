import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200">
      {/* Newsletter */}
      <div className="bg-rose-gold-500 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-serif text-2xl text-white mb-1">Stay in Touch</p>
          <p className="text-rose-gold-100 font-sans text-sm mb-5">Subscribe for exclusive offers, new arrivals & jewellery care tips</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 px-4 py-2.5 bg-white/20 border border-white/40 text-white placeholder-white/70 font-sans text-sm focus:outline-none focus:border-white rounded"
            />
            <button className="bg-luxury-black text-white px-7 py-2.5 font-sans text-xs tracking-widest uppercase hover:bg-luxury-charcoal transition-colors rounded">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-3 gap-10">

        {/* Useful Links */}
        <div>
          <h4 className="font-sans font-semibold text-luxury-black mb-5 text-sm">Useful Links</h4>
          <ul className="space-y-3">
            {[
              ['Home', '/'],
              ['All Products', '/collections'],
              ['Earrings', '/collections/earrings'],
              ['Necklaces', '/collections/necklaces'],
              ['Bracelets', '/collections/bracelets'],
              ['Bridal', '/collections?occasion=Bridal'],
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
            {[Instagram, Facebook, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 border border-gray-200 flex items-center justify-center text-luxury-gray hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors rounded">
                <Icon size={15} />
              </a>
            ))}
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
