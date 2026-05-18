import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function ResetPasswordPage() {
  const [showPass, setShowPass] = useState(false);
  const [done, setDone] = useState(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const token = params.get('token');

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/reset-password', { token, password: data.password });
      setDone(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Link may have expired.');
    }
  };

  if (!token) return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="text-center">
        <p className="font-sans text-luxury-gray mb-4">Invalid or missing reset token.</p>
        <Link to="/forgot-password" className="text-rose-gold-500 hover:underline font-sans text-sm">Request a new link</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link to="/" className="font-serif text-3xl tracking-[0.3em] text-luxury-black block text-center mb-2">ZIVARA</Link>
        <p className="text-center text-xs tracking-[0.4em] uppercase text-rose-gold-500 font-sans mb-8">New Password</p>

        {done ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h2 className="font-serif text-xl text-luxury-black mb-2">Password Updated!</h2>
            <p className="font-sans text-luxury-gray text-sm">Redirecting you to sign in...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">New Password</label>
              <div className="relative">
                <input
                  {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' } })}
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
            <div>
              <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Confirm Password</label>
              <input
                {...register('confirm', { required: 'Please confirm', validate: v => v === watch('password') || 'Passwords do not match' })}
                type="password"
                className="input-field"
                placeholder="Re-enter password"
              />
              {errors.confirm && <p className="text-red-400 text-xs mt-1 font-sans">{errors.confirm.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 disabled:opacity-50">
              {isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
