import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

export default function RegisterPage() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      if (payload.phone) payload.phone = payload.phone.replace(/\D/g, '').slice(-10);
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
            <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Phone (optional)</label>
            <input {...register('phone')} type="tel" className="input-field" placeholder="+91 99999 00000" />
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
