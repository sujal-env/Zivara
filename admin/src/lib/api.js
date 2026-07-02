import axios from 'axios';
import { useAdminAuth } from '../store/adminAuth';

const api = axios.create({
  baseURL: import.meta.env.VITE_ADMIN_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = useAdminAuth.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  res => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      const { refreshToken, login, logout } = useAdminAuth.getState();

      if (!refreshToken) {
        logout();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      // Deduplicate concurrent refresh calls
      if (!refreshing) {
        refreshing = axios
          .post(`${import.meta.env.VITE_ADMIN_API_URL || '/api'}/auth/refresh`, { refreshToken })
          .then(res => {
            const { accessToken, refreshToken: newRefresh, user } = res.data.data;
            login(user, accessToken, newRefresh);
            return accessToken;
          })
          .catch(() => {
            logout();
            window.location.href = '/login';
            return null;
          })
          .finally(() => { refreshing = null; });
      }

      const newToken = await refreshing;
      if (!newToken) return Promise.reject(error);

      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    }

    return Promise.reject(error);
  }
);

export default api;
