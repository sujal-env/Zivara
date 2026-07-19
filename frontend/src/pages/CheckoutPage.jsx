import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { Check, CreditCard, Smartphone, Tag, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

const STEPS = ['Address', 'Payment', 'Review'];

const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export default function CheckoutPage() {
  const [step, setStep] = useState(0);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { items, subtotal, appliedCoupon, clearLocalCart, getDiscountedTotal } = useCartStore();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    defaultValues: { phone: user?.phone || '' }
  });
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const watchedPincode = watch('pincode');

  useEffect(() => {
    const pin = watchedPincode?.trim();
    if (!pin || pin.length !== 6 || !/^\d{6}$/.test(pin)) return;

    let cancelled = false;
    setPincodeLoading(true);
    fetch(`https://api.postalpincode.in/pincode/${pin}`)
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        const postOffice = data?.[0]?.PostOffice?.[0];
        if (postOffice) {
          setValue('city', postOffice.District, { shouldValidate: true });
          setValue('state', postOffice.State, { shouldValidate: true });
        } else {
          toast.error('Pincode not found. Please enter city and state manually.');
        }
      })
      .catch(() => { if (!cancelled) toast.error('Could not fetch pincode details.'); })
      .finally(() => { if (!cancelled) setPincodeLoading(false); });

    return () => { cancelled = true; };
  }, [watchedPincode, setValue]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await api.post('/cart/apply-coupon', { code: couponCode });
      useCartStore.setState({ appliedCoupon: data.data });
      toast.success(`Coupon "${data.data.code}" applied!`);
      setCouponCode('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => useCartStore.setState({ appliedCoupon: null });

  const { data: addressData, refetch } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get('/users/me/addresses').then(r => r.data),
  });

  useEffect(() => {
    if (addressData && !addressData.data?.length) {
      setShowAddressForm(true);
    }
  }, [addressData]);

  const addresses = addressData?.data || [];

  const addAddress = async (formData) => {
    try {
      const res = await api.post('/users/me/addresses', { ...formData, is_default: true });
      const newId = res.data.data?.id;
      await refetch();
      if (newId) setSelectedAddressId(newId);
      setShowAddressForm(false);
      reset();
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const placeOrder = async () => {
    if (!selectedAddressId) return toast.error('Please select a delivery address');
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        address_id: selectedAddressId,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon?.code,
      });

      const { order, razorpayOrder, razorpayKeyId } = data.data;

      if (paymentMethod === 'cod') {
        clearLocalCart();
        navigate(`/order-success?orderId=${order.id}`);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) {
        setLoading(false);
        return toast.error('Payment gateway failed to load');
      }

      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: 'INR',
        name: 'Zivara Jewellery',
        description: `Order #${order.order_number}`,
        order_id: razorpayOrder.id,
        prefill: { name: user?.name, email: user?.email, contact: user?.phone },
        theme: { color: '#B76E79' },
        handler: async (response) => {
          try {
            await api.post('/orders/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: order.id,
            });
            clearLocalCart();
            navigate(`/order-success?orderId=${order.id}`);
          } catch {
            setLoading(false);
            toast.error('Payment verification failed. Contact support.');
          }
        },
        modal: { ondismiss: () => { setLoading(false); toast('Payment cancelled'); } },
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) return (
    <div className="text-center py-20">
      <p className="font-serif text-2xl mb-4">Your cart is empty</p>
      <a href="/collections" className="btn-primary">Shop Now</a>
    </div>
  );

  const shipping = subtotal >= 1299 ? 0 : 99;
  const discountedSubtotal = getDiscountedTotal();
  const discount = subtotal - discountedSubtotal;
  const total = discountedSubtotal + shipping;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Steps */}
      <div className="flex items-center justify-center gap-0 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`flex items-center gap-2 px-4 py-2 text-xs font-sans uppercase tracking-wider transition-colors ${i <= step ? 'text-rose-gold-500' : 'text-gray-300'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 transition-colors ${i < step ? 'bg-rose-gold-500 border-rose-gold-500 text-white' : i === step ? 'border-rose-gold-500 text-rose-gold-500' : 'border-gray-200 text-gray-300'}`}>
                {i < step ? <Check size={12} /> : i + 1}
              </div>
              {s}
            </div>
            {i < STEPS.length - 1 && <div className={`w-8 h-px ${i < step ? 'bg-rose-gold-500' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Main */}
        <div className="lg:col-span-2">
          {step === 0 && (
            <div>
              <h2 className="font-serif text-xl mb-5">Delivery Address</h2>
              {addresses.map(addr => (
                <label key={addr.id} className={`flex items-start gap-4 p-4 border-2 cursor-pointer mb-3 transition-colors ${selectedAddressId === addr.id ? 'border-rose-gold-500 bg-rose-gold-50' : 'border-gray-200 hover:border-rose-gold-200'}`}>
                  <input type="radio" name="address" value={addr.id} onChange={() => setSelectedAddressId(addr.id)} className="mt-1 accent-rose-gold-500" />
                  <div className="font-sans text-sm">
                    <p className="font-medium text-luxury-black">{addr.name} · {addr.label}</p>
                    <p className="text-luxury-gray">{addr.line1}, {addr.line2 && `${addr.line2}, `}{addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="text-luxury-gray">{addr.phone}</p>
                  </div>
                </label>
              ))}

              <button type="button" onClick={() => setShowAddressForm(v => !v)}
                className="text-sm font-sans text-rose-gold-500 hover:underline mb-4 mt-4 block">
                {showAddressForm ? '− Hide Form' : '+ Add New Address'}
              </button>
              {showAddressForm && (
                <form onSubmit={handleSubmit(addAddress)} className="grid grid-cols-2 gap-3 mt-2">
                  <input {...register('name', { required: true })} placeholder="Full Name *" className="input-field col-span-2" />

                  {/* Phone pre-filled from account */}
                  <input
                    {...register('phone', { required: true })}
                    placeholder="Phone Number *"
                    className="input-field"
                    defaultValue={user?.phone || ''}
                  />
                  {/* Alternate phone — optional */}
                  <input {...register('alternate_phone')} placeholder="Alternate Phone (optional)" className="input-field" />

                  {/* Pincode with auto-fetch */}
                  <div className="relative col-span-2">
                    <input
                      {...register('pincode', { required: true, pattern: /^\d{6}$/ })}
                      placeholder="Pincode *"
                      maxLength={6}
                      className="input-field w-full pr-8"
                    />
                    {pincodeLoading && (
                      <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-rose-gold-400" />
                    )}
                  </div>

                  <input {...register('line1', { required: true })} placeholder="Address Line 1 *" className="input-field col-span-2" />
                  <input {...register('line2')} placeholder="Address Line 2 (optional)" className="input-field col-span-2" />

                  {/* City/District and State — auto-filled from pincode, still editable */}
                  <input
                    {...register('city', { required: true })}
                    placeholder="District / City *"
                    className={`input-field ${pincodeLoading ? 'bg-gray-50 text-luxury-gray' : ''}`}
                  />
                  <input
                    {...register('state', { required: true })}
                    placeholder="State *"
                    className={`input-field ${pincodeLoading ? 'bg-gray-50 text-luxury-gray' : ''}`}
                  />

                  <button type="submit" className="btn-primary col-span-2 py-3">Save Address</button>
                </form>
              )}

              <button onClick={() => { if (!selectedAddressId) return toast.error('Select address'); setStep(1); }}
                className="btn-primary w-full mt-6 py-4">Continue to Payment</button>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-serif text-xl mb-5">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { value: 'razorpay', label: 'Online Payment', desc: 'UPI, Cards, Net Banking, GPay, PhonePe, Paytm', icon: Smartphone },
                ].map(pm => (
                  <label key={pm.value} className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${paymentMethod === pm.value ? 'border-rose-gold-500 bg-rose-gold-50' : 'border-gray-200 hover:border-rose-gold-200'}`}>
                    <input type="radio" name="payment" value={pm.value} checked={paymentMethod === pm.value} onChange={() => setPaymentMethod(pm.value)} className="mt-1 accent-rose-gold-500" />
                    <pm.icon size={20} className="text-rose-gold-500 flex-shrink-0 mt-0.5" />
                    <div className="font-sans text-sm">
                      <p className="font-medium text-luxury-black">{pm.label}</p>
                      <p className="text-luxury-gray text-xs">{pm.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(0)} className="btn-outline flex-1 py-3">Back</button>
                <button onClick={() => setStep(2)} className="btn-primary flex-1 py-3">Review Order</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-serif text-xl mb-5">Review Your Order</h2>
              <div className="space-y-3 mb-6">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <img src={item.image} alt={item.name} className="w-14 h-14 object-cover bg-cream" />
                    <div className="flex-1 font-sans text-sm">
                      <p className="text-luxury-black">{item.name}</p>
                      <p className="text-luxury-gray">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-sans font-medium">₹{((parseFloat(item.price) + parseFloat(item.price_adjustment||0)) * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-outline flex-1 py-3">Back</button>
                <button onClick={placeOrder} disabled={loading}
                  className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                  <CreditCard size={16} />
                  {loading ? 'Placing...' : 'Pay Now'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow-card p-5 sticky top-28">
            <h3 className="font-serif text-lg mb-4">Summary</h3>

            {/* Coupon input */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3 py-2 mb-4">
                <div className="flex items-center gap-2">
                  <Tag size={14} className="text-green-600" />
                  <span className="font-sans text-xs font-semibold text-green-700 tracking-wider">{appliedCoupon.code}</span>
                  <span className="font-sans text-xs text-green-600">applied</span>
                </div>
                <button onClick={removeCoupon} className="text-green-500 hover:text-green-700 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2 mb-4">
                <input
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                  placeholder="Coupon code"
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 font-sans text-xs focus:outline-none focus:border-rose-gold-400 uppercase tracking-wider"
                />
                <button
                  onClick={applyCoupon}
                  disabled={couponLoading || !couponCode.trim()}
                  className="px-3 py-2 bg-luxury-black text-white font-sans text-xs rounded-xl hover:bg-luxury-charcoal transition-colors disabled:opacity-40"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}

            <div className="space-y-2 text-sm font-sans">
              <div className="flex justify-between text-luxury-gray"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600"><span>Discount</span><span>− ₹{discount.toLocaleString('en-IN')}</span></div>
              )}
              <div className="flex justify-between text-luxury-gray"><span>Shipping</span><span>{shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${shipping}`}</span></div>
              <div className="flex justify-between border-t border-pink-100 pt-2 font-semibold">
                <span className="font-serif">Total</span>
                <span className="font-serif text-lg">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
