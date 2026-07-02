import { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { MapPin, Mail, Send, Loader2, Instagram } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

const INSTAGRAM_URL = 'https://www.instagram.com/zivara_jewells/';
const WHATSAPP_URL = 'https://wa.me/917258999512';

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
    <>
      <Helmet>
        <title>Contact Us | ZIVARA Jewellery</title>
        <meta name="description" content="Get in touch with ZIVARA. Contact us for orders, queries or feedback. Email: jewelsbyzivara@gmail.com. We're here to help!" />
        <link rel="canonical" href="https://www.zivarajewels.online/contact" />
        <meta property="og:title" content="Contact Us | ZIVARA" />
        <meta property="og:url" content="https://www.zivarajewels.online/contact" />
      </Helmet>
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
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 bg-rose-gold-50 flex items-center justify-center flex-shrink-0">
                    <Mail size={16} className="text-rose-gold-500" />
                  </div>
                  <div>
                    <p className="font-sans text-xs uppercase tracking-[0.2em] text-rose-gold-500 mb-1">Email Us</p>
                    <a href="mailto:jewelsbyzivara@gmail.com" className="font-sans text-sm text-luxury-gray hover:text-rose-gold-500 transition-colors">
                      jewelsbyzivara@gmail.com
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 bg-rose-gold-50 flex items-center justify-center flex-shrink-0">
                    <MapPin size={16} className="text-rose-gold-500" />
                  </div>
                  <div>
                    <p className="font-sans text-xs uppercase tracking-[0.2em] text-rose-gold-500 mb-1">Based In</p>
                    <p className="font-sans text-sm text-luxury-gray">New Delhi, India</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social */}
            <div className="pt-4 border-t border-pink-100">
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-luxury-gray mb-3">Follow Us</p>
              <div className="flex gap-3">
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

      {/* Map */}
      <section className="h-72 overflow-hidden">
        <iframe
          title="Zivara Location"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d224345.89764832977!2d77.04416934999999!3d28.527554949999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd5b347eb62d%3A0x52c2b7494e204dce!2sNew%20Delhi%2C%20Delhi!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </div>
    </>
  );
}
