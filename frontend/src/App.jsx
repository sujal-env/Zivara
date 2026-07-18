import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';

// Critical path — loaded eagerly
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';

// All other pages lazy-loaded
const CollectionsPage    = lazy(() => import('./pages/CollectionsPage'));
const CartPage           = lazy(() => import('./pages/CartPage'));
const WishlistPage       = lazy(() => import('./pages/WishlistPage'));
const CheckoutPage       = lazy(() => import('./pages/CheckoutPage'));
const OrderSuccessPage   = lazy(() => import('./pages/OrderSuccessPage'));
const AccountPage        = lazy(() => import('./pages/AccountPage'));
const OrderDetailPage    = lazy(() => import('./pages/OrderDetailPage'));
const SearchPage         = lazy(() => import('./pages/SearchPage'));
const AboutPage          = lazy(() => import('./pages/AboutPage'));
const ContactPage        = lazy(() => import('./pages/ContactPage'));
const SizeGuidePage      = lazy(() => import('./pages/SizeGuidePage'));
const HampersPage        = lazy(() => import('./pages/HampersPage'));
const GiftStudioPage     = lazy(() => import('./pages/GiftStudioPage'));
const LoginPage          = lazy(() => import('./pages/LoginPage'));
const RegisterPage       = lazy(() => import('./pages/RegisterPage'));
const AuthCallbackPage   = lazy(() => import('./pages/AuthCallbackPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage  = lazy(() => import('./pages/ResetPasswordPage'));
const NotFoundPage       = lazy(() => import('./pages/NotFoundPage'));

import ScrollToTop from './components/shared/ScrollToTop';

function PageLoader() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-rose-gold-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1A1A1A',
            color: '#fff',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '13px',
            letterSpacing: '0.05em',
          },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="collections" element={<CollectionsPage />} />
            <Route path="collections/:category" element={<CollectionsPage />} />
            <Route path="product/:slug" element={<ProductPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order-success" element={<OrderSuccessPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="account/orders/:orderId" element={<OrderDetailPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="size-guide" element={<SizeGuidePage />} />
            <Route path="hampers" element={<HampersPage />} />
            <Route path="hampers/:type" element={<HampersPage />} />
            <Route path="gift-studio" element={<GiftStudioPage />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
