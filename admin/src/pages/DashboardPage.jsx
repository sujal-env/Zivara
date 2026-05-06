import { useQuery } from '@tanstack/react-query';
import { TrendingUp, ShoppingCart, Users, Package, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../lib/api';

function StatCard({ title, value, icon: Icon, color, sub }) {
  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-semibold text-luxury-black">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => api.get('/admin/analytics/overview').then(r => r.data.data),
  });

  const { data: salesData } = useQuery({
    queryKey: ['admin-sales'],
    queryFn: () => api.get('/admin/analytics/sales', { params: { period: 30 } }).then(r => r.data.data),
  });

  const { data: topProducts } = useQuery({
    queryKey: ['admin-top-products'],
    queryFn: () => api.get('/admin/analytics/top-products').then(r => r.data.data),
  });

  const fmt = (n) => n ? `₹${parseFloat(n).toLocaleString('en-IN')}` : '₹0';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-serif text-luxury-black">Dashboard</h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={fmt(overview?.revenue?.total)} icon={TrendingUp} color="bg-primary" sub={`${fmt(overview?.revenue?.monthly)} this month`} />
        <StatCard title="Total Orders" value={overview?.orders?.total?.toLocaleString() || '0'} icon={ShoppingCart} color="bg-blue-500" sub={`${overview?.orders?.monthly || 0} this month`} />
        <StatCard title="Customers" value={overview?.customers?.toLocaleString() || '0'} icon={Users} color="bg-green-500" />
        <StatCard title="Products" value={overview?.products?.total || '0'} icon={Package} color="bg-purple-500"
          sub={overview?.products?.low_stock > 0 ? <span className="text-amber-500 flex items-center gap-1"><AlertTriangle size={10} />{overview.products.low_stock} low stock</span> : null} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Sales chart */}
        <div className="card">
          <h2 className="text-lg font-serif mb-4">Revenue (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={salesData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => `₹${parseFloat(v).toLocaleString('en-IN')}`} labelFormatter={l => `Date: ${l}`} />
              <Line type="monotone" dataKey="revenue" stroke="#B76E79" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top products */}
        <div className="card">
          <h2 className="text-lg font-serif mb-4">Top Products</h2>
          <div className="space-y-3">
            {(topProducts || []).slice(0, 5).map((p, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-semibold text-gray-400 w-4">{i + 1}</span>
                  <p className="text-sm text-luxury-black truncate">{p.name}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-3">
                  <p className="text-xs font-semibold text-primary">₹{parseFloat(p.revenue).toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-400">{p.units_sold} sold</p>
                </div>
              </div>
            ))}
            {(!topProducts || topProducts.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-4">No sales data yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
