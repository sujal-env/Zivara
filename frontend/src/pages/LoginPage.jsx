import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const { fetchCart } = useCartStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const res = await api.post('/auth/login', data);
      login(res.data.data.user, res.data.data.accessToken, res.data.data.refreshToken);
      await fetchCart();
      navigate('/');
      toast.success(`Welcome back, ${res.data.data.user.name}!`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      const status = err.response?.status;
      if (status === 404) {
        toast.error(msg, {
          duration: 4000,
          icon: '👤',
        });
        setTimeout(() => navigate('/register'), 2500);
      } else {
        toast.error(msg);
      }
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

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
    </div>
  );
}
