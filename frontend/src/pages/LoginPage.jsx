import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff, Phone, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from '../lib/firebase';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

const TAB_EMAIL = 'email';
const TAB_PHONE = 'phone';

export default function LoginPage() {
  const [tab, setTab] = useState(TAB_EMAIL);
  const [showPass, setShowPass] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const confirmationRef = useRef(null);
  const recaptchaRef = useRef(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const { fetchCart } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
    };
  }, []);

  const onEmailLogin = async (data) => {
    try {
      const res = await api.post('/auth/login', data);
      login(res.data.data.user, res.data.data.accessToken, res.data.data.refreshToken);
      await fetchCart();
      navigate('/');
      toast.success(`Welcome back, ${res.data.data.user.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  const sendPhoneOTP = async () => {
    if (!phone || phone.length < 10) return toast.error('Enter a valid 10-digit phone number');
    setSending(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
      }
      const confirmation = await signInWithPhoneNumber(auth, `+91${phone}`, recaptchaRef.current);
      confirmationRef.current = confirmation;
      setOtpSent(true);
      toast.success('OTP sent to your phone');
    } catch (err) {
      recaptchaRef.current?.clear();
      recaptchaRef.current = null;
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setSending(false);
    }
  };

  const verifyPhoneOTP = async () => {
    if (!otp || otp.length !== 6) return toast.error('Enter the 6-digit OTP');
    if (!confirmationRef.current) return toast.error('Session expired. Please resend OTP.');
    setVerifying(true);
    try {
      const result = await confirmationRef.current.confirm(otp);
      const idToken = await result.user.getIdToken();
      const res = await api.post('/auth/verify-firebase-phone', { idToken });
      login(res.data.data.user, res.data.data.accessToken, res.data.data.refreshToken);
      await fetchCart();
      navigate('/');
      toast.success('Welcome to Zivara!');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Invalid OTP');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Left image */}
      <div className="hidden lg:block w-1/2 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=1200" alt="Zivara" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
        <div className="absolute bottom-16 left-12">
          <p className="font-script text-6xl text-white mb-2">Welcome Back</p>
          <p className="font-sans text-white/70 text-sm">Sign in to access your Zivara account</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="font-serif text-3xl tracking-[0.3em] text-luxury-black block text-center mb-2">ZIVARA</Link>
          <p className="text-center text-xs tracking-[0.4em] uppercase text-rose-gold-500 font-sans mb-8">Sign In</p>

          {/* Tab switcher */}
          <div className="flex border border-gray-200 mb-6">
            <button
              onClick={() => { setTab(TAB_EMAIL); setOtpSent(false); }}
              className={`flex-1 py-2.5 text-xs font-sans uppercase tracking-widest transition-colors flex items-center justify-center gap-2 ${tab === TAB_EMAIL ? 'bg-luxury-black text-white' : 'text-luxury-gray hover:bg-pink-50'}`}
            >
              <Mail size={13} /> Email
            </button>
            <button
              onClick={() => { setTab(TAB_PHONE); setOtpSent(false); }}
              className={`flex-1 py-2.5 text-xs font-sans uppercase tracking-widest transition-colors flex items-center justify-center gap-2 ${tab === TAB_PHONE ? 'bg-luxury-black text-white' : 'text-luxury-gray hover:bg-pink-50'}`}
            >
              <Phone size={13} /> Phone OTP
            </button>
          </div>

          <AnimatePresence mode="wait">
            {tab === TAB_EMAIL && (
              <motion.div key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                <form onSubmit={handleSubmit(onEmailLogin)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Email</label>
                    <input {...register('email', { required: 'Email required' })} type="email" className="input-field" placeholder="you@example.com" />
                    {errors.email && <p className="text-red-400 text-xs mt-1 font-sans">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Password</label>
                    <div className="relative">
                      <input {...register('password', { required: 'Password required' })} type={showPass ? 'text' : 'password'} className="input-field pr-10" placeholder="••••••••" />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gray">
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {errors.password && <p className="text-red-400 text-xs mt-1 font-sans">{errors.password.message}</p>}
                  </div>
                  <div className="flex justify-end">
                    <Link to="/forgot-password" className="text-xs text-rose-gold-500 font-sans hover:underline">Forgot password?</Link>
                  </div>
                  <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 disabled:opacity-50">
                    {isSubmitting ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>
              </motion.div>
            )}

            {tab === TAB_PHONE && (
              <motion.div key="phone" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
                <div>
                  <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Mobile Number</label>
                  <div className="flex gap-2">
                    <span className="input-field w-16 text-center text-luxury-gray text-sm flex items-center justify-center">+91</span>
                    <input
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="input-field flex-1"
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      disabled={otpSent}
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <button onClick={sendPhoneOTP} disabled={sending || phone.length < 10} className="btn-primary w-full py-4 disabled:opacity-50">
                    {sending ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                ) : (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div>
                      <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Enter OTP</label>
                      <input
                        value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="input-field tracking-[0.5em] text-center text-xl font-semibold"
                        placeholder="——————"
                        maxLength={6}
                      />
                      <p className="text-xs text-luxury-gray font-sans mt-1.5">OTP sent to +91 {phone}</p>
                    </div>
                    <button onClick={verifyPhoneOTP} disabled={verifying || otp.length < 6} className="btn-primary w-full py-4 disabled:opacity-50">
                      {verifying ? 'Verifying...' : 'Verify & Sign In'}
                    </button>
                    <button onClick={() => { setOtpSent(false); setOtp(''); confirmationRef.current = null; recaptchaRef.current?.clear(); recaptchaRef.current = null; }} className="w-full text-xs text-rose-gold-500 font-sans hover:underline">
                      Change number / Resend OTP
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative my-6 flex items-center">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="mx-4 text-xs text-luxury-gray font-sans">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <a
            href={`${import.meta.env.VITE_API_URL}/auth/google`}
            className="btn-outline w-full flex items-center justify-center gap-3 py-3"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
            Continue with Google
          </a>

          <p className="text-center text-sm font-sans text-luxury-gray mt-8">
            New to Zivara?{' '}
            <Link to="/register" className="text-rose-gold-500 hover:underline">Create an account</Link>
          </p>
        </div>
      </div>
      <div id="recaptcha-container" />
    </div>
  );
}
