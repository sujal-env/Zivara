import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, X } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '../store/cartStore';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function CartPage() {
  const { items, updateItem, removeItem, subtotal, appliedCoupon, getDiscountedTotal } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await api.post('/cart/apply-coupon', { code: couponCode });
      useCartStore.setState({ appliedCoupon: data.data });
      toast.success(`Coupon "${data.data.code}" applied!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const shipping = getDiscountedTotal() >= 1299 ? 0 : 99;
  const total = getDiscountedTotal() + shipping;
  const discount = subtotal - getDiscountedTotal();

  if (!items.length) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={64} className="text-pink-200 mx-auto mb-6" />
      <h1 className="font-serif text-3xl text-luxury-black mb-3">Your Bag is Empty</h1>
      <p className="text-luxury-gray font-sans mb-8">Start adding beautiful pieces to your cart</p>
      <Link to="/collections" className="btn-primary">Continue Shopping</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="section-title mb-8">Shopping Bag</h1>
      <div className="grid lg:grid-cols-3 gap-10">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const itemPrice = parseFloat(item.price) + parseFloat(item.price_adjustment || 0);
            return (
              <div key={item.id} className="flex gap-4 p-4 bg-white shadow-card">
                <Link to={`/product/${item.slug}`}>
                  <img src={item.image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200'}
                    alt={item.name} className="w-24 h-24 object-cover bg-cream flex-shrink-0" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.slug}`} className="font-serif text-luxury-black hover:text-rose-gold-500">
                    {item.name}
                  </Link>
                  {item.size && <p className="text-xs text-luxury-gray font-sans mt-0.5">Size: {item.size}</p>}
                  <p className="text-rose-gold-600 font-sans font-semibold mt-1">₹{itemPrice.toLocaleString('en-IN')}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200">
                      <button onClick={() => item.quantity > 1 ? updateItem(item.id, item.quantity - 1) : removeItem(item.id)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-pink-50"><Minus size={12} /></button>
                      <span className="w-10 text-center text-sm font-sans">{item.quantity}</span>
                      <button onClick={() => updateItem(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-pink-50"><Plus size={12} /></button>
                    </div>
                    <p className="font-sans font-semibold text-luxury-black">₹{(itemPrice * item.quantity).toLocaleString('en-IN')}</p>
                    <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-red-400 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow-card p-6 sticky top-28">
            <h2 className="font-serif text-xl mb-5">Order Summary</h2>

            {/* Coupon */}
            {!appliedCoupon ? (
              <div className="mb-5">
                <div className="flex gap-2">
                  <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code" className="input-field flex-1 text-xs" />
                  <button onClick={applyCoupon} disabled={couponLoading}
                    className="btn-outline py-2 px-4 text-xs whitespace-nowrap disabled:opacity-50">
                    Apply
                  </button>
                </div>
              </div>
            ) : (
              <div className="mb-5 flex items-center justify-between bg-green-50 border border-green-200 px-3 py-2">
                <div className="flex items-center gap-2">
                  <Tag size={14} className="text-green-600" />
                  <span className="text-xs font-sans font-medium text-green-700">{appliedCoupon.code}</span>
                </div>
                <button onClick={() => useCartStore.setState({ appliedCoupon: null })}
                  className="text-green-600 hover:text-red-400"><X size={14} /></button>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-3 text-sm font-sans border-t border-pink-100 pt-4">
              <div className="flex justify-between">
                <span className="text-luxury-gray">Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-luxury-gray">Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between border-t border-pink-100 pt-3 font-semibold">
                <span className="font-serif text-base">Total</span>
                <span className="font-serif text-xl">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Link to="/checkout" className="btn-primary w-full block text-center py-4 mt-6">
              Proceed to Checkout
            </Link>
            <Link to="/collections" className="block text-center text-xs text-luxury-gray font-sans mt-3 hover:text-rose-gold-500">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
