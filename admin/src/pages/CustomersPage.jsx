import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import api from '../lib/api';

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, page],
    queryFn: () => api.get('/admin/customers', { params: { search, page } }).then(r => r.data),
    keepPreviousData: true,
  });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-serif">Customers</h1>
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="input pl-9" />
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Customer</th>
              <th className="table-th">Phone</th>
              <th className="table-th">Orders</th>
              <th className="table-th">Total Spent</th>
              <th className="table-th">Status</th>
              <th className="table-th">Joined</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && Array(8).fill(0).map((_, i) => (
              <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j} className="table-td"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>
            ))}
            {data?.data?.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="table-td">
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.email}</p>
                </td>
                <td className="table-td text-sm text-gray-600">{c.phone || '—'}</td>
                <td className="table-td font-medium">{c.order_count}</td>
                <td className="table-td font-medium">₹{parseFloat(c.total_spent).toLocaleString('en-IN')}</td>
                <td className="table-td">
                  <span className={`badge ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{c.is_active ? 'Active' : 'Inactive'}</span>
                </td>
                <td className="table-td text-xs text-gray-500">{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && !data?.data?.length && <div className="text-center py-12 text-gray-400 text-sm">No customers found</div>}
      </div>
    </div>
  );
}
