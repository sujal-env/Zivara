import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/forgot-password', { email: data.email });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link to="/" className="font-serif text-3xl tracking-[0.3em] text-luxury-black block text-center mb-2">ZIVARA</Link>
        <p className="text-center text-xs tracking-[0.4em] uppercase text-rose-gold-500 font-sans mb-8">Reset Password</p>

        {sent ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-rose-gold-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📧</span>
            </div>
            <h2 className="font-serif text-xl text-luxury-black mb-2">Check your inbox</h2>
            <p className="font-sans text-luxury-gray text-sm mb-6">We've sent a password reset link to your email address.</p>
            <Link to="/login" className="text-rose-gold-500 font-sans text-sm hover:underline">Back to Sign In</Link>
          </div>
        ) : (
          <>
            <p className="text-center font-sans text-luxury-gray text-sm mb-6">
              Enter your email and we'll send you a link to reset your password.
            </p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Email</label>
                <input
                  {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1 font-sans">{errors.email.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 disabled:opacity-50">
                {isSubmitting ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <p className="text-center text-sm font-sans text-luxury-gray mt-6">
              <Link to="/login" className="text-rose-gold-500 hover:underline">Back to Sign In</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
