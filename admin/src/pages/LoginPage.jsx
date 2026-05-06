import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAdminAuth } from '../store/adminAuth';

export default function LoginPage() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const res = await api.post('/auth/login', data);
      const { user, accessToken, refreshToken } = res.data.data;
      if (!['admin', 'superadmin'].includes(user.role)) {
        toast.error('Admin access required');
        return;
      }
      login(user, accessToken, refreshToken);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-luxury-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-2xl p-8">
        <div className="text-center mb-8">
          <span className="font-serif text-2xl tracking-[0.3em] text-luxury-black">ZIVARA</span>
          <p className="text-xs tracking-[0.3em] uppercase text-primary mt-1">Admin Portal</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Email</label>
            <input {...register('email', { required: true })} type="email" className="input" placeholder="admin@zivara.in" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Password</label>
            <input {...register('password', { required: true })} type="password" className="input" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 mt-2">
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
