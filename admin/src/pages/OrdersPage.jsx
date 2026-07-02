import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Eye, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

const STATUS_OPTIONS = ['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','refunded'];
const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  out_for_delivery: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
  refunded: 'bg-gray-100 text-gray-500',
};

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const qc = useQueryClient();

  const { data: orderItemsData, isLoading: itemsLoading } = useQuery({
    queryKey: ['admin-order-items', selectedOrder?.id],
    queryFn: () => api.get(`/admin/orders/${selectedOrder.id}/items`).then(r => r.data),
    enabled: !!selectedOrder?.id,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', search, statusFilter, dateFilter, minPrice, maxPrice, page],
    queryFn: () => api.get('/admin/orders', { params: { search, status: statusFilter, date: dateFilter, min_price: minPrice, max_price: maxPrice, page, limit: 20 } }).then(r => r.data),
    keepPreviousData: true,
  });

  const updateMutation = useMutation({
    mutationFn: ({ orderId, status, note, tracking_number, tracking_url }) => api.patch(`/admin/orders/${orderId}/status`, { status, note, tracking_number, tracking_url }),
    onSuccess: () => { toast.success('Order status updated'); qc.invalidateQueries(['admin-orders']); setSelectedOrder(null); },
  });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-serif">Orders</h1>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order # or customer..." className="input pl-9 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input w-40 text-sm">
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={dateFilter} onChange={e => { setDateFilter(e.target.value); setPage(1); }} className="input w-36 text-sm">
          <option value="">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="3months">Last 3 Months</option>
        </select>
        <div className="flex items-center gap-1">
          <input value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1); }} placeholder="Min ₹" type="number" min="0" className="input w-24 text-sm" />
          <span className="text-gray-400 text-sm">–</span>
          <input value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1); }} placeholder="Max ₹" type="number" min="0" className="input w-24 text-sm" />
        </div>
        {(statusFilter || dateFilter || minPrice || maxPrice) && (
          <button onClick={() => { setStatusFilter(''); setDateFilter(''); setMinPrice(''); setMaxPrice(''); setPage(1); }} className="btn-ghost text-xs px-3">Clear filters</button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Order</th>
              <th className="table-th">Customer</th>
              <th className="table-th">Date</th>
              <th className="table-th">Total</th>
              <th className="table-th">Payment</th>
              <th className="table-th">Status</th>
              <th className="table-th w-16">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && Array(6).fill(0).map((_, i) => (
              <tr key={i}>{Array(7).fill(0).map((_, j) => <td key={j} className="table-td"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>
            ))}
            {data?.data?.map(order => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="table-td font-mono text-xs font-medium">#{order.order_number}</td>
                <td className="table-td">
                  <p className="text-sm font-medium text-luxury-black">{order.customer_name}</p>
                  <p className="text-xs text-gray-400">{order.customer_email}</p>
                </td>
                <td className="table-td text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                <td className="table-td font-medium">₹{parseFloat(order.total).toLocaleString('en-IN')}</td>
                <td className="table-td">
                  <span className={`badge text-xs ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : order.payment_status === 'failed' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                    {order.payment_status}
                  </span>
                </td>
                <td className="table-td">
                  <span className={`badge ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>{order.status}</span>
                </td>
                <td className="table-td">
                  <button onClick={() => { setSelectedOrder(order); setNewStatus(order.status); setNote(''); setTrackingNumber(order.tracking_number || ''); setTrackingUrl(order.tracking_url || ''); }}
                    className="btn-ghost p-1.5"><Eye size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && !data?.data?.length && (
          <div className="text-center py-12 text-gray-400 text-sm">No orders found</div>
        )}
      </div>

      {/* Order Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl">Order #{selectedOrder.order_number}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="text-sm font-sans grid grid-cols-2 gap-x-6 gap-y-1.5">
              <p><span className="text-gray-500">Customer:</span> {selectedOrder.customer_name}</p>
              <p><span className="text-gray-500">Email:</span> {selectedOrder.customer_email}</p>
              <p><span className="text-gray-500">Total:</span> ₹{parseFloat(selectedOrder.total).toLocaleString('en-IN')}</p>
              <p><span className="text-gray-500">Payment:</span> {selectedOrder.payment_status}</p>
              <p><span className="text-gray-500">Method:</span> {selectedOrder.payment_method || '—'}</p>
              <p><span className="text-gray-500">Date:</span> {new Date(selectedOrder.created_at).toLocaleDateString('en-IN')}</p>
            </div>

            {/* Shipping Address */}
            {selectedOrder.shipping_address && (() => {
              const a = typeof selectedOrder.shipping_address === 'string'
                ? JSON.parse(selectedOrder.shipping_address)
                : selectedOrder.shipping_address;
              return (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1.5">Ship To</p>
                  <p className="font-medium text-luxury-black">{a.name || selectedOrder.customer_name}</p>
                  {a.phone && <p className="text-gray-600">{a.phone}</p>}
                  <p className="text-gray-700">{[a.line1, a.line2].filter(Boolean).join(', ')}</p>
                  <p className="text-gray-700">{[a.city, a.state, a.pincode].filter(Boolean).join(', ')}</p>
                  {a.country && <p className="text-gray-500">{a.country}</p>}
                </div>
              );
            })()}

            {/* Order Items */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Package size={15} /> Items Ordered
              </h4>
              {itemsLoading ? (
                <div className="space-y-2">{Array(2).fill(0).map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 text-xs text-gray-500 font-medium">Product</th>
                      <th className="text-center py-2 text-xs text-gray-500 font-medium w-16">Qty</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium w-24">Unit Price</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium w-24">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderItemsData?.data?.items?.map(item => (
                      <tr key={item.id} className="border-b border-gray-50">
                        <td className="py-2.5 flex items-center gap-3">
                          {item.product_image ? (
                            <img src={item.product_image} alt={item.product_name} className="w-10 h-10 object-cover rounded" />
                          ) : (
                            <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                              <Package size={14} className="text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-luxury-black leading-tight">{item.product_name}</p>
                            <p className="text-xs text-gray-400">{item.sku}</p>
                          </div>
                        </td>
                        <td className="py-2.5 text-center font-semibold">{item.quantity}</td>
                        <td className="py-2.5 text-right text-gray-600">₹{parseFloat(item.unit_price).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 text-right font-semibold">₹{parseFloat(item.total_price).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="space-y-3 border-t pt-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Update Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="input text-sm">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Tracking Number</label>
                  <input value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} className="input text-sm" placeholder="e.g., IN12345678" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Tracking URL</label>
                  <input value={trackingUrl} onChange={e => setTrackingUrl(e.target.value)} className="input text-sm" placeholder="https://track..." />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Note (optional)</label>
                <input value={note} onChange={e => setNote(e.target.value)} className="input text-sm" placeholder="Internal note about this update" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setSelectedOrder(null)} className="btn-ghost flex-1">Cancel</button>
              <button onClick={() => updateMutation.mutate({ orderId: selectedOrder.id, status: newStatus, note, tracking_number: trackingNumber, tracking_url: trackingUrl })}
                disabled={updateMutation.isPending} className="btn-primary flex-1">
                {updateMutation.isPending ? 'Updating...' : 'Update Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
