import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Upload, X, Plus, Trash2, Save, Eye, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

const METAL_TYPES = ['Gold', 'Silver', 'Rose Gold', 'Platinum', 'White Gold'];
const PURITY = ['22K', '18K', '14K', '925 Sterling', 'Pure Silver'];
const COLOR_OPTIONS = ['Gold', 'Rose Gold', 'Silver', 'White Gold', 'Platinum', 'Yellow Gold', 'Black', 'Red', 'Blue', 'Green'];
const COLOR_HEX = { Gold: '#C9A84C', 'Rose Gold': '#B76E79', Silver: '#A8A9AD', 'White Gold': '#E8E8E8', Platinum: '#D5D5D5', 'Yellow Gold': '#FFD700', Black: '#1a1a1a', Red: '#C0392B', Blue: '#2980B9', Green: '#27AE60' };

const STYLES_BY_CATEGORY = {
  earrings:     ['Chandelier', 'Daily Wear', 'Danglers', 'Drops', 'Ear Chain', 'Ear Cuffs', 'Hoops', 'Huggies', 'Jhumkas', 'Party Wear', 'Pearl', 'Studs', 'Tassel'],
  jhumka:       ['Traditional Jhumka', 'Lightweight Jhumka', 'Oxidised Jhumka', 'Gold Jhumka', 'Silver Jhumka', 'Chandbali', 'Matte Jhumka'],
  necklace:     ['Alphabetical', 'Braided', 'Chain', 'Charm', 'Choker', 'Layered', 'Long', 'Pure', 'Pendant', 'Statement', 'Mangalsutra Style', 'Coin'],
  necklaces:    ['Alphabetical', 'Braided', 'Chain', 'Charm', 'Choker', 'Layered', 'Long', 'Pure', 'Pendant', 'Statement', 'Mangalsutra Style', 'Coin'],
  pendant:      ['Initial', 'Heart', 'Coin', 'Evil Eye', 'Floral', 'Geometric', 'Religious', 'Locket', 'Name', 'Charm'],
  pendants:     ['Initial', 'Heart', 'Coin', 'Evil Eye', 'Floral', 'Geometric', 'Religious', 'Locket', 'Name', 'Charm'],
  rings:        ['Band', 'Cocktail', 'Couple', 'Daily Wear', 'Engagement', 'Adjustable', 'Knuckle', 'Statement', 'Stackable', 'Midi'],
  bracelets:    ['Bangle Style', 'Beaded', 'Chain', 'Charm', 'Cuff', 'Friendship', 'Layered', 'Link', 'Tennis', 'Thread'],
  bangles:      ['Traditional', 'Oxidised', 'Openable', 'Kada', 'Floral', 'Broad', 'Thin', 'Set of Bangles', 'Stone Studded'],
  anklets:      ['Single Chain', 'Double Chain', 'Beaded', 'Ghungroo', 'Charm', 'Adjustable', 'Layered', 'Pearl'],
  mangalsutra:  ['Traditional', 'Short', 'Long', 'Tanmaniya', 'Modern', 'Solitaire', 'Double Strand'],
  'anti-tarnish': ['Necklace', 'Bracelet', 'Earrings', 'Ring', 'Set'],
  'gift-hampers': ['Couple Set', 'Birthday Box', 'Festive Box', 'Bridal Set', 'Mini Set', 'Surprise Box'],
};

const SIZE_PRESETS = {
  bangles:       ['2/2', '2/4', '2/6', '2/8', '2/10'],
  bracelets:     ['Adjustable', 'Free Size', 'S', 'M', 'L'],
  rings:         ['6', '8', '10', '12', '14', '16', '18', '20', '22', '24'],
  necklaces:     ['14"', '16"', '18"', '20"', '24"', 'Adjustable', 'Free Size'],
  necklace:      ['14"', '16"', '18"', '20"', '24"', 'Adjustable', 'Free Size'],
  pendants:      ['16"', '18"', '20"', 'Adjustable', 'Free Size'],
  pendant:       ['16"', '18"', '20"', 'Adjustable', 'Free Size'],
  anklets:       ['Free Size', 'S', 'M', 'L'],
  'anti-tarnish': ['Adjustable', 'Free Size'],
  mangalsutra:   ['14"', '16"', '18"', '20"', 'Adjustable', 'Free Size'],
};

