import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhoneCall } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

const GOOGLE_AUTH_URL = `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'https://zivara-backend.onrender.com'}/api/auth/google`;

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const [conflictModal, setConflictModal] = useState(null); // 'phone' | 'email' | null

  useEffect(() => {
    document.body.style.overflow = conflictModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [conflictModal]);

  const onSubmit = async (data) => {
    try {
      const payload = { name: data.name, email: data.email, password: data.password };
      if (data.phone) payload.phone = data.phone.replace(/\D/g, '').slice(-10);
      const res = await api.post('/auth/register', payload);
      login(res.data.data.user, res.data.data.accessToken, res.data.data.refreshToken);
      if (res.data.data.isNewUser) useAuthStore.getState().setShowWelcomePopup(true);
      await useCartStore.getState().flushPendingItem();
      navigate('/');
      toast.success('Welcome to Zivara!');
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.toLowerCase().includes('phone')) {
        setConflictModal('phone');
      } else if (msg.toLowerCase().includes('email')) {
        setConflictModal('email');
      } else {
        toast.error(msg || 'Registration failed');
      }
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="font-serif text-3xl tracking-[0.3em] text-luxury-black block text-center mb-2">ZIVARA</Link>
        <p className="text-center text-xs tracking-[0.4em] uppercase text-rose-gold-500 font-sans mb-10">Create Account</p>

        <a href={GOOGLE_AUTH_URL}
          className="flex items-center justify-center gap-3 w-full border border-luxury-gray/30 bg-white hover:bg-gray-50 transition-colors py-3 px-4 font-sans text-sm text-luxury-black mb-6">
          <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </a>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-luxury-gray/20" />
          <span className="text-xs font-sans text-luxury-gray uppercase tracking-widest">or</span>
          <div className="flex-1 h-px bg-luxury-gray/20" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Full Name</label>
            <input {...register('name', { required: 'Name required' })} className="input-field" placeholder="Your full name" />
            {errors.name && <p className="text-red-400 text-xs mt-1 font-sans">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Email</label>
            <input {...register('email', { required: 'Email required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} type="email" className="input-field" placeholder="you@example.com" />
            {errors.email && <p className="text-red-400 text-xs mt-1 font-sans">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">
              Phone Number
            </label>
            <div className="flex gap-2">
              <span className="input-field w-14 text-center text-luxury-gray text-sm flex items-center justify-center pointer-events-none">+91</span>
              <input
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: { value: /^\d{10}$/, message: 'Enter a valid 10-digit number' }
                })}
                type="tel"
                className="input-field flex-1"
                placeholder="10-digit mobile number"
                maxLength={10}
                autoComplete="off"
                onChange={e => e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10)}
              />
            </div>
            {errors.phone && <p className="text-red-400 text-xs mt-1 font-sans">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Password</label>
            <input {...register('password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } })} type="password" className="input-field" placeholder="Min 8 characters" />
            {errors.password && <p className="text-red-400 text-xs mt-1 font-sans">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 disabled:opacity-50">
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm font-sans text-luxury-gray mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-rose-gold-500 hover:underline">Sign in</Link>
        </p>
      </div>

      {/* Conflict modal */}
      <AnimatePresence>
        {conflictModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.45)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-14 h-14 rounded-full bg-rose-gold-50 border border-rose-gold-100 flex items-center justify-center mx-auto mb-5">
                <PhoneCall size={24} className="text-rose-gold-500" />
              </div>
              <h3 className="font-serif text-2xl text-luxury-black mb-2">
                {conflictModal === 'phone' ? 'Number Already Registered' : 'Email Already Registered'}
              </h3>
              <p className="font-sans text-sm text-luxury-gray leading-relaxed mb-6">
                {conflictModal === 'phone'
                  ? 'This phone number is already linked to an account. Please try a different number or sign in to your existing account.'
                  : 'This email is already registered. Please sign in or use a different email address.'}
              </p>
              <Link
                to="/login"
                className="block w-full bg-rose-gold-500 text-white py-3.5 rounded-xl font-sans text-sm tracking-[0.15em] uppercase hover:bg-rose-gold-600 transition-all duration-300 shadow-luxury mb-3"
              >
                Sign In Instead
              </Link>
              <button
                onClick={() => setConflictModal(null)}
                className="block w-full py-3 font-sans text-sm text-luxury-gray hover:text-luxury-black transition-colors"
              >
                Use a different {conflictModal === 'phone' ? 'number' : 'email'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
