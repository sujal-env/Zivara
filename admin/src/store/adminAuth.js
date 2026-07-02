import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAdminAuth = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      login: (user, accessToken, refreshToken) => set({ user, accessToken, refreshToken }),
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),
      isAuthenticated: () => !!(get().accessToken || get().refreshToken),
    }),
    { name: 'zivara_admin_auth' }
  )
);
