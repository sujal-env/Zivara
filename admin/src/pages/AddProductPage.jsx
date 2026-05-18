import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Upload, X, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

const METAL_TYPES = ['Gold', 'Silver', 'Rose Gold', 'Platinum', 'White Gold'];
const PURITY = ['22K', '18K', '14K', '925 Sterling', 'Pure Silver'];
const COLOR_OPTIONS = ['Gold', 'Rose Gold', 'Silver', 'White Gold', 'Platinum', 'Yellow Gold', 'Black', 'Red', 'Blue', 'Green'];

const CATEGORIES = [
  'Earrings', 'Jhumka', 'Necklace', 'Anti Tarnish', 'Pendant',
  'Ear Studs', 'Rings', 'Anklets', 'Bracelets', 'Gift Hampers',
];

const OCCASIONS = [
  'Birthday', 'Anniversary', 'For Her', 'For Him', 'Festive',
  'Bridal', 'Daily Wear', 'Party', 'Gift',
];

export default function AddProductPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [productId, setProductId] = useState(id || null);
  const [variants, setVariants] = useState([]);
  const [selectedOccasions, setSelectedOccasions] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      is_active: true,
      is_featured: false,
      is_new_arrival: false,
      is_bestseller: false,
    }
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => api.get('/categories').then(r => r.data.data || []),
  });

  const flattenCategories = (cats, prefix = '') => {
    const result = [];
    (cats || []).forEach(c => {
      result.push({ id: c.id, name: prefix + c.name });
      if (c.children?.length) result.push(...flattenCategories(c.children, prefix + '  '));
    });
    return result;
  };

  // Fetch product data for edit using admin endpoint
  useQuery({
    queryKey: ['admin-product-edit', id],
    enabled: isEdit,
    queryFn: async () => {
      const res = await api.get(`/admin/products/${id}`);
      const p = res.data.data;

      // Populate form with existing values
      reset({
        name: p.name || '',
        short_description: p.short_description || '',
        description: p.description || '',
        category_id: p.category_id || '',
        price: p.price || '',
        compare_price: p.compare_price || '',
        cost_price: p.cost_price || '',
        stock_quantity: p.stock_quantity || 0,
        low_stock_threshold: p.low_stock_threshold || 5,
        metal_type: p.metal_type || '',
        metal_purity: p.metal_purity || '',
        gemstone: p.gemstone || '',
        weight_grams: p.weight_grams || '',
        tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''),
        occasion: Array.isArray(p.occasion) ? p.occasion.join(', ') : (p.occasion || ''),
        is_active: p.is_active ?? true,
        is_featured: p.is_featured ?? false,
        is_new_arrival: p.is_new_arrival ?? false,
        is_bestseller: p.is_bestseller ?? false,
        sku: p.sku || '',
      });

      // Load existing images
      if (p.images?.length) {
        setUploadedImages(p.images.map(img => ({ url: img.url, id: img.id, existing: true })));
      }

      // Load existing occasions and categories
      if (p.occasion) {
        setSelectedOccasions(Array.isArray(p.occasion) ? p.occasion : p.occasion.split(',').map(o => o.trim()));
      }
      if (p.extra_categories) {
        setSelectedCategories(Array.isArray(p.extra_categories) ? p.extra_categories : p.extra_categories.split(',').map(c => c.trim()));
      }

      // Load existing variants
      if (p.variants?.length) {
        setVariants(p.variants.map(v => ({
          id: v.id,
          size: v.size || '',
          color: v.color || '',
          price_adjustment: v.price_adjustment || 0,
          stock_quantity: v.stock_quantity || 0,
          sku: v.sku || '',
        })));
      }

      return p;
    },
  });

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        occasion: selectedOccasions,
        extra_categories: selectedCategories,
      };
      let pid = productId;

      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        toast.success('Product updated');
      } else {
        const res = await api.post('/admin/products', payload);
        pid = res.data.data.id;
        setProductId(pid);
        toast.success('Product created');
      }

      // Save variants
      const validVariants = variants.filter(v => v.size || v.color);
      if (validVariants.length > 0) {
        await api.post(`/admin/products/${pid}/variants`, { variants: validVariants });
      }

      // Upload any new images (not existing ones)
      const newImages = uploadedImages.filter(img => img.file);
      if (newImages.length > 0) {
        await uploadImages(pid, newImages);
      }

      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const uploadImages = async (pid, images) => {
    setUploading(true);
    try {
      for (const img of images) {
        const formData = new FormData();
        formData.append('images', img.file);
        if (img.color) formData.append('color', img.color);
        await api.post(`/admin/products/${pid}/images`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    const newImages = acceptedFiles.map(file => ({
      file,
      url: URL.createObjectURL(file),
      preview: true,
    }));
    setUploadedImages(prev => [...prev, ...newImages]);
  }, []);

  const addVariant = () => setVariants(prev => [...prev, { size: '', color: '', price_adjustment: 0, stock_quantity: 0, sku: '' }]);
  const removeVariant = (i) => setVariants(prev => prev.filter((_, idx) => idx !== i));
  const updateVariant = (i, field, value) => setVariants(prev => prev.map((v, idx) => idx === i ? { ...v, [field]: value } : v));

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 10,
  });

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/products')} className="btn-ghost p-1.5">
          <ArrowLeft size={16} />
        </button>
        <h1 className="text-2xl font-serif">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-700">Basic Information</h2>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Product Name *</label>
            <input {...register('name', { required: true })} className="input" placeholder="e.g., Elegant Diamond Ring" />
            {errors.name && <p className="text-red-500 text-xs mt-1">Name is required</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Short Description</label>
              <input {...register('short_description')} className="input" placeholder="One-line summary" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Category</label>
              <select {...register('category_id')} className="input">
                <option value="">Select category</option>
                {flattenCategories(categoriesData || []).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Description</label>
            <textarea {...register('description')} rows={4} className="input resize-none" placeholder="Detailed product description..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">SKU</label>
            <input {...register('sku')} className="input" placeholder="e.g., ZIV-NKL-001" />
          </div>
        </div>

        {/* Pricing */}
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-700">Pricing & Inventory</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Selling Price (₹) *</label>
              <input {...register('price', { required: true })} type="number" className="input" placeholder="0" />
              {errors.price && <p className="text-red-500 text-xs mt-1">Price is required</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Compare Price (₹)</label>
              <input {...register('compare_price')} type="number" className="input" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Cost Price (₹)</label>
              <input {...register('cost_price')} type="number" className="input" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Stock Quantity *</label>
              <input {...register('stock_quantity', { required: true })} type="number" className="input" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Low Stock Alert</label>
              <input {...register('low_stock_threshold')} type="number" className="input" placeholder="5" />
            </div>
          </div>
        </div>

        {/* Jewellery Details */}
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-700">Jewellery Details</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Metal Type</label>
              <select {...register('metal_type')} className="input">
                <option value="">Select</option>
                {METAL_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Metal Purity</label>
              <select {...register('metal_purity')} className="input">
                <option value="">Select</option>
                {PURITY.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Gemstone</label>
              <input {...register('gemstone')} className="input" placeholder="e.g., Diamond, Ruby" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Weight (grams)</label>
              <input {...register('weight_grams')} type="number" step="0.001" className="input" placeholder="0.000" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Tags (comma-separated)</label>
              <input {...register('tags')} className="input" placeholder="gold, rings, wedding" />
            </div>
          </div>

          {/* Shop by Occasion */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Shop by Occasion</label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {OCCASIONS.map(o => (
                <label key={o} className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors ${selectedOccasions.includes(o) ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-gray-200 hover:border-primary/40'}`}>
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={selectedOccasions.includes(o)}
                    onChange={() => setSelectedOccasions(prev => prev.includes(o) ? prev.filter(x => x !== o) : [...prev, o])}
                  />
                  {o}
                </label>
              ))}
            </div>
          </div>

          {/* Shop by Category (extra tags) */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Also appears in Categories</label>
            <p className="text-xs text-gray-400 mb-2">Select all categories this product should appear in (in addition to its main category)</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {CATEGORIES.map(c => (
                <label key={c} className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors ${selectedCategories.includes(c) ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-gray-200 hover:border-primary/40'}`}>
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={selectedCategories.includes(c)}
                    onChange={() => setSelectedCategories(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])}
                  />
                  {c}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="card space-y-4">
          <h2 className="font-medium text-gray-700">Product Images</h2>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload size={24} className="text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Drop images here or click to upload</p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP — max 10 files, 10MB each</p>
          </div>
          {uploadedImages.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {uploadedImages.map((img, i) => (
                <div key={i} className="relative group">
                  <div className="aspect-square">
                    <img src={img.url} alt="" className="w-full h-full object-cover rounded" />
                    <button
                      type="button"
                      onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} />
                    </button>
                    {i === 0 && !img.existing && (
                      <span className="absolute bottom-1 left-1 bg-primary text-white text-[9px] px-1.5 py-0.5 rounded">
                        Primary
                      </span>
                    )}
                    {img.existing && (
                      <span className="absolute bottom-1 left-1 bg-gray-600 text-white text-[9px] px-1.5 py-0.5 rounded">
                        Saved
                      </span>
                    )}
                  </div>
                  {/* Color tag for new images */}
                  {!img.existing && (
                    <select
                      value={img.color || ''}
                      onChange={e => setUploadedImages(prev => prev.map((im, idx) => idx === i ? { ...im, color: e.target.value } : im))}
                      className="w-full mt-1 text-xs border border-gray-200 rounded px-1.5 py-1 text-gray-600"
                    >
                      <option value="">No color tag</option>
                      {COLOR_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Variants */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-medium text-gray-700">Variants</h2>
              <p className="text-xs text-gray-400 mt-0.5">Add size/color options for this product</p>
            </div>
            <button type="button" onClick={addVariant} className="btn-ghost flex items-center gap-1.5 text-sm">
              <Plus size={14} /> Add Variant
            </button>
          </div>

          {variants.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-4 border border-dashed border-gray-200 rounded">
              No variants added. Click "Add Variant" to add size or color options.
            </p>
          )}

          {variants.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-2 text-xs font-medium text-gray-500 uppercase tracking-wider px-1">
                <span>Size</span>
                <span>Color</span>
                <span>Price Adj. (₹)</span>
                <span>Stock</span>
                <span></span>
              </div>
              {variants.map((v, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-center">
                  <input
                    value={v.size}
                    onChange={e => updateVariant(i, 'size', e.target.value)}
                    className="input text-sm"
                    placeholder={'e.g. 7, M, Free Size'}
                  />
                  <select
                    value={v.color}
                    onChange={e => updateVariant(i, 'color', e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">No color</option>
                    {COLOR_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    value={v.price_adjustment}
                    onChange={e => updateVariant(i, 'price_adjustment', e.target.value)}
                    type="number"
                    className="input text-sm"
                    placeholder="0"
                  />
                  <input
                    value={v.stock_quantity}
                    onChange={e => updateVariant(i, 'stock_quantity', e.target.value)}
                    type="number"
                    className="input text-sm"
                    placeholder="0"
                  />
                  <button type="button" onClick={() => removeVariant(i)} className="text-red-400 hover:text-red-600 flex justify-center">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Flags */}
        <div className="card">
          <h2 className="font-medium text-gray-700 mb-4">Product Flags</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['is_active', 'Active'],
              ['is_featured', 'Featured'],
              ['is_new_arrival', 'New Arrival'],
              ['is_bestseller', 'Bestseller'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input {...register(key)} type="checkbox" className="accent-primary w-4 h-4" />
                <span className="text-sm text-gray-600">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/products')} className="btn-ghost flex-1 sm:flex-none sm:px-8">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || uploading}
            className="btn-primary flex-1 sm:flex-none sm:px-10 py-2.5"
          >
            {isSubmitting || uploading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
