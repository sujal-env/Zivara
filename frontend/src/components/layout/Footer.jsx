import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-luxury-black text-white">
      {/* Newsletter */}
      <div className="bg-gradient-to-r from-rose-gold-700 to-rose-gold-500 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-serif text-3xl text-white mb-2">Stay in Touch</p>
          <p className="text-rose-gold-100 font-sans text-sm tracking-wider mb-6">Subscribe for exclusive offers, new arrivals & jewellery care tips</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 px-5 py-3 bg-white/20 border border-white/30 text-white placeholder-white/60 font-sans text-sm focus:outline-none focus:border-white"
            />
            <button className="bg-white text-rose-gold-600 px-8 py-3 font-sans font-medium tracking-widest text-xs uppercase hover:bg-rose-gold-50 transition-colors">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <span className="font-serif text-3xl tracking-[0.3em] text-white">ZIVARA</span>
          <p className="text-[10px] tracking-[0.5em] uppercase text-rose-gold-400 font-sans mt-1 mb-4">Premium Jewellery</p>
          <p className="text-gray-400 text-sm font-sans leading-relaxed">
            Crafting timeless jewellery that tells your story. Each piece is made with love, hallmark-certified gold, and ethically sourced gemstones.
          </p>
          <div className="flex gap-4 mt-6">
            {[Instagram, Facebook, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 border border-gray-600 flex items-center justify-center hover:border-rose-gold-500 hover:text-rose-gold-500 transition-colors">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-sans text-xs tracking-[0.3em] uppercase text-rose-gold-400 mb-5">Collections</h4>
          <ul className="space-y-2.5">
            {['Necklaces','Rings','Earrings','Bracelets','Bangles','Mangalsutra','Bridal Collection'].map(cat => (
              <li key={cat}>
                <Link to={`/collections/${cat.toLowerCase().replace(' ','')}`} className="text-gray-400 text-sm font-sans hover:text-white transition-colors">
                  {cat}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs tracking-[0.3em] uppercase text-rose-gold-400 mb-5">Customer Care</h4>
          <ul className="space-y-2.5">
            {[
              ['Track Your Order', '/account/orders'],
              ['Returns & Exchanges', '/returns'],
              ['Jewellery Care Guide', '/care-guide'],
              ['Size Guide', '/size-guide'],
              ['FAQ', '/faq'],
              ['Contact Us', '/contact'],
              ['About Zivara', '/about'],
            ].map(([label, path]) => (
              <li key={label}>
                <Link to={path} className="text-gray-400 text-sm font-sans hover:text-white transition-colors">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs tracking-[0.3em] uppercase text-rose-gold-400 mb-5">Contact</h4>
          <ul className="space-y-4">
            <li className="flex gap-3 text-gray-400 text-sm font-sans">
              <Mail size={16} className="flex-shrink-0 mt-0.5 text-rose-gold-400" />
              <span>support@zivara.in</span>
            </li>
            <li className="flex gap-3 text-gray-400 text-sm font-sans">
              <Phone size={16} className="flex-shrink-0 mt-0.5 text-rose-gold-400" />
              <span>+91 99999 00000</span>
            </li>
            <li className="flex gap-3 text-gray-400 text-sm font-sans">
              <MapPin size={16} className="flex-shrink-0 mt-0.5 text-rose-gold-400" />
              <span>Mumbai, Maharashtra, India</span>
            </li>
          </ul>

          <div className="mt-6">
            <p className="text-xs text-gray-500 font-sans mb-3 uppercase tracking-widest">We Accept</p>
            <div className="flex flex-wrap gap-2">
              {['UPI','Razorpay','GPay','Visa','MC','COD'].map(p => (
                <span key={p} className="text-[10px] border border-gray-700 px-2 py-1 text-gray-400 font-sans">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-500 font-sans">
          <p>© {new Date().getFullYear()} Zivara Jewellery. All rights reserved.</p>
          <div className="flex gap-5">
            <Link to="/privacy" className="hover:text-gray-300">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-300">Terms of Service</Link>
            <Link to="/shipping" className="hover:text-gray-300">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
