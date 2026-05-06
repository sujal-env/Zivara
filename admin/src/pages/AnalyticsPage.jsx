import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../lib/api';

const COLORS = ['#B76E79', '#F4C2C2', '#D4AF37', '#6B7280', '#34D399'];

export default function AnalyticsPage() {
  const { data: sales30 } = useQuery({
    queryKey: ['analytics-sales-30'],
    queryFn: () => api.get('/admin/analytics/sales', { params: { period: 30 } }).then(r => r.data.data),
  });

  const { data: sales90 } = useQuery({
    queryKey: ['analytics-sales-90'],
    queryFn: () => api.get('/admin/analytics/sales', { params: { period: 90 } }).then(r => r.data.data),
  });

  const { data: topProducts } = useQuery({
    queryKey: ['analytics-top-products'],
    queryFn: () => api.get('/admin/analytics/top-products').then(r => r.data.data),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-serif">Analytics</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue trend 30 days */}
        <div className="card">
          <h2 className="text-lg font-serif mb-4">Daily Revenue (30 Days)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={sales30 || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`₹${parseFloat(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#B76E79" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Orders trend 30 days */}
        <div className="card">
          <h2 className="text-lg font-serif mb-4">Daily Orders (30 Days)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={sales30 || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [v, 'Orders']} />
              <Bar dataKey="orders" fill="#B76E79" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top products pie */}
        <div className="card">
          <h2 className="text-lg font-serif mb-4">Revenue by Product</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={(topProducts || []).slice(0, 5)} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name.substring(0,15)}... ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {(topProducts || []).slice(0, 5).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => `₹${parseFloat(v).toLocaleString('en-IN')}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue trend 90 days */}
        <div className="card">
          <h2 className="text-lg font-serif mb-4">Revenue Trend (90 Days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={sales90 || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d?.slice(5)} interval={9} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`₹${parseFloat(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
