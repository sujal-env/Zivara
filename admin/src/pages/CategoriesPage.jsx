import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, ChevronRight, FolderOpen, Folder, X, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

function CategoryModal({ category, parentOptions, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: category?.name || '',
    parent_id: category?.parent_id || '',
    image_url: category?.image_url || '',
    position: category?.position || 0,
    is_active: category?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      const payload = {
        ...form,
        parent_id: form.parent_id || null,
        position: parseInt(form.position, 10) || 0,
      };
      if (category) {
        await api.put(`/admin/categories/${category.id}`, payload);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', payload);
        toast.success('Category created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>
        <h3 className="font-serif text-lg text-luxury-black mb-5">
          {category ? 'Edit Category' : 'New Category'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-primary rounded"
              placeholder="e.g. Necklaces"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Parent Category</label>
            <select
              value={form.parent_id}
              onChange={e => setForm(f => ({ ...f, parent_id: e.target.value }))}
              className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-primary rounded"
            >
              <option value="">— None (top-level) —</option>
              {parentOptions.filter(p => p.id !== category?.id).map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Image URL</label>
            <input
              value={form.image_url}
              onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
              className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-primary rounded"
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Position</label>
              <input
                type="number"
                value={form.position}
                onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
                className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-primary rounded"
                min="0"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                  className="accent-primary w-4 h-4"
                />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm rounded hover:bg-primary-dark disabled:opacity-50"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {category ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryRow({ cat, depth, parentOptions, onEdit, onDelete, allCategories }) {
  const [expanded, setExpanded] = useState(depth === 0);
  const children = allCategories.filter(c => c.parent_id === cat.id);

  return (
    <>
      <tr className="hover:bg-gray-50 border-b border-gray-100">
        <td className="py-3 px-4">
          <div className="flex items-center gap-2" style={{ paddingLeft: depth * 20 }}>
            {children.length > 0 ? (
              <button onClick={() => setExpanded(x => !x)} className="text-gray-400 hover:text-gray-600">
                {expanded
                  ? <FolderOpen size={16} className="text-primary" />
                  : <Folder size={16} className="text-gray-400" />}
              </button>
            ) : (
              <span className="w-4 inline-block" />
            )}
            {depth > 0 && <ChevronRight size={12} className="text-gray-300 flex-shrink-0" />}
            <span className="text-sm font-medium text-luxury-black">{cat.name}</span>
          </div>
        </td>
        <td className="py-3 px-4 text-xs text-gray-500">{cat.slug}</td>
        <td className="py-3 px-4 text-xs text-center text-gray-500">{children.length}</td>
        <td className="py-3 px-4 text-xs text-center text-gray-500">{cat.position}</td>
        <td className="py-3 px-4 text-center">
          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cat.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            {cat.is_active ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td className="py-3 px-4">
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onEdit(cat)}
              className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded transition-colors"
              title="Edit"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => onDelete(cat)}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </td>
      </tr>
      {expanded && children.map(child => (
        <CategoryRow
          key={child.id}
          cat={child}
          depth={depth + 1}
          parentOptions={parentOptions}
          onEdit={onEdit}
          onDelete={onDelete}
          allCategories={allCategories}
        />
      ))}
    </>
  );
}

export default function CategoriesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => api.get('/categories').then(r => r.data.data || []),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Delete failed'),
  });

  const handleEdit = (cat) => { setEditTarget(cat); setModalOpen(true); };
  const handleNew = () => { setEditTarget(null); setModalOpen(true); };
  const handleDelete = (cat) => {
    if (!window.confirm(`Delete "${cat.name}"? This cannot be undone.`)) return;
    deleteMutation.mutate(cat.id);
  };
  const handleSaved = () => {
    setModalOpen(false);
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
  };

  const allCategories = data || [];
  const topLevel = allCategories.filter(c => !c.parent_id);
  const parentOptions = allCategories.filter(c => !c.parent_id);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-luxury-black">Categories</h1>
          <p className="text-sm text-gray-500 mt-0.5">{allCategories.length} categories total</p>
        </div>
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm rounded hover:bg-primary-dark transition-colors"
        >
          <Plus size={16} />
          New Category
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-gray-400">Loading categories…</div>
        ) : allCategories.length === 0 ? (
          <div className="py-20 text-center">
            <FolderOpen size={40} className="mx-auto text-gray-200 mb-3" />
            <p className="text-sm text-gray-400">No categories yet</p>
            <button onClick={handleNew} className="mt-4 text-sm text-primary hover:underline">
              Create your first category
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Slug</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subcategories</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Position</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {topLevel.map(cat => (
                <CategoryRow
                  key={cat.id}
                  cat={cat}
                  depth={0}
                  parentOptions={parentOptions}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  allCategories={allCategories}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <CategoryModal
          category={editTarget}
          parentOptions={parentOptions}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
