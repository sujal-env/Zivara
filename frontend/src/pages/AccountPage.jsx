import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { User, Package, MapPin, LogOut, ShoppingBag, Eye, EyeOff } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import api from '../lib/api';

const tabs = [
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
];

function ChangePasswordForm() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/change-password', { currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password updated successfully');
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-6 pt-6 border-t border-pink-100">
      <h3 className="font-serif text-base text-luxury-black">Change Password</h3>
      <div>
        <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Current Password</label>
        <div className="relative">
          <input
            {...register('currentPassword', { required: 'Current password required' })}
            type={showCurrent ? 'text' : 'password'}
            className="input-field pr-10"
            placeholder="Your current password"
          />
          <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gray">
            {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.currentPassword && <p className="text-red-400 text-xs mt-1 font-sans">{errors.currentPassword.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">New Password</label>
        <div className="relative">
          <input
            {...register('newPassword', { required: 'New password required', minLength: { value: 8, message: 'Min 8 characters' } })}
            type={showNew ? 'text' : 'password'}
            className="input-field pr-10"
            placeholder="Min 8 characters"
          />
          <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gray">
            {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.newPassword && <p className="text-red-400 text-xs mt-1 font-sans">{errors.newPassword.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-sans uppercase tracking-widest text-luxury-gray mb-1.5">Confirm New Password</label>
        <input
          {...register('confirmPassword', { validate: v => v === watch('newPassword') || 'Passwords do not match' })}
          type="password"
          className="input-field"
          placeholder="Re-enter new password"
        />
        {errors.confirmPassword && <p className="text-red-400 text-xs mt-1 font-sans">{errors.confirmPassword.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary py-3 px-8 disabled:opacity-50 text-sm">
        {isSubmitting ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState('orders');
  const { user, logout } = useAuthStore();
  const { clearLocalCart } = useCartStore();
  const navigate = useNavigate();

  const { data: ordersData } = useQuery({
    queryKey: ['user-orders'],
    queryFn: () => api.get('/orders').then(r => r.data),
    enabled: activeTab === 'orders',
  });

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    logout();
    clearLocalCart();
    navigate('/');
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    refunded: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-luxury-black">Welcome, {user?.name}</h1>
          <p className="text-luxury-gray font-sans text-sm mt-1">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-luxury-gray hover:text-red-400 transition-colors">
          <LogOut size={14} />
          Logout
        </button>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-sans text-left transition-colors ${activeTab === tab.id ? 'bg-rose-gold-50 text-rose-gold-600 border-l-2 border-rose-gold-500' : 'text-luxury-gray hover:bg-pink-50'}`}>
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'orders' && (
            <div>
              <h2 className="font-serif text-xl mb-5">Order History</h2>
              {!ordersData?.data?.length ? (
                <div className="text-center py-12">
                  <ShoppingBag size={48} className="text-pink-200 mx-auto mb-4" />
                  <p className="font-serif text-xl mb-2">No orders yet</p>
                  <Link to="/collections" className="btn-primary">Start Shopping</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {ordersData.data.map(order => (
                    <Link key={order.id} to={`/account/orders/${order.id}`}
                      className="flex items-center justify-between p-4 bg-white shadow-card hover:shadow-card-hover transition-shadow">
                      <div className="flex gap-4 items-center">
                        {order.first_item_image && (
                          <img src={order.first_item_image} alt="" className="w-12 h-12 object-cover bg-cream" />
                        )}
                        <div>
                          <p className="font-sans font-medium text-luxury-black text-sm">#{order.order_number}</p>
                          <p className="text-xs text-luxury-gray font-sans">{new Date(order.created_at).toLocaleDateString('en-IN')} · {order.item_count} item(s)</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-sans font-semibold text-luxury-black">₹{parseFloat(order.total).toLocaleString('en-IN')}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-sans ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                          {order.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h2 className="font-serif text-xl mb-5">My Profile</h2>
              <div className="bg-white shadow-card p-6">
                <div className="grid sm:grid-cols-2 gap-4 text-sm font-sans mb-2">
                  <div><p className="text-xs text-luxury-gray uppercase tracking-widest mb-1">Name</p><p className="text-luxury-black">{user?.name || '—'}</p></div>
                  <div><p className="text-xs text-luxury-gray uppercase tracking-widest mb-1">Email</p><p className="text-luxury-black">{user?.email || '—'}</p></div>
                  <div><p className="text-xs text-luxury-gray uppercase tracking-widest mb-1">Phone</p><p className="text-luxury-black">{user?.phone ? `+91 ${user.phone}` : '—'}</p></div>
                </div>
                <ChangePasswordForm />
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <h2 className="font-serif text-xl mb-5">Saved Addresses</h2>
              <p className="text-sm text-luxury-gray font-sans">Manage addresses during checkout.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
