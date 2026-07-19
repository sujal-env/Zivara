import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Eye, EyeOff, Sparkles, Package, Star, UserX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

const BENEFITS = [
  { icon: Package, label: 'Free Shipping', sub: 'On all orders above ₹1299' },
  { icon: Sparkles, label: 'Anti-Tarnish', sub: 'Long-lasting jewellery' },
];

const PARTICLES = [
  { w: 3, h: 3, top: '15%', left: '20%', delay: 0 },
  { w: 2, h: 2, top: '35%', left: '75%', delay: 1.2 },
  { w: 4, h: 4, top: '60%', left: '12%', delay: 0.6 },
  { w: 2, h: 2, top: '75%', left: '65%', delay: 1.8 },
  { w: 3, h: 3, top: '45%', left: '88%', delay: 0.3 },
  { w: 2, h: 2, top: '85%', left: '38%', delay: 2.1 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.09, ease: 'easeOut' } }),
};

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showNotFound, setShowNotFound] = useState(false);
  const [notFoundDismissable, setNotFoundDismissable] = useState(false);

  useEffect(() => {
    document.body.style.overflow = showNotFound ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showNotFound]);
  const [formError, setFormError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const { fetchCart } = useCartStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setFormError('');
    try {
      const res = await api.post('/auth/login', data);
      login(res.data.data.user, res.data.data.accessToken, res.data.data.refreshToken);
      await fetchCart();
      await useCartStore.getState().flushPendingItem();
      navigate('/');
      toast.success(`Welcome back, ${res.data.data.user.name}!`);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setNotFoundDismissable(false);
        setShowNotFound(true);
        setTimeout(() => setNotFoundDismissable(true), 400);
      } else {
        const msg = err.response?.data?.message || 'Login failed. Please try again.';
        setFormError(msg);
        setTimeout(() => setFormError(''), 6000);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Left: Brand panel ── */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between p-12 relative overflow-hidden">

        {/* Background image with slow Ken Burns zoom */}
        <motion.img
          src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1000&q=90"
          alt=""
          initial={{ scale: 1 }}
          animate={{ scale: 1.08 }}
          transition={{ duration: 35, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' }}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-luxury-black/65 via-luxury-black/25 to-luxury-black/75" />

        {/* Floating particles */}
        {PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-rose-gold-400/40 pointer-events-none"
            style={{ width: p.w, height: p.h, top: p.top, left: p.left }}
            animate={{ y: [0, -12, 0], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 8 + i * 1.2, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <Link to="/">
            <p className="font-serif text-2xl tracking-[0.35em] text-white">ZIVARA</p>
            <div className="w-6 h-px bg-rose-gold-400 mt-1.5" />
          </Link>
        </motion.div>

        {/* Center content */}
        <div className="relative z-10 space-y-7">
          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <p className="font-sans text-xs tracking-[0.35em] uppercase text-rose-gold-300 mb-3">Your Collection Awaits</p>
            <h2 className="font-serif text-4xl text-white leading-snug mb-3">
              Elegance you<br />can wear every day.
            </h2>
            <p className="font-sans text-sm text-white/60 leading-relaxed max-w-xs">
              Sign in to explore timeless jewellery, exclusive collections and member-only offers.
            </p>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/15"
          >
            <div className="flex -space-x-2">
              {['/avatar-aman.jpg', '/avatar-sneha.jpg', '/avatar-vanshika.jpg'].map((src, i) => (
                <img key={i} src={src} alt="" className="w-8 h-8 rounded-full border-2 border-white/60 object-cover" />
              ))}
            </div>
            <div>
              <div className="flex items-center gap-0.5 mb-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} size={10} className="fill-rose-gold-400 text-rose-gold-400" />)}
              </div>
              <p className="font-sans text-xs text-white/75">
                Trusted by <span className="text-white font-semibold">1,000+</span> women across India
              </p>
            </div>
          </motion.div>

          {/* Benefits */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="space-y-3"
          >
            {BENEFITS.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={14} className="text-rose-gold-300" />
                </div>
                <div>
                  <p className="font-sans text-sm font-medium text-white leading-none mb-0.5">{label}</p>
                  <p className="font-sans text-xs text-white/55">{sub}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom quote */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="relative z-10 font-serif text-base italic text-white/50"
        >
          "Jewellery is the most transformative thing you can wear."
        </motion.p>
      </div>

      {/* ── Right: Form panel ── */}
      <div className="flex-1 flex items-center justify-center bg-white px-6 py-12 lg:py-14">
        <motion.div
          initial="hidden"
          animate="show"
          className="w-full max-w-[400px]"
        >
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden block text-center mb-8">
            <p className="font-serif text-2xl tracking-[0.35em] text-luxury-black">ZIVARA</p>
            <div className="w-6 h-px bg-rose-gold-400 mx-auto mt-1.5" />
          </Link>

          {/* Header */}
          <motion.div variants={fadeUp} custom={0} className="mb-7">
            <p className="font-sans text-xs tracking-[0.4em] uppercase text-rose-gold-500 mb-2">Welcome Back</p>
            <h1 className="font-serif text-[1.75rem] text-luxury-black mb-2 leading-tight">Your Collection Awaits</h1>
            <p className="font-sans text-xs text-luxury-gray leading-relaxed">
              Sign in to continue exploring timeless jewellery,<br />exclusive collections and member-only offers.
            </p>
          </motion.div>

          {/* Google */}
          <motion.a
            variants={fadeUp}
            custom={1}
            href={`${import.meta.env.VITE_API_URL}/auth/google`}
            className="w-full flex items-center justify-center gap-3 py-3 border border-gray-200 rounded-xl
                       font-sans text-sm text-luxury-charcoal bg-white
                       hover:border-rose-gold-300 hover:shadow-luxury transition-all duration-300 mb-5"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </motion.a>

          {/* Divider */}
          <motion.div variants={fadeUp} custom={2} className="relative flex items-center gap-4 mb-5">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="font-sans text-xs text-luxury-gray/50 tracking-widest uppercase">or</span>
            <div className="flex-1 h-px bg-gray-100" />
          </motion.div>

          {/* Form error - outside form */}
          {formError && (
            <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-red-400 flex-shrink-0">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd"/>
              </svg>
              <p className="font-sans text-xs text-red-600">{formError}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <motion.div variants={fadeUp} custom={3}>
              <label className="block font-sans text-xs uppercase tracking-[0.18em] text-luxury-gray mb-2">
                Email Address
              </label>
              <input
                {...register('email', { required: 'Email is required' })}
                type="email"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 font-sans text-sm
                           focus:outline-none focus:border-rose-gold-400 focus:ring-2 focus:ring-rose-gold-100
                           bg-[#FAFAFA] transition-all duration-200 placeholder:text-gray-300"
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1.5 font-sans">{errors.email.message}</p>}
            </motion.div>

            <motion.div variants={fadeUp} custom={4}>
              <div className="flex justify-between items-center mb-2">
                <label className="font-sans text-xs uppercase tracking-[0.18em] text-luxury-gray">Password</label>
                <Link to="/forgot-password" className="font-sans text-xs text-rose-gold-500 hover:text-rose-gold-600 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password', { required: 'Password is required' })}
                  type={showPass ? 'text' : 'password'}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3.5 font-sans text-sm pr-11
                             focus:outline-none focus:border-rose-gold-400 focus:ring-2 focus:ring-rose-gold-100
                             bg-[#FAFAFA] transition-all duration-200 placeholder:text-gray-300"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-luxury-gray hover:text-luxury-black transition-colors"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5 font-sans">{errors.password.message}</p>}
            </motion.div>

            {/* Remember me */}
            <motion.div variants={fadeUp} custom={5} className="flex items-center gap-2.5 cursor-pointer group" onClick={() => setRemember(!remember)}>
              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0
                ${remember ? 'bg-rose-gold-500 border-rose-gold-500' : 'border-gray-300 group-hover:border-rose-gold-300'}`}
              >
                {remember && (
                  <svg viewBox="0 0 10 8" fill="none" className="w-2.5 h-2.5">
                    <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span className="font-sans text-xs text-luxury-gray select-none">Remember me for 30 days</span>
            </motion.div>

            {/* Submit */}
            <motion.button
              variants={fadeUp}
              custom={6}
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-rose-gold-500 text-white py-3.5 rounded-xl font-sans text-sm tracking-[0.15em] uppercase
                         hover:bg-rose-gold-600 transition-all duration-300 shadow-luxury hover:shadow-luxury-lg
                         disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in…
                </>
              ) : 'Sign In'}
            </motion.button>
          </form>

          {/* Register CTA */}
          <motion.div variants={fadeUp} custom={7} className="mt-6 p-4 bg-rose-gold-50 rounded-2xl border border-rose-gold-100 text-center">
            <p className="font-sans text-xs text-luxury-gray mb-1">New to Zivara?</p>
            <Link to="/register" className="font-serif text-lg text-luxury-black hover:text-rose-gold-500 transition-colors">
              Begin Your Zivara Journey →
            </Link>
            <p className="font-sans text-xs text-luxury-gray/60 mt-1">Join 1,000+ women who love Zivara</p>
          </motion.div>
        </motion.div>
      </div>

      {/* ── Not found dialog ── */}
      <AnimatePresence>
        {showNotFound && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.45)' }}
            onClick={() => notFoundDismissable && setShowNotFound(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-14 h-14 rounded-full bg-rose-gold-50 border border-rose-gold-100 flex items-center justify-center mx-auto mb-5">
                <UserX size={24} className="text-rose-gold-500" />
              </div>
              <h3 className="font-serif text-2xl text-luxury-black mb-2">Account Not Found</h3>
              <p className="font-sans text-sm text-luxury-gray leading-relaxed mb-6">
                We couldn't find an account with this email. Please sign up first to start your Zivara journey.
              </p>
              <Link
                to="/register"
                className="block w-full bg-rose-gold-500 text-white py-3.5 rounded-xl font-sans text-sm tracking-[0.15em] uppercase
                           hover:bg-rose-gold-600 transition-all duration-300 shadow-luxury mb-3"
              >
                Create an Account
              </Link>
              <button
                onClick={() => setShowNotFound(false)}
                className="block w-full py-3 font-sans text-sm text-luxury-gray hover:text-luxury-black transition-colors"
              >
                Try again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
