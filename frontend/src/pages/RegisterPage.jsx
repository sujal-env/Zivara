import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const GOOGLE_AUTH_URL = `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'https://zivara-backend.onrender.com'}/api/auth/google`;

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const payload = { name: data.name, email: data.email, password: data.password };
      if (data.phone) payload.phone = data.phone.replace(/\D/g, '').slice(-10);
      const res = await api.post('/auth/register', payload);
      login(res.data.data.user, res.data.data.accessToken, res.data.data.refreshToken);
      navigate('/');
      toast.success('Welcome to Zivara!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="font-serif text-3xl tracking-[0.3em] text-luxury-black block text-center mb-2">ZIVARA</Link>
        <p className="text-center text-xs tracking-[0.4em] uppercase text-rose-gold-500 font-sans mb-10">Create Account</p>

        <a href={GOOGLE_AUTH_URL}
          className="flex items-center justify-center gap-3 w-full border border-luxury-gray/30 bg-white hover:bg-gray-50 transition-colors py-3 px-4 font-sans text-sm text-luxury-black mb-6">
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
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
    </div>
  );
}
