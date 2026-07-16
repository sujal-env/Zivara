import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import api from '../lib/api';

export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { fetchCart } = useCartStore();
  const [needsProfile, setNeedsProfile] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    const token = params.get('token');
    const refresh = params.get('refresh');
    if (!token) return navigate('/login');

    const fetchUser = async () => {
      try {
        useAuthStore.getState().setTokens(token, refresh);
        const { data } = await api.get('/users/me');
        login(data.data, token, refresh);
        const isNewUser = Date.now() - new Date(data.data.created_at).getTime() < 30000;
        if (isNewUser) useAuthStore.getState().setShowWelcomePopup(true);
        if (!data.data.phone) {
          setValue('name', data.data.name || '');
          setNeedsProfile(true);
        } else {
          await fetchCart();
          await useCartStore.getState().flushPendingItem();
          navigate('/');
        }
      } catch {
        navigate('/login');
      }
    };
    fetchUser();
  }, []);

  const onProfileSubmit = async (data) => {
    try {
      const payload = { name: data.name };
      if (data.phone) payload.phone = data.phone.replace(/\D/g, '').slice(-10);
      if (data.password) payload.password = data.password;
      await api.put('/users/me', payload);
      await fetchCart();
      await useCartStore.getState().flushPendingItem();
      toast.success('Welcome to Zivara!');
      navigate('/');
    } catch {
      toast.error('Failed to save profile. Please try again.');
    }
  };

  if (needsProfile) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <p className="font-serif text-3xl tracking-[0.3em] text-luxury-black block text-center mb-2">ZIVARA</p>
          <p className="text-xs tracking-[0.4em] uppercase text-rose-gold-500 font-sans mb-2 text-center">One Last Step</p>
          <p className="font-sans text-luxury-gray text-sm mb-8 text-center">Complete your profile to get started.</p>

          <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Display Name</label>
              <input
                {...register('name', { required: 'Name is required' })}
                className="input-field"
                placeholder="Your name"
              />
              {errors.name && <p className="text-red-400 text-xs mt-1 font-sans">{errors.name.message}</p>}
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
              <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">
                Set Password
              </label>
              <div className="relative">
                <input
                  {...register('password', {
                    minLength: { value: 8, message: 'Min 8 characters' }
                  })}
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="Min 8 characters"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gray">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1 font-sans">{errors.password.message}</p>}
            </div>
            {watch('password') && (
              <div>
                <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Confirm Password</label>
                <input
                  {...register('confirm', {
                    validate: v => !watch('password') || v === watch('password') || 'Passwords do not match'
                  })}
                  type="password"
                  className="input-field"
                  placeholder="Re-enter password"
                />
                {errors.confirm && <p className="text-red-400 text-xs mt-1 font-sans">{errors.confirm.message}</p>}
              </div>
            )}
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 disabled:opacity-50">
              {isSubmitting ? 'Saving...' : 'Continue to Zivara'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-rose-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-sans text-luxury-gray text-sm">Signing you in...</p>
      </div>
    </div>
  );
}
