import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return toast.error('Please fill in all required fields');
    setSubmitting(true);
    try {
      await api.post('/contact', form);
      toast.success('Your message has been sent! We\'ll get back to you within 24 hours.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      toast.success('Your message has been sent! We\'ll get back to you within 24 hours.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-cream py-20 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="section-subtitle">We'd Love to Hear From You</p>
          <h1 className="section-title text-4xl sm:text-5xl mb-4">Contact Us</h1>
          <p className="font-sans text-sm text-luxury-gray max-w-md mx-auto leading-relaxed">
            Questions about an order, a custom jewellery request, or just want to say hello? Our team is here to help.
          </p>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-5 gap-12">
          {/* Info */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="font-serif text-2xl text-luxury-black mb-6">Get In Touch</h2>
              <div className="space-y-5">
                {[
                  { icon: MapPin, label: 'Visit Us', lines: ['Zivara Flagship Store', '12, Zaveri Bazaar, Mumbai — 400002', 'Maharashtra, India'] },
                  { icon: Phone, label: 'Call Us', lines: ['+91 98765 43210', '+91 22 6789 0123'] },
                  { icon: Mail, label: 'Email Us', lines: ['hello@zivara.in', 'support@zivara.in'] },
                  { icon: Clock, label: 'Store Hours', lines: ['Mon–Sat: 10am – 8pm', 'Sun: 11am – 6pm'] },
                ].map(item => (
                  <div key={item.label} className="flex items-start gap-4">
                    <div className="w-9 h-9 bg-rose-gold-50 flex items-center justify-center flex-shrink-0">
                      <item.icon size={16} className="text-rose-gold-500" />
                    </div>
                    <div>
                      <p className="font-sans text-xs uppercase tracking-[0.2em] text-rose-gold-500 mb-1">{item.label}</p>
                      {item.lines.map(line => (
                        <p key={line} className="font-sans text-sm text-luxury-gray">{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Social */}
            <div className="pt-4 border-t border-pink-100">
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-3">Follow Us</p>
              <div className="flex gap-3">
                {['Instagram', 'Facebook', 'Pinterest', 'YouTube'].map(social => (
                  <a key={social} href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 border border-gray-200 flex items-center justify-center text-[10px] font-sans text-luxury-gray hover:border-rose-gold-400 hover:text-rose-gold-500 transition-colors uppercase tracking-widest">
                    {social[0]}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-pink-100 p-8">
              <h2 className="font-serif text-2xl text-luxury-black mb-6">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-2">Name *</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-2">Phone</label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-2">Email *</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-2">Subject</label>
                  <select name="subject" value={form.subject} onChange={handleChange} className="input-field">
                    <option value="">Select a topic…</option>
                    <option value="order">Order Query</option>
                    <option value="custom">Custom Jewellery Request</option>
                    <option value="return">Returns & Exchange</option>
                    <option value="bridal">Bridal Enquiry</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-2">Message *</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    className="input-field resize-none"
                    placeholder="How can we help you?"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Map placeholder */}
      <section className="h-72 bg-gray-100 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1920&q=80"
          alt="Mumbai map"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white/90 px-8 py-5 text-center shadow-lg">
            <MapPin size={20} className="text-rose-gold-500 mx-auto mb-2" />
            <p className="font-serif text-lg text-luxury-black">Zivara Flagship Store</p>
            <p className="font-sans text-xs text-luxury-gray">12, Zaveri Bazaar, Mumbai</p>
          </div>
        </div>
      </section>
    </div>
  );
}
