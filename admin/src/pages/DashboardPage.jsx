import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp, ShoppingCart, Users, Package, AlertTriangle,
  IndianRupee, ArrowUpRight, ArrowDownRight, BarChart2,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
  Area, AreaChart, Legend,
} from 'recharts';
import api from '../lib/api';

const fmt = (n) => n ? `₹${parseFloat(n).toLocaleString('en-IN')}` : '₹0';
const fmtShort = (n) => {
  const v = parseFloat(n) || 0;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}k`;
  return `₹${v.toFixed(0)}`;
};

const STATUS_COLORS = {
  pending: '#F59E0B',
  processing: '#3B82F6',
  confirmed: '#6366F1',
  shipped: '#8B5CF6',
  delivered: '#10B981',
  cancelled: '#EF4444',
  returned: '#6B7280',
};

const PIE_COLORS = ['#B76E79', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6366F1'];

function KpiCard({ title, value, sub, icon: Icon, iconBg, trend, trendLabel }) {
  const isUp = trend > 0;
  const isDown = trend < 0;
  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon size={18} className="text-white" />
        </div>
        {trend !== undefined && (
          <span className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full
            ${isUp ? 'bg-green-50 text-green-600' : isDown ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-500'}`}>
            {isUp ? <ArrowUpRight size={12} /> : isDown ? <ArrowDownRight size={12} /> : null}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-semibold text-luxury-black">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{title}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        {trendLabel && <p className="text-xs text-gray-400 mt-0.5">{trendLabel}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-lg px-3 py-2">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name === 'revenue' ? fmt(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [period, setPeriod] = useState(30);

  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => api.get('/admin/analytics/overview').then(r => r.data.data),
  });

  const { data: salesData } = useQuery({
    queryKey: ['admin-sales', period],
    queryFn: () => api.get('/admin/analytics/sales', { params: { period } }).then(r => r.data.data),
  });

  const { data: topProducts } = useQuery({
    queryKey: ['admin-top-products'],
    queryFn: () => api.get('/admin/analytics/top-products').then(r => r.data.data),
  });

  const { data: orderStatus } = useQuery({
    queryKey: ['admin-orders-by-status'],
    queryFn: () => api.get('/admin/analytics/orders-by-status').then(r => r.data.data),
  });

  const { data: categoryRevenue } = useQuery({
    queryKey: ['admin-revenue-by-category'],
    queryFn: () => api.get('/admin/analytics/revenue-by-category').then(r => r.data.data),
  });

  const { data: inventory } = useQuery({
    queryKey: ['admin-inventory-health'],
    queryFn: () => api.get('/admin/analytics/inventory-health').then(r => r.data.data),
  });

  const maxRevenue = Math.max(...(topProducts || []).map(p => parseFloat(p.revenue) || 0), 1);
  const avgOrderValue = overview?.orders?.total > 0
    ? parseFloat(overview?.revenue?.total || 0) / overview.orders.total
    : 0;

  const pieData = (orderStatus || []).map(s => ({
    name: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    value: parseInt(s.count),
  }));

  const categoryData = (categoryRevenue || [])
    .filter(c => parseFloat(c.revenue) > 0)
    .map(c => ({ ...c, revenue: parseFloat(c.revenue) }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif text-luxury-black">Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">Welcome back — here's what's happening with Zivara</p>
        </div>
        <div className="text-xs text-gray-400 bg-white border border-gray-100 rounded-lg px-3 py-1.5">
          {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Total Revenue"
          value={fmtShort(overview?.revenue?.total)}
          sub={`${fmt(overview?.revenue?.monthly)} this month`}
          icon={IndianRupee}
          iconBg="bg-primary"
        />
        <KpiCard
          title="Total Orders"
          value={overview?.orders?.total?.toLocaleString() || '0'}
          sub={`${overview?.orders?.monthly || 0} this month`}
          icon={ShoppingCart}
          iconBg="bg-blue-500"
        />
        <KpiCard
          title="Avg Order Value"
          value={fmtShort(avgOrderValue)}
          sub="per paid order"
          icon={TrendingUp}
          iconBg="bg-indigo-500"
        />
        <KpiCard
          title="Customers"
          value={overview?.customers?.toLocaleString() || '0'}
          sub="registered accounts"
          icon={Users}
          iconBg="bg-green-500"
        />
        <KpiCard
          title="Active Products"
          value={overview?.products?.total || '0'}
          sub="in catalogue"
          icon={Package}
          iconBg="bg-purple-500"
        />
        <KpiCard
          title="Low Stock"
          value={overview?.products?.low_stock || '0'}
          sub="products need restock"
          icon={AlertTriangle}
          iconBg={overview?.products?.low_stock > 0 ? 'bg-amber-500' : 'bg-gray-400'}
        />
      </div>

      {/* Revenue Chart + Order Status */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue trend */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-luxury-black">Revenue Trend</h2>
              <p className="text-xs text-gray-400">Total sales over time</p>
            </div>
            <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
              {[{ label: '7D', value: 7 }, { label: '30D', value: 30 }, { label: '12M', value: 365 }].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setPeriod(opt.value)}
                  className={`text-xs px-3 py-1.5 rounded-md transition-all font-medium ${
                    period === opt.value ? 'bg-white text-luxury-black shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={salesData || []}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#B76E79" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#B76E79" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={fmtShort} width={50} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#B76E79" strokeWidth={2} fill="url(#revenueGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status donut */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-luxury-black">Order Status</h2>
            <p className="text-xs text-gray-400">Breakdown by status</p>
          </div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.name.toLowerCase()] || PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: STATUS_COLORS[entry.name.toLowerCase()] || PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-gray-600">{entry.name}</span>
                    </div>
                    <span className="font-semibold text-luxury-black">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No orders yet</p>
          )}
        </div>
      </div>

      {/* Top Products + Inventory Health */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Top Products */}
        <div className="card lg:col-span-3">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-luxury-black">Top Products</h2>
            <p className="text-xs text-gray-400">Ranked by revenue generated</p>
          </div>
          <div className="space-y-3">
            {(topProducts || []).slice(0, 8).map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-300 w-5 text-center">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm text-luxury-black truncate font-medium">{p.name}</p>
                    <div className="text-right ml-3 flex-shrink-0">
                      <p className="text-xs font-semibold text-primary">{fmt(p.revenue)}</p>
                      <p className="text-xs text-gray-400">{p.units_sold} sold</p>
                    </div>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full"
                      style={{ width: `${(parseFloat(p.revenue) / maxRevenue) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {(!topProducts || topProducts.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-6">No sales data yet</p>
            )}
          </div>
        </div>

        {/* Inventory Health */}
        <div className="card lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-luxury-black">Inventory Health</h2>
            <p className="text-xs text-gray-400">Stock status overview</p>
          </div>
          {/* Summary pills */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center bg-red-50 rounded-lg py-2">
              <p className="text-lg font-bold text-red-500">{inventory?.counts?.out_of_stock || 0}</p>
              <p className="text-xs text-red-400">Out of Stock</p>
            </div>
            <div className="text-center bg-amber-50 rounded-lg py-2">
              <p className="text-lg font-bold text-amber-500">{inventory?.counts?.low_stock || 0}</p>
              <p className="text-xs text-amber-400">Low Stock</p>
            </div>
            <div className="text-center bg-green-50 rounded-lg py-2">
              <p className="text-lg font-bold text-green-500">{inventory?.counts?.healthy || 0}</p>
              <p className="text-xs text-green-400">Healthy</p>
            </div>
          </div>
          {/* At-risk products */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Needs Attention</p>
            {(inventory?.products || []).length > 0 ? (
              inventory.products.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                  <p className="text-xs text-luxury-black truncate flex-1">{p.name}</p>
                  <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0
                    ${p.status === 'out' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                    {p.status === 'out' ? 'Out' : `${p.stock_quantity} left`}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-green-500 text-center py-3">All products well stocked ✓</p>
            )}
          </div>
        </div>
      </div>

      {/* Revenue by Category + Quick Stats */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue by Category */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-luxury-black">Revenue by Category</h2>
            <p className="text-xs text-gray-400">Which categories drive the most sales</p>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={fmtShort} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#6B7280' }} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" fill="#B76E79" radius={[0, 4, 4, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">No category sales data yet</p>
          )}
        </div>

        {/* Quick Stats */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-luxury-black">Business Snapshot</h2>
            <p className="text-xs text-gray-400">Key metrics at a glance</p>
          </div>
          <div className="space-y-4">
            {[
              {
                label: 'Average Order Value',
                value: fmt(avgOrderValue),
                sub: 'across all paid orders',
                bar: null,
                icon: '💰',
              },
              {
                label: 'Revenue This Month',
                value: fmt(overview?.revenue?.monthly),
                sub: `of ${fmt(overview?.revenue?.total)} total`,
                bar: overview?.revenue?.total > 0
                  ? (parseFloat(overview?.revenue?.monthly || 0) / parseFloat(overview?.revenue?.total)) * 100
                  : 0,
                icon: '📈',
              },
              {
                label: 'Orders This Month',
                value: overview?.orders?.monthly || 0,
                sub: `of ${overview?.orders?.total || 0} total orders`,
                bar: overview?.orders?.total > 0
                  ? ((overview?.orders?.monthly || 0) / overview.orders.total) * 100
                  : 0,
                icon: '🛍️',
              },
              {
                label: 'Catalogue Size',
                value: `${overview?.products?.total || 0} products`,
                sub: `${overview?.products?.low_stock || 0} need restocking`,
                bar: overview?.products?.total > 0
                  ? (((overview?.products?.total || 0) - (overview?.products?.low_stock || 0)) / overview.products.total) * 100
                  : 100,
                icon: '💎',
              },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-xl flex-shrink-0">{item.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="text-xs text-gray-500">{item.label}</p>
                    <p className="text-sm font-semibold text-luxury-black">{item.value}</p>
                  </div>
                  {item.bar !== null && (
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-0.5">
                      <div className="h-full bg-primary/70 rounded-full" style={{ width: `${Math.min(item.bar, 100)}%` }} />
                    </div>
                  )}
                  <p className="text-xs text-gray-400">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
