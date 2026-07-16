import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit2, AlertCircle } from 'lucide-react';
import api from '../lib/api';

export default function ProductViewPage() {
  const { id } = useParams();

  const { data: product, isLoading } = useQuery({
    queryKey: ['admin-product-view', id],
    queryFn: () => api.get(`/admin/products/${id}`).then(r => r.data.data),
    staleTime: 0,
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-6 w-32 bg-gray-100 rounded" />
        <div className="h-64 bg-gray-100 rounded-xl" />
      </div>
    );
  }

  if (!product) {
    return <div className="text-center py-20 text-gray-400">Product not found.</div>;
  }

  const price = parseFloat(product.price);
  const compare = parseFloat(product.compare_price);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/products" className="text-gray-400 hover:text-gray-700 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-xl font-serif text-luxury-black truncate">{product.name}</h1>
        </div>
        <Link to={`/products/edit/${id}`} className="btn-primary flex items-center gap-1.5 text-xs flex-shrink-0">
          <Edit2 size={13} /> Edit Product
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Images */}
        <div className="space-y-3">
          {product.images?.length > 0 ? (
            <>
              <img
                src={product.images[0].url}
                alt={product.name}
                className="w-full aspect-square object-cover rounded-xl bg-gray-100"
              />
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.slice(1).map((img, i) => (
                    <img key={i} src={img.url} alt="" className="aspect-square object-cover rounded-lg bg-gray-100" />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="w-full aspect-square bg-gray-100 rounded-xl flex items-center justify-center text-gray-300 text-sm">
              No images
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          {/* Price & status */}
          <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-3 shadow-sm">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-serif text-luxury-black">₹{price.toLocaleString('en-IN')}</span>
              {compare > price && (
                <span className="text-sm text-gray-400 line-through">₹{compare.toLocaleString('en-IN')}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={`badge ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {product.is_active ? 'Active' : 'Inactive'}
              </span>
              {product.is_featured && <span className="badge bg-yellow-100 text-yellow-700">Featured</span>}
              {product.is_new_arrival && <span className="badge bg-blue-100 text-blue-700">New Arrival</span>}
              {product.is_bestseller && <span className="badge bg-red-100 text-red-700">Bestseller</span>}
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              {product.stock_quantity <= (product.low_stock_threshold ?? 5) && product.stock_quantity > 0 && (
                <AlertCircle size={14} className="text-amber-500" />
              )}
              <span className={
                product.stock_quantity === 0 ? 'text-red-500 font-medium' :
                product.stock_quantity <= (product.low_stock_threshold ?? 5) ? 'text-amber-600 font-medium' :
                'text-gray-700'
              }>
                {product.stock_quantity} in stock
              </span>
            </div>
          </div>

          {/* Info grid */}
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">Product Info</p>
            <div className="space-y-2.5">
              {[
                ['SKU', product.sku],
                ['Category', product.category_name],
                ['Metal Type', product.metal_type],
                ['Metal Purity', product.metal_purity],
                ['Gemstone', product.gemstone],
                ['Weight', product.weight_grams && `${product.weight_grams}g`],
                ['Style', product.product_style],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm border-b border-gray-50 pb-2 last:border-0 last:pb-0">
                  <span className="text-gray-400 text-xs uppercase tracking-wider">{label}</span>
                  <span className="text-luxury-black font-medium text-right">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          {(product.short_description || product.description) && (
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm space-y-2">
              {product.short_description && (
                <p className="text-sm italic text-gray-500">{product.short_description}</p>
              )}
              {product.description && (
                <p className="text-sm text-gray-700 leading-relaxed">{product.description}</p>
              )}
            </div>
          )}

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {(Array.isArray(product.tags) ? product.tags : product.tags.split(',')).map(t => (
                <span key={t} className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-medium">
                  {t.trim()}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Variants */}
      {product.variants?.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-3">Variants</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left pb-2 text-xs text-gray-400 font-medium uppercase tracking-wider">Size</th>
                  <th className="text-left pb-2 text-xs text-gray-400 font-medium uppercase tracking-wider">Color</th>
                  <th className="text-left pb-2 text-xs text-gray-400 font-medium uppercase tracking-wider">Stock</th>
                  <th className="text-left pb-2 text-xs text-gray-400 font-medium uppercase tracking-wider">SKU</th>
                </tr>
              </thead>
              <tbody>
                {product.variants.map((v, i) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0">
                    <td className="py-2 text-luxury-black">{v.size || '—'}</td>
                    <td className="py-2 text-luxury-black">{v.color || '—'}</td>
                    <td className="py-2">
                      <span className={v.stock_quantity === 0 ? 'text-red-500' : v.stock_quantity <= 5 ? 'text-amber-600' : 'text-gray-700'}>
                        {v.stock_quantity}
                      </span>
                    </td>
                    <td className="py-2 font-mono text-xs text-gray-400">{v.sku || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
