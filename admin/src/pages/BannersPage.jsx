import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Trash2, Edit2, X, Image } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function BannersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const qc = useQueryClient();
  const { register, handleSubmit, reset, setValue, formState: { isSubmitting } } = useForm();

  const { data } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => api.get('/admin/banners').then(r => r.data.data),
  });

  const saveMutation = useMutation({
    mutationFn: (d) => api.post('/admin/banners', d),
    onSuccess: () => { toast.success('Banner saved'); qc.invalidateQueries(['admin-banners']); setShowForm(false); setEditBanner(null); reset(); },
  });

  const openEdit = (banner) => {
    setEditBanner(banner);
    Object.entries(banner).forEach(([k, v]) => setValue(k, v));
    setShowForm(true);
  };

  const handleClose = () => { setShowForm(false); setEditBanner(null); reset(); };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif">Banners</h1>
        <button onClick={() => { handleClose(); setShowForm(true); }} className="btn-primary flex items-center gap-1.5 text-xs">
          <Plus size={14} /> New Banner
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium text-gray-700">{editBanner ? 'Edit Banner' : 'Create Banner'}</h2>
            <button onClick={handleClose}><X size={16} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleSubmit(saveMutation.mutate)} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Title</label>
              <input {...register('title')} className="input" placeholder="Banner title" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Subtitle</label>
              <input {...register('subtitle')} className="input" placeholder="Banner subtitle" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Image URL *</label>
              <input {...register('image_url', { required: true })} className="input" placeholder="https://..." />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">CTA Text</label>
              <input {...register('cta_text')} className="input" placeholder="Shop Now" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">CTA Link</label>
              <input {...register('cta_link')} className="input" placeholder="/collections/rings" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Position</label>
              <input {...register('position')} type="number" className="input" placeholder="0" />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input {...register('is_active')} type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
                <span className="text-sm text-gray-600">Active</span>
              </label>
            </div>
            <div className="col-span-2">
              <button type="submit" disabled={isSubmitting} className="btn-primary px-8 py-2.5">
                {isSubmitting ? 'Saving...' : 'Save Banner'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data || []).map(banner => (
          <div key={banner.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <div className="relative aspect-video bg-gray-100">
              {banner.image_url
                ? <img src={banner.image_url} alt={banner.title} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center"><Image size={32} className="text-gray-300" /></div>
              }
              {!banner.is_active && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="text-white text-xs font-medium bg-red-500 px-2 py-0.5 rounded">Inactive</span>
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="font-medium text-sm text-luxury-black truncate">{banner.title || 'Untitled'}</p>
              <p className="text-xs text-gray-400 truncate">{banner.subtitle || '—'}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">Pos: {banner.position}</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(banner)} className="btn-ghost p-1.5"><Edit2 size={13} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {(!data || !data.length) && (
          <div className="col-span-3 text-center py-12 text-gray-400 text-sm">No banners yet</div>
        )}
      </div>
    </div>
  );
}
