import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, Upload, Edit2, Trash2, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Papa from 'papaparse';
import api from '../lib/api';

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const csvRef = useRef();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, page],
    queryFn: () => api.get('/admin/products', { params: { search, page, limit: 20 } }).then(r => r.data),
    keepPreviousData: true,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/products/${id}`),
    onSuccess: () => { toast.success('Product deactivated'); qc.invalidateQueries(['admin-products']); },
  });

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/admin/products/bulk-import', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(data.message);
      qc.invalidateQueries(['admin-products']);
    } catch (err) {
      toast.error('Import failed');
    }
    e.target.value = '';
  };

  const downloadTemplate = () => {
    const csv = Papa.unparse([{ name: 'Example Ring', price: 5999, compare_price: 7999, metal_type: 'Gold', gemstone: 'Diamond', stock_quantity: 10 }]);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'product_template.csv'; a.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif">Products</h1>
        <div className="flex gap-2">
          <button onClick={downloadTemplate} className="btn-ghost text-xs">CSV Template</button>
          <button onClick={() => csvRef.current?.click()} className="btn-ghost flex items-center gap-1.5 text-xs">
            <Upload size={14} /> Bulk Import
          </button>
          <input ref={csvRef} type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          <Link to="/products/add" className="btn-primary flex items-center gap-1.5 text-xs">
            <Plus size={14} /> Add Product
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products..." className="input pl-9" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Product</th>
              <th className="table-th">SKU</th>
              <th className="table-th">Price</th>
              <th className="table-th">Stock</th>
              <th className="table-th">Status</th>
              <th className="table-th w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              Array(8).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(6).fill(0).map((_, j) => (
                    <td key={j} className="table-td"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            )}
            {data?.data?.map(p => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors cursor-pointer group">
                <td className="table-td">
                  <Link to={`/products/view/${p.id}`} className="flex items-center gap-3">
                    <img src={p.primary_image || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=80'}
                      alt={p.name} className="w-10 h-10 object-cover bg-gray-100 rounded flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-luxury-black truncate max-w-[180px]">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.category_name || '—'}</p>
                    </div>
                  </Link>
                </td>
                <td className="table-td"><Link to={`/products/view/${p.id}`} className="font-mono text-xs text-gray-500 block">{p.sku}</Link></td>
                <td className="table-td"><Link to={`/products/view/${p.id}`} className="font-medium block">₹{parseFloat(p.price).toLocaleString('en-IN')}</Link></td>
                <td className="table-td">
                  <Link to={`/products/view/${p.id}`} className="block">
                    <span className={`flex items-center gap-1 text-xs ${p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0 ? 'text-amber-600' : p.stock_quantity === 0 ? 'text-red-500' : 'text-gray-700'}`}>
                      {p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0 && <AlertCircle size={12} />}
                      {p.stock_quantity}
                    </span>
                  </Link>
                </td>
                <td className="table-td">
                  <Link to={`/products/view/${p.id}`} className="block">
                    <span className={`badge ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </Link>
                </td>
                <td className="table-td">
                  <div className="flex gap-1">
                    <Link to={`/products/edit/${p.id}`} className="btn-ghost p-1.5" title="Edit product"><Edit2 size={14} /></Link>
                    <button onClick={() => { if(confirm('Deactivate this product?')) deleteMutation.mutate(p.id); }}
                      className="btn-ghost p-1.5 text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && data?.data?.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">No products found</div>
        )}
      </div>

      {/* Pagination */}
      {data?.pagination?.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-500 text-xs">{data.pagination.total} total products</p>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost p-1.5 disabled:opacity-40">
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 py-1.5 text-xs text-gray-600">Page {page} of {data.pagination.totalPages}</span>
            <button onClick={() => setPage(p => Math.min(data.pagination.totalPages, p + 1))} disabled={page === data.pagination.totalPages} className="btn-ghost p-1.5 disabled:opacity-40">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
