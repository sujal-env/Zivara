import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, Package, Truck, Home } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../lib/api';

export default function OrderSuccessPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');

  const { data } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => api.get(`/orders/${orderId}`).then(r => r.data),
    enabled: !!orderId,
  });

  const order = data?.data;

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', duration: 0.6 }}>
          <CheckCircle size={72} className="text-green-500 mx-auto mb-6" />
        </motion.div>
        <h1 className="font-serif text-4xl text-luxury-black mb-3">Order Placed!</h1>
        <p className="text-luxury-gray font-sans mb-2">Thank you for shopping with Zivara</p>
        {order && (
          <p className="text-rose-gold-500 font-sans font-medium mb-8">Order #{order.order_number}</p>
        )}

        <div className="flex justify-center gap-8 my-8 text-xs font-sans uppercase tracking-widest text-luxury-gray">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 bg-rose-gold-100 rounded-full flex items-center justify-center">
              <Package size={18} className="text-rose-gold-500" />
            </div>
            <span>Confirmed</span>
          </div>
          <div className="flex-1 h-px bg-rose-gold-200 self-center mt-[-16px]" />
          <div className="flex flex-col items-center gap-2 opacity-40">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <Truck size={18} className="text-gray-400" />
            </div>
            <span>Shipping</span>
          </div>
          <div className="flex-1 h-px bg-gray-200 self-center mt-[-16px]" />
          <div className="flex flex-col items-center gap-2 opacity-40">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <Home size={18} className="text-gray-400" />
            </div>
            <span>Delivered</span>
          </div>
        </div>

        <p className="text-sm text-luxury-gray font-sans mb-8">A confirmation email has been sent to your registered email address.</p>

        <div className="flex gap-3">
          {orderId && (
            <Link to={`/account/orders/${orderId}`} className="flex-1 btn-outline py-3">Track Order</Link>
          )}
          <Link to="/collections" className="flex-1 btn-primary py-3">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
