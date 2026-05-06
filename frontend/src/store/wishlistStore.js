import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';
import api from '../lib/api';

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],
      itemIds: new Set(),

      setItems: (items) => set({ items, itemIds: new Set(items.map(i => i.product_id)) }),

      isWishlisted: (productId) => get().itemIds.has(productId),

      toggle: async (productId) => {
        const isIn = get().isWishlisted(productId);
        if (isIn) {
          try {
            await api.delete(`/wishlist/${productId}`);
            const items = get().items.filter(i => i.product_id !== productId);
            get().setItems(items);
            toast.success('Removed from wishlist');
          } catch { toast.error('Failed to update wishlist'); }
        } else {
          try {
            await api.post('/wishlist', { product_id: productId });
            await get().fetch();
            toast.success('Added to wishlist');
          } catch { toast.error('Please login to add to wishlist'); }
        }
      },

      fetch: async () => {
        try {
          const { data } = await api.get('/wishlist');
          get().setItems(data.data);
        } catch { /* not logged in */ }
      },
    }),
    {
      name: 'zivara_wishlist',
      partialize: (state) => ({ itemIds: Array.from(state.itemIds) }),
    }
  )
);