const OCCASIONS = ['Birthday', 'Anniversary', 'For Her', 'For Him', 'Festive', 'Bridal', 'Daily Wear', 'Party', 'Gift'];

const EXTRA_CATEGORIES = [
  'Earrings', 'Jhumka', 'Necklace', 'Anti Tarnish', 'Pendant',
  'Ear Studs', 'Rings', 'Anklets', 'Bracelets', 'Gift Hampers',
];

function SectionCard({ title, badge, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50/60">
        <h2 className="font-semibold text-sm text-gray-700 uppercase tracking-wider">{title}</h2>
        {badge && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{badge}</span>}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function Label({ children, required }) {
  return (
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
      {children}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

function ChipGroup({ options, selected, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button key={o} type="button"
          onClick={() => onChange(selected.includes(o) ? selected.filter(x => x !== o) : [...selected, o])}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
            selected.includes(o)
              ? 'bg-primary text-white border-primary shadow-sm'
              : 'bg-white text-gray-600 border-gray-200 hover:border-primary/50 hover:text-primary'
          }`}>
          {o}
        </button>
      ))}
    </div>
  );
}

export default function AddProductPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [productId, setProductId] = useState(id || null);
  const [variants, setVariants] = useState([]);
  const [selectedOccasions, setSelectedOccasions] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [customFields, setCustomFields] = useState([]);
  const [selectedMetalColors, setSelectedMetalColors] = useState([]);
  const [hasDraft, setHasDraft] = useState(false);

  const DRAFT_KEY = 'zivara_product_draft';

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { is_active: true, is_featured: false, is_new_arrival: false, is_bestseller: false }
  });

  const formValues = watch();

  // Save draft on every change (new products only), but skip initial mount
  const draftTimerRef = useRef(null);
  const isMountedRef = useRef(false);
  useEffect(() => {
    if (isEdit) return;
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      return;
    }
    clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      const draft = { formValues, tags, selectedOccasions, selectedCategories, selectedCategorySlug, selectedMetalColors, variants };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }, 800);
    return () => clearTimeout(draftTimerRef.current);
  }, [formValues, tags, selectedOccasions, selectedCategories, selectedCategorySlug, selectedMetalColors, variants, isEdit]);

  // Restore draft on mount (new products only)
  useEffect(() => {
    if (isEdit) return;
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft.formValues && Object.keys(draft.formValues).some(k => draft.formValues[k])) {
        setHasDraft(true);
      }
    } catch {}
  }, [isEdit]);

  const restoreDraft = () => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft.formValues) reset(draft.formValues);
      if (draft.tags) setTags(draft.tags);
      if (draft.selectedOccasions) setSelectedOccasions(draft.selectedOccasions);
      if (draft.selectedCategories) setSelectedCategories(draft.selectedCategories);
      if (draft.selectedCategorySlug) setSelectedCategorySlug(draft.selectedCategorySlug);
      if (draft.selectedMetalColors) setSelectedMetalColors(draft.selectedMetalColors);
      if (draft.variants) setVariants(draft.variants);
      setHasDraft(false);
    } catch {}
  };

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
  };

  const { data: categoriesData } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => api.get('/categories').then(r => r.data.data || []),
  });

  const flattenCategories = (cats, prefix = '') => {
    const result = [];
    (cats || []).forEach(c => {
      result.push({ id: c.id, name: prefix + c.name, slug: c.slug });
      if (c.children?.length) result.push(...flattenCategories(c.children, prefix + '  '));
    });
    return result;
  };

  const { isLoading: productLoading, data: productData } = useQuery({
    queryKey: ['admin-product-edit', id],
    enabled: isEdit,
    staleTime: 0,
    queryFn: async () => {
      const res = await api.get(`/admin/products/${id}`);
      return res.data.data;
    },
  });

  useEffect(() => {
    if (!productData) return;
    const p = productData;
    reset({
      name: p.name || '',
      short_description: p.short_description || '',
      description: p.description || '',
      additional_details: p.additional_details || '',
      finish: p.finish || '',
      plating: p.plating || '',
      closure_type: p.closure_type || '',
      chain_length_cm: p.chain_length_cm || '',
      packaging: p.packaging || '',
      care_instructions: p.care_instructions || '',
      category_id: p.category_id || '',
      price: p.price || '',
      compare_price: p.compare_price || '',
      cost_price: p.cost_price || '',
      stock_quantity: p.stock_quantity || 0,
      low_stock_threshold: p.low_stock_threshold || 5,
      gemstone: p.gemstone || '',
      weight_grams: p.weight_grams || '',
      metal_type: p.metal_type || '',
      metal_purity: p.metal_purity || '',
      is_active: p.is_active ?? true,
      is_featured: p.is_featured ?? false,
      is_new_arrival: p.is_new_arrival ?? false,
      is_bestseller: p.is_bestseller ?? false,
      sku: p.sku || '',
      product_style: p.product_style || '',
    });
    if (p.category_slug) setSelectedCategorySlug(p.category_slug);
    setUploadedImages(p.images?.length ? p.images.map(img => ({ url: img.url, id: img.id, existing: true })) : []);
    setSelectedOccasions(p.occasion ? (Array.isArray(p.occasion) ? p.occasion : p.occasion.split(',').map(o => o.trim())) : []);
    setSelectedCategories(p.extra_categories ? (Array.isArray(p.extra_categories) ? p.extra_categories : p.extra_categories.split(',').map(c => c.trim())) : []);
    setTags(p.tags ? (Array.isArray(p.tags) ? p.tags : p.tags.split(',').map(t => t.trim()).filter(Boolean)) : []);
    setCustomFields(Array.isArray(p.custom_fields) ? p.custom_fields : []);
    if (p.variants?.length) {
      setVariants(p.variants.map(v => ({ id: v.id, size: v.size || '', color: v.color || '', price_adjustment: v.price_adjustment || 0, stock_quantity: v.stock_quantity || 0, sku: v.sku || '' })));
      const colors = [...new Set(p.variants.map(v => v.color).filter(Boolean))];
      setSelectedMetalColors(colors);
    } else {
      setVariants([]);
      setSelectedMetalColors([]);
    }
  }, [productData]);

  // Keep top-level stock_quantity in sync with sum of variant stocks
  useEffect(() => {
    if (variants.length === 0) return;
    const total = variants.reduce((sum, v) => sum + (Number(v.stock_quantity) || 0), 0);
    setValue('stock_quantity', total, { shouldDirty: false });
  }, [variants, setValue]);

  const addTag = (raw) => {
    const newTags = raw.split(',').map(t => t.trim()).filter(t => t && !tags.includes(t));
    if (newTags.length) setTags(prev => [...prev, ...newTags]);
    setTagInput('');
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, tags, occasion: selectedOccasions, extra_categories: selectedCategories, custom_fields: customFields };
      let pid = productId;
      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        queryClient.removeQueries({ queryKey: ['admin-product-edit', id] });
        toast.success('Product updated');
      } else {
        const res = await api.post('/admin/products', payload);
        pid = res.data.data.id;
        setProductId(pid);
        toast.success('Product created');
      }
      const validVariants = variants.filter(v => v.size || v.color);
      if (validVariants.length > 0) await api.post(`/admin/products/${pid}/variants`, { variants: validVariants });
      const newImages = uploadedImages.filter(img => img.file);
      if (newImages.length > 0) await uploadImages(pid, newImages);
      clearDraft();
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const uploadImages = async (pid, images) => {
    setUploading(true);
    try {
      const formData = new FormData();
      images.forEach(img => formData.append('images', img.file));
      await api.post(`/admin/products/${pid}/images`, formData, {
        headers: { 'Content-Type': undefined },
      });
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    setUploadedImages(prev => [...prev, ...acceptedFiles.map(file => ({ file, url: URL.createObjectURL(file), preview: true }))]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, maxFiles: 10 });

  const addVariant = () => setVariants(prev => [...prev, { size: '', color: '', price_adjustment: 0, stock_quantity: 0, sku: '' }]);
  const removeVariant = (i) => setVariants(prev => prev.filter((_, idx) => idx !== i));
  const updateVariant = (i, field, value) => setVariants(prev => prev.map((v, idx) => idx === i ? { ...v, [field]: value } : v));

  const toggleMetalColor = (color) => {
    setSelectedMetalColors(prev => {
      const next = prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color];
      // Sync variant rows — add missing, keep existing
      setVariants(v => {
        const existing = v.filter(row => next.includes(row.color) || !row.color);
        const toAdd = next.filter(c => !v.some(row => row.color === c)).map(c => ({ size: '', color: c, price_adjustment: 0, stock_quantity: 0, sku: '' }));
        return [...existing, ...toAdd];
      });
      return next;
    });
  };

  const styleOptions = STYLES_BY_CATEGORY[selectedCategorySlug] || [];
  const isSaving = isSubmitting || uploading;

  if (isEdit && productLoading) {
    return (
      <div className="max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/products')} className="p-1.5 rounded-lg hover:bg-gray-100"><ArrowLeft size={18} className="text-gray-600" /></button>
          <div className="h-7 w-48 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="space-y-5">
          {[200, 150, 350, 200].map((h, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
              <div className="h-10 bg-gray-50 border-b border-gray-100" />
              <div className="p-5">
                <div className="animate-pulse space-y-3">
                  <div className="h-10 bg-gray-100 rounded-lg" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-10 bg-gray-100 rounded-lg" />
                    <div className="h-10 bg-gray-100 rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl pb-20">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/products')} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={18} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-xs text-gray-400 mt-0.5">{isEdit ? 'Update product details below' : 'Fill in all required fields to publish'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* Draft restore banner */}
        {hasDraft && !isEdit && (
          <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-sm text-amber-800 font-medium">You have an unsaved draft. Restore it?</p>
            <div className="flex gap-2">
              <button type="button" onClick={restoreDraft} className="text-xs font-semibold bg-amber-600 text-white px-3 py-1.5 rounded-lg hover:bg-amber-700 transition-colors">Restore Draft</button>
              <button type="button" onClick={clearDraft} className="text-xs font-medium text-amber-700 hover:text-amber-900 px-2 transition-colors">Discard</button>
            </div>
          </div>
        )}
        <SectionCard title="Basic Information">
          <div>
            <Label required>Product Name</Label>
            <input {...register('name', { required: true })} className="input text-base font-medium" placeholder="e.g., Celestial Sun Pendant Necklace" />
            {errors.name && <p className="text-red-500 text-xs mt-1">Name is required</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Short Description</Label>
              <input {...register('short_description')} className="input" placeholder="One-line tagline (appears below title)" />
            </div>
            <div>
              <Label>Category</Label>
              <select {...register('category_id')} className="input"
                onChange={e => {
                  register('category_id').onChange(e);
                  const sel = flattenCategories(categoriesData || []).find(c => String(c.id) === e.target.value);
                  setSelectedCategorySlug(sel?.slug || '');
                }}>
                <option value="">Select category</option>
                {flattenCategories(categoriesData || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <Label>Full Description</Label>
            <textarea {...register('description')} rows={3} className="input resize-none" placeholder="Detailed product description shown on product page..." />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>SKU</Label>
              <input {...register('sku')} className="input font-mono text-sm" placeholder="e.g., ZIV-NKL-001" />
            </div>
          </div>
        </SectionCard>

        {/* Pricing */}
        <SectionCard title="Pricing & Inventory">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <Label required>Selling Price (₹)</Label>
              <input {...register('price', { required: true, valueAsNumber: true })} type="number" className="input font-semibold text-green-700" placeholder="0" />
              {errors.price && <p className="text-red-500 text-xs mt-1">Required</p>}
            </div>
            <div>
              <Label>MRP / Compare (₹)</Label>
              <input {...register('compare_price', { setValueAs: v => v === '' ? null : Number(v) })} type="number" className="input" placeholder="0" />
            </div>
            <div>
              <Label>Cost Price (₹)</Label>
              <input {...register('cost_price', { setValueAs: v => v === '' ? null : Number(v) })} type="number" className="input" placeholder="0" />
            </div>
            <div>
              <Label required>Stock Qty</Label>
              <input
                {...register('stock_quantity', { required: true, valueAsNumber: true })}
                type="number"
                className={`input ${variants.length > 0 ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''}`}
                placeholder="0"
                readOnly={variants.length > 0}
              />
              {variants.length > 0 && (
                <p className="text-[10px] text-gray-400 mt-1">Auto-calculated from variant stocks</p>
              )}
            </div>
          </div>
          <div className="w-32">
            <Label>Low Stock Alert</Label>
            <input {...register('low_stock_threshold', { setValueAs: v => v === '' ? 5 : Number(v) })} type="number" className="input" placeholder="5" />
          </div>
        </SectionCard>

        {/* Jewellery Details */}
        <SectionCard title="Jewellery Details" badge="Filters">
          <p className="text-xs text-gray-400 -mt-2">These fields power the filter section on the storefront.</p>

          {/* Metal Color — chips with swatches */}
          <div>
            <Label>Metal Color <span className="normal-case text-gray-400 font-normal">(powers Metal Color filter + creates variant rows)</span></Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {COLOR_OPTIONS.map(c => (
                <button key={c} type="button" onClick={() => toggleMetalColor(c)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    selectedMetalColors.includes(c)
                      ? 'border-primary bg-primary/10 text-primary shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary/40'
                  }`}>
                  {COLOR_HEX[c] && <span className="w-3 h-3 rounded-full border border-gray-300 flex-shrink-0" style={{ background: COLOR_HEX[c] }} />}
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label>Metal Type</Label>
              <input {...register('metal_type')} className="input" placeholder="e.g., Gold, Silver, Rose Gold" />
            </div>
            <div>
              <Label>Metal Purity</Label>
              <input {...register('metal_purity')} className="input" placeholder="e.g., 925 Sterling, 18K, 22K" />
            </div>
            <div>
              <Label>Gemstone / Stone</Label>
              <input {...register('gemstone')} className="input" placeholder="e.g., Opal (Synthetic)" />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label>Weight (grams)</Label>
              <input {...register('weight_grams', { setValueAs: v => v === '' ? null : Number(v) })} type="number" step="0.001" className="input" placeholder="0.000" />
            </div>
            {styleOptions.length > 0 && (
              <div className="sm:col-span-1">
                <Label>Style / Type</Label>
                <select {...register('product_style')} className="input">
                  <option value="">Select style</option>
                  {styleOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="flex flex-wrap gap-1.5 p-2.5 border border-gray-200 rounded-lg min-h-[44px] bg-white focus-within:border-primary transition-colors">
              {tags.map(t => (
                <span key={t} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-medium">
                  {t}
                  <button type="button" onClick={() => setTags(prev => prev.filter(x => x !== t))} className="text-primary/60 hover:text-primary">
                    <X size={10} />
                  </button>
                </span>
              ))}
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput); } }}
                onBlur={() => tagInput && addTag(tagInput)}
                placeholder={tags.length ? '' : 'Type tag and press Enter or comma...'}
                className="flex-1 min-w-[160px] outline-none text-sm bg-transparent text-gray-700 placeholder-gray-300"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">Press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px]">Enter</kbd> or <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px]">,</kbd> to add. Tags improve search results.</p>
          </div>

          {/* Hamper Type — only shown for Gift Hamper category */}
          {(selectedCategorySlug === 'gift-hamper' || selectedCategorySlug === 'gift-hampers') && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <Label>Hamper Type <span className="text-red-400">*</span> <span className="normal-case text-gray-400 font-normal">(determines which hamper page this appears on)</span></Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {[
                  { label: 'Birthday Hamper',     occasion: 'Birthday' },
                  { label: 'Anniversary Hamper',  occasion: 'Anniversary' },
                  { label: 'Festive Hamper',       occasion: 'Festive' },
                  { label: 'For Her',              occasion: 'For Her' },
                  { label: 'For Him',              occasion: 'For Him' },
                ].map(({ label, occasion }) => {
                  const active = selectedOccasions.includes(occasion);
                  return (
                    <button key={occasion} type="button"
                      onClick={() => setSelectedOccasions(active
                        ? selectedOccasions.filter(o => o !== occasion)
                        : [...selectedOccasions, occasion]
                      )}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                          : 'bg-white text-gray-600 border-amber-300 hover:border-amber-500 hover:text-amber-600'
                      }`}>
                      {active ? '✓ ' : ''}{label}
                    </button>
                  );
                })}

                {/* Custom occasion tags added via input */}
                {selectedOccasions
                  .filter(o => !['Birthday','Anniversary','Festive','For Her','For Him','Bridal','Daily Wear','Party','Gift'].includes(o))
                  .map(custom => (
                    <span key={custom} className="flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold bg-amber-500 text-white border border-amber-500">
                      ✓ {custom}
                      <button type="button" onClick={() => setSelectedOccasions(selectedOccasions.filter(o => o !== custom))} className="ml-0.5 hover:text-amber-200">
                        <X size={10} />
                      </button>
                    </span>
                  ))
                }
              </div>

              {/* Custom type input */}
              <div className="flex gap-2 mt-3">
                <input
                  id="custom-hamper-input"
                  type="text"
                  placeholder="Custom type e.g. Wedding Hamper, Diwali Special..."
                  className="flex-1 border border-amber-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:outline-none focus:border-amber-500 placeholder-amber-300"
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = e.target.value.trim();
                      if (val && !selectedOccasions.includes(val)) {
                        setSelectedOccasions([...selectedOccasions, val]);
                      }
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  className="px-3 py-1.5 bg-amber-500 text-white text-xs rounded-lg hover:bg-amber-600 transition-colors font-semibold"
                  onClick={() => {
                    const input = document.getElementById('custom-hamper-input');
                    const val = input.value.trim();
                    if (val && !selectedOccasions.includes(val)) {
                      setSelectedOccasions([...selectedOccasions, val]);
                    }
                    input.value = '';
                  }}
                >
                  + Add
                </button>
              </div>

              <p className="text-xs text-amber-700 mt-2">Select preset types or type a custom one and press Enter. A hamper can appear in multiple sections.</p>
            </div>
          )}

          {/* Occasion */}
          <div>
            <Label>Occasion <span className="normal-case text-gray-400 font-normal">(powers Occasion filter)</span></Label>
            <ChipGroup options={OCCASIONS} selected={selectedOccasions} onChange={setSelectedOccasions} />
          </div>

          {/* Extra Categories */}
          <div>
            <Label>Also Appears In <span className="normal-case text-gray-400 font-normal">(cross-category visibility)</span></Label>
            <ChipGroup options={EXTRA_CATEGORIES} selected={selectedCategories} onChange={setSelectedCategories} />
          </div>

          {/* Physical & Packaging Details */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label>Finish</Label>
              <input {...register('finish')} className="input" placeholder="e.g., Gold Plated, Matte, Polished" />
            </div>
            <div>
              <Label>Plating</Label>
              <input {...register('plating')} className="input" placeholder="e.g., 18K Gold, Rhodium, Rose Gold" />
            </div>
            <div>
              <Label>Closure Type</Label>
              <input {...register('closure_type')} className="input" placeholder="e.g., Lobster Clasp, Push Back, Hook" />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label>Chain Length (cm)</Label>
              <input {...register('chain_length_cm', { setValueAs: v => v === '' ? null : Number(v) })} type="number" step="0.1" className="input" placeholder="e.g., 40, 45, 50" />
            </div>
            <div>
              <Label>Packaging</Label>
              <input {...register('packaging')} className="input" placeholder="e.g., Zivara Gift Box, Pouch" />
            </div>
          </div>

          <div>
            <Label>Care Instructions</Label>
            <textarea {...register('care_instructions')} rows={2} className="input resize-none" placeholder="e.g., Avoid water & perfume. Wipe with soft cloth. Store in box." />
          </div>

          {/* Custom Fields */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Custom Fields <span className="normal-case text-gray-400 font-normal">(any extra spec you want shown on product page)</span></Label>
              <button
                type="button"
                onClick={() => setCustomFields(prev => [...prev, { label: '', value: '' }])}
                className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors"
              >
                <Plus size={12} /> Add Field
              </button>
            </div>
            {customFields.length === 0 && (
              <p className="text-xs text-gray-300 italic">No custom fields yet. Click "Add Field" to add one.</p>
            )}
            <div className="space-y-2">
              {customFields.map((cf, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    value={cf.label}
                    onChange={e => setCustomFields(prev => prev.map((f, idx) => idx === i ? { ...f, label: e.target.value } : f))}
                    className="input flex-1 text-sm"
                    placeholder="Field name (e.g., Chain Type)"
                  />
                  <input
                    value={cf.value}
                    onChange={e => setCustomFields(prev => prev.map((f, idx) => idx === i ? { ...f, value: e.target.value } : f))}
                    className="input flex-1 text-sm"
                    placeholder="Value (e.g., Box Chain)"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomFields(prev => prev.filter((_, idx) => idx !== i))}
                    className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* Variants — Color + Size */}
        <SectionCard title="Variants" badge={variants.length > 0 ? `${variants.length} added` : undefined}>
          <p className="text-xs text-gray-400 -mt-2">Add color/size options. Color variants power the <strong>Metal Color</strong> filter on the storefront.</p>
          {variants.length > 0 && (
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">
                <span className="col-span-3">Color</span>
                <span className="col-span-2">Size</span>
                <span className="col-span-2">Price Adj.</span>
                <span className="col-span-2">Stock</span>
                <span className="col-span-2">SKU</span>
                <span className="col-span-1"></span>
              </div>
              {variants.map((v, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center bg-gray-50 rounded-lg px-2 py-1.5">
                  <div className="col-span-3">
                    <select value={v.color} onChange={e => updateVariant(i, 'color', e.target.value)} className="input text-sm py-1.5">
                      <option value="">No color</option>
                      {COLOR_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {v.color && COLOR_HEX[v.color] && (
                      <div className="flex items-center gap-1 mt-1">
                        <div className="w-3 h-3 rounded-full border border-gray-300" style={{ background: COLOR_HEX[v.color] }} />
                        <span className="text-[10px] text-gray-400">{v.color}</span>
                      </div>
                    )}
                  </div>
                  <input value={v.size} onChange={e => updateVariant(i, 'size', e.target.value)} className="input text-sm py-1.5 col-span-2" placeholder="Free Size" />
                  <input value={v.price_adjustment} onChange={e => updateVariant(i, 'price_adjustment', e.target.value)} type="number" className="input text-sm py-1.5 col-span-2" placeholder="0" />
                  <input value={v.stock_quantity} onChange={e => updateVariant(i, 'stock_quantity', e.target.value)} type="number" className="input text-sm py-1.5 col-span-2" placeholder="0" />
                  <input value={v.sku} onChange={e => updateVariant(i, 'sku', e.target.value)} className="input text-sm py-1.5 col-span-2 font-mono" placeholder="SKU" />
                  <button type="button" onClick={() => removeVariant(i)} className="col-span-1 flex justify-center text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {SIZE_PRESETS[selectedCategorySlug] && (
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Quick-add sizes</p>
              <div className="flex flex-wrap gap-1.5">
                {SIZE_PRESETS[selectedCategorySlug].map(size => {
                  const alreadyAdded = variants.some(v => v.size === size);
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => setVariants(prev => [...prev, { color: '', size, price_adjustment: 0, stock_quantity: 0, sku: '' }])}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                        alreadyAdded
                          ? 'bg-primary/10 text-primary border-primary/30 cursor-default'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary hover:bg-primary/5'
                      }`}
                    >
                      {alreadyAdded ? '✓ ' : '+ '}{size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <button type="button" onClick={addVariant}
            className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors">
            <Plus size={15} /> Add Variant
          </button>
        </SectionCard>

        {/* Images */}
        <SectionCard title="Product Images">
          <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragActive ? 'border-primary bg-primary/5 scale-[0.99]' : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'}`}>
            <input {...getInputProps()} />
            <Upload size={24} className="text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500 font-medium">Drop images here or <span className="text-primary">click to browse</span></p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP — up to 10 files, 10MB each</p>
          </div>
          {uploadedImages.length > 0 && (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mt-2">
              {uploadedImages.map((img, i) => (
                <div key={i} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 ring-2 ring-transparent group-hover:ring-primary/30 transition-all">
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500">
                      <X size={10} />
                    </button>
                    {i === 0 && !img.existing && <span className="absolute bottom-1 left-1 bg-primary text-white text-[9px] px-1.5 py-0.5 rounded-full">Primary</span>}
                    {img.existing && <span className="absolute bottom-1 left-1 bg-gray-600/80 text-white text-[9px] px-1.5 py-0.5 rounded-full">Saved</span>}
                  </div>
                  {!img.existing && (
                    <select value={img.color || ''} onChange={e => setUploadedImages(prev => prev.map((im, idx) => idx === i ? { ...im, color: e.target.value } : im))}
                      className="w-full mt-1 text-[10px] border border-gray-200 rounded-md px-1.5 py-1 text-gray-600 bg-white">
                      <option value="">No color</option>
                      {COLOR_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Flags */}
        <SectionCard title="Visibility & Labels">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[['is_active', 'Active', 'green'], ['is_featured', 'Featured', 'yellow'], ['is_new_arrival', 'New Arrival', 'blue'], ['is_bestseller', 'Bestseller', 'red']].map(([key, label, color]) => (
              <label key={key} className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${watch(key) ? `border-${color}-300 bg-${color}-50` : 'border-gray-100 hover:border-gray-200'}`}>
                <input {...register(key)} type="checkbox" className="accent-primary w-4 h-4" />
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </SectionCard>

      </form>

      {/* Save Bar */}
      <div className="sticky bottom-0 z-30 bg-white border-t border-gray-200 shadow-lg -mx-4 lg:-mx-6 mt-6">
        <div className="px-6 py-3 flex items-center justify-between gap-4">
          <button type="button" onClick={() => navigate('/products')} className="text-sm text-gray-500 hover:text-gray-800 font-medium transition-colors">
            Cancel
          </button>
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleSubmit(onSubmit)}
              disabled={isSaving}
              className="flex items-center gap-2 bg-gray-900 text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors">
              <Save size={15} />
              {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
