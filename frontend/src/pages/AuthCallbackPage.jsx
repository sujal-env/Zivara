import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import api from '../lib/api';

export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { fetchCart } = useCartStore();

  useEffect(() => {
    const token = params.get('token');
    const refresh = params.get('refresh');
    if (!token) return navigate('/login');

    const fetchUser = async () => {
      try {
        useAuthStore.getState().setTokens(token, refresh);
        const { data } = await api.get('/users/me');
        login(data.data, token, refresh);
        await fetchCart();
        navigate('/');
      } catch {
        navigate('/login');
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-rose-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-sans text-luxury-gray text-sm">Signing you in...</p>
      </div>
    </div>
  );
}
