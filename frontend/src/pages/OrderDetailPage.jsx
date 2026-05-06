import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check, Circle, Truck, Package, Home, X } from 'lucide-react';
import api from '../lib/api';

const statusSteps = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
const icons = { confirmed: Package, processing: Package, shipped: Truck, out_for_delivery: Truck, delivered: Home };

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => api.get(`/orders/${orderId}`).then(r => r.data),
  });

  const order = data?.data;

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><div className="h-8 skeleton w-48 mx-auto rounded" /></div>;
  if (!order) return <div className="text-center py-16"><p className="font-serif text-xl">Order not found</p></div>;

  const currentStepIdx = statusSteps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/account" className="text-xs font-sans text-luxury-gray hover:text-rose-gold-500 mb-6 block">← Back to My Orders</Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl">Order #{order.order_number}</h1>
        <span className="text-xs font-sans text-luxury-gray">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
      </div>

      {/* Status Timeline */}
      {!isCancelled ? (
        <div className="bg-white shadow-card p-6 mb-6">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-100 z-0">
              <div className="h-full bg-rose-gold-500 transition-all duration-500"
                style={{ width: `${Math.max(0, (currentStepIdx / (statusSteps.length - 1)) * 100)}%` }} />
            </div>
            {statusSteps.map((s, i) => {
              const Icon = icons[s] || Circle;
              const done = i <= currentStepIdx;
              return (
                <div key={s} className="flex flex-col items-center z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${done ? 'bg-rose-gold-500 border-rose-gold-500 text-white' : 'bg-white border-gray-200 text-gray-300'}`}>
                    {done && i < currentStepIdx ? <Check size={14} /> : <Icon size={14} />}
                  </div>
                  <p className={`text-[10px] font-sans mt-2 text-center capitalize ${done ? 'text-rose-gold-500' : 'text-gray-300'}`}>{s.replace(/_/g,' ')}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 p-4 mb-6 flex items-center gap-3">
          <X size={18} className="text-red-400" />
          <div><p className="text-sm font-sans font-medium text-red-700">Order Cancelled</p>
            {order.cancel_reason && <p className="text-xs text-red-500 font-sans">{order.cancel_reason}</p>}
          </div>
        </div>
      )}

      {/* Items */}
      <div className="bg-white shadow-card p-6 mb-4">
        <h2 className="font-serif text-lg mb-4">Order Items</h2>
        <div className="space-y-4">
          {order.items?.map(item => (
            <div key={item.id} className="flex gap-3">
              <img src={item.product_image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=100'}
                alt={item.product_name} className="w-14 h-14 object-cover bg-cream" />
              <div className="flex-1">
                <p className="font-sans text-sm font-medium text-luxury-black">{item.product_name}</p>
                <p className="text-xs text-luxury-gray font-sans">Qty: {item.quantity}</p>
              </div>
              <p className="font-sans font-medium text-sm">₹{parseFloat(item.total_price).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-pink-100 pt-4 mt-4 space-y-2 text-sm font-sans">
          <div className="flex justify-between text-luxury-gray">
            <span>Subtotal</span><span>₹{parseFloat(order.subtotal).toLocaleString('en-IN')}</span>
          </div>
          {parseFloat(order.discount) > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span><span>-₹{parseFloat(order.discount).toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-luxury-gray">
            <span>Shipping</span><span>{parseFloat(order.shipping_cost) === 0 ? 'FREE' : `₹${order.shipping_cost}`}</span>
          </div>
          <div className="flex justify-between font-semibold border-t border-pink-100 pt-2">
            <span className="font-serif">Total</span>
            <span className="font-serif text-lg">₹{parseFloat(order.total).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="bg-white shadow-card p-5">
        <h3 className="font-serif text-base mb-3">Delivery Address</h3>
        <div className="text-sm font-sans text-luxury-gray">
          <p className="font-medium text-luxury-black">{order.shipping_address?.name}</p>
          <p>{order.shipping_address?.line1}</p>
          {order.shipping_address?.line2 && <p>{order.shipping_address.line2}</p>}
          <p>{order.shipping_address?.city}, {order.shipping_address?.state} - {order.shipping_address?.pincode}</p>
          <p>{order.shipping_address?.phone}</p>
        </div>
      </div>
    </div>
  );
}
