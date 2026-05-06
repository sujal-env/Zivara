import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function CouponsPage() {
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const { data } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => api.get('/admin/coupons').then(r => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: (d) => api.post('/admin/coupons', d),
    onSuccess: () => { toast.success('Coupon created'); qc.invalidateQueries(['admin-coupons']); setShowForm(false); reset(); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create coupon'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/coupons/${id}`),
    onSuccess: () => { toast.success('Coupon deactivated'); qc.invalidateQueries(['admin-coupons']); },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif">Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-1.5 text-xs">
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? 'Cancel' : 'New Coupon'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="font-medium text-gray-700 mb-4">Create Coupon</h2>
          <form onSubmit={handleSubmit(createMutation.mutate)} className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Code *</label>
              <input {...register('code', { required: true })} className="input uppercase" placeholder="SAVE20" style={{ textTransform: 'uppercase' }} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Type *</label>
              <select {...register('type', { required: true })} className="input">
                <option value="percent">Percentage</option>
                <option value="fixed">Fixed Amount</option>
                <option value="free_shipping">Free Shipping</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Value *</label>
              <input {...register('value', { required: true })} type="number" className="input" placeholder="e.g. 20 (for 20%)" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Min Order (₹)</label>
              <input {...register('min_order_amount')} type="number" className="input" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Max Discount (₹)</label>
              <input {...register('max_discount')} type="number" className="input" placeholder="No limit" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Usage Limit</label>
              <input {...register('usage_limit')} type="number" className="input" placeholder="Unlimited" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Valid From *</label>
              <input {...register('valid_from', { required: true })} type="datetime-local" className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Valid Until *</label>
              <input {...register('valid_until', { required: true })} type="datetime-local" className="input" />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
                {isSubmitting ? 'Creating...' : 'Create Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Code</th>
              <th className="table-th">Type</th>
              <th className="table-th">Value</th>
              <th className="table-th">Used / Limit</th>
              <th className="table-th">Valid Until</th>
              <th className="table-th">Status</th>
              <th className="table-th w-12">Del</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="table-td font-mono font-semibold text-primary">{c.code}</td>
                <td className="table-td text-xs capitalize">{c.type}</td>
                <td className="table-td font-medium">{c.type === 'percent' ? `${c.value}%` : `₹${c.value}`}</td>
                <td className="table-td text-sm">{c.used_count} / {c.usage_limit || '∞'}</td>
                <td className="table-td text-xs text-gray-500">{new Date(c.valid_until).toLocaleDateString('en-IN')}</td>
                <td className="table-td">
                  <span className={`badge ${c.is_active && new Date(c.valid_until) > new Date() ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {c.is_active && new Date(c.valid_until) > new Date() ? 'Active' : 'Expired'}
                  </span>
                </td>
                <td className="table-td">
                  <button onClick={() => { if(confirm('Deactivate coupon?')) deleteMutation.mutate(c.id); }}
                    className="btn-ghost p-1.5 text-red-400"><Trash2 size={13} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!data || !data.length) && <div className="text-center py-12 text-gray-400 text-sm">No coupons yet</div>}
      </div>
    </div>
  );
}
