import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';
import api from '../lib/api';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      subtotal: 0,
      appliedCoupon: null,
      isDrawerOpen: false,

      openDrawer: () => {
        document.body.style.overflow = 'hidden';
        set({ isDrawerOpen: true });
      },
      closeDrawer: () => {
        document.body.style.overflow = '';
        set({ isDrawerOpen: false });
      },

      setCart: (items) => {
        const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
        const subtotal = items.reduce((sum, i) => {
          const price = parseFloat(i.price) + parseFloat(i.price_adjustment || 0);
          return sum + price * i.quantity;
        }, 0);
        set({ items, itemCount, subtotal });
      },

      addItem: async (productId, variantId, quantity = 1) => {
        try {
          const { data } = await api.post('/cart/items', { product_id: productId, variant_id: variantId, quantity });
          get().setCart(data.data.items);
          const path = window.location.pathname;
          if (path !== '/checkout' && path !== '/cart') get().openDrawer();
          toast.success('Added to cart');
        } catch (err) {
          if (err.response?.status === 401) {
            sessionStorage.setItem('pending_cart_item', JSON.stringify({ productId, variantId, quantity }));
            window.location.href = '/login';
            return;
          }
          toast.error(err.response?.data?.message || 'Failed to add to cart');
        }
      },

      flushPendingItem: async () => {
        const raw = sessionStorage.getItem('pending_cart_item');
        if (!raw) return;
        sessionStorage.removeItem('pending_cart_item');
        try {
          const { productId, variantId, quantity } = JSON.parse(raw);
          const { data } = await api.post('/cart/items', { product_id: productId, variant_id: variantId, quantity });
          get().setCart(data.data.items);
          toast.success('Item added to your cart!');
        } catch {
          // silent — item just won't be added
        }
      },

      updateItem: async (itemId, quantity) => {
        try {
          const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
          get().setCart(data.data.items);
        } catch (err) {
          toast.error('Failed to update cart');
        }
      },

      removeItem: async (itemId) => {
        try {
          const { data } = await api.delete(`/cart/items/${itemId}`);
          get().setCart(data.data.items);
          toast.success('Removed from cart');
        } catch (err) {
          toast.error('Failed to remove item');
        }
      },

      fetchCart: async () => {
        try {
          const { data } = await api.get('/cart');
          get().setCart(data.data.items);
        } catch {
          // silent
        }
      },

      clearLocalCart: () => set({ items: [], itemCount: 0, subtotal: 0, appliedCoupon: null }),

      getDiscountedTotal: () => {
        const { subtotal, appliedCoupon } = get();
        if (!appliedCoupon) return subtotal;
        let discount = 0;
        if (appliedCoupon.type === 'percent') discount = (subtotal * appliedCoupon.value) / 100;
        if (appliedCoupon.type === 'fixed') discount = appliedCoupon.value;
        if (appliedCoupon.max_discount) discount = Math.min(discount, appliedCoupon.max_discount);
        return Math.max(0, subtotal - discount);
      },
    }),
    {
      name: 'zivara_cart',
      partialize: (state) => ({ appliedCoupon: state.appliedCoupon }),
      onRehydrateStorage: () => (state) => {
        if (state) state.isDrawerOpen = false;
      },
    }
  )
);
