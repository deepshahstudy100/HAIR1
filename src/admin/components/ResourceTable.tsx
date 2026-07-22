import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { api, ApiError } from '../../lib/api';

export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'array';
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

export interface ColumnConfig<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
}

interface ResourceTableProps<T extends { id: string }> {
  title: string;
  description?: string;
  resourcePath: string; // e.g. '/admin/doctors'
  columns: ColumnConfig<T>[];
  fields: FieldConfig[];
  emptyItem: Record<string, unknown>;
}

function toFormValues(item: Record<string, unknown> | null, fields: FieldConfig[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of fields) {
    const raw = item ? item[field.name] : undefined;
    if (field.type === 'array') {
      values[field.name] = Array.isArray(raw) ? raw.join(', ') : '';
    } else {
      values[field.name] = raw === undefined || raw === null ? '' : String(raw);
    }
  }
  return values;
}

function toPayload(values: Record<string, string>, fields: FieldConfig[]): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = values[field.name] ?? '';
    if (field.type === 'array') {
      payload[field.name] = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (field.type === 'number') {
      payload[field.name] = raw === '' ? 0 : Number(raw);
    } else {
      payload[field.name] = raw;
    }
  }
  return payload;
}

export function ResourceTable<T extends { id: string }>({
  title,
  description,
  resourcePath,
  columns,
  fields,
  emptyItem,
}: ResourceTableProps<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ items: T[] }>(resourcePath);
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourcePath]);

  const openCreate = () => {
    setEditingId(null);
    setFormValues(toFormValues(emptyItem, fields));
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item: T) => {
    setEditingId(item.id);
    setFormValues(toFormValues(item as unknown as Record<string, unknown>, fields));
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = toPayload(formValues, fields);
      if (editingId) {
        await api.put(`${resourcePath}/${editingId}`, payload);
      } else {
        await api.post(resourcePath, payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please check the fields and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`${resourcePath}/${id}`);
      await load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Could not delete this item.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
          {description && <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>}
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-brand-primary hover:bg-brand-primary-light text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 text-sm text-gray-500 dark:text-gray-400">No records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {columns.map((col) => (
                    <th key={col.key} className="px-5 py-3 font-bold">
                      {col.label}
                    </th>
                  ))}
                  <th className="px-5 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-50 dark:border-gray-850 last:border-0 hover:bg-gray-50/60 dark:hover:bg-gray-800/40"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-5 py-3 text-gray-700 dark:text-gray-300 max-w-xs truncate">
                        {col.render ? col.render(item) : String((item as Record<string, unknown>)[col.key] ?? '')}
                      </td>
                    ))}
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-brand-primary transition-all cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this record? This cannot be undone.')) handleDelete(item.id);
                        }}
                        disabled={deletingId === item.id}
                        className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-gray-500 hover:text-red-600 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">{editingId ? `Edit ${title}` : `New ${title}`}</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
              {fields.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      required={field.required}
                      value={formValues[field.name] ?? ''}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                      rows={3}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-950 text-sm rounded-xl border border-gray-200 dark:border-gray-800 focus:border-brand-primary outline-none text-gray-900 dark:text-white"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      required={field.required}
                      value={formValues[field.name] ?? ''}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-950 text-sm rounded-xl border border-gray-200 dark:border-gray-800 focus:border-brand-primary outline-none text-gray-900 dark:text-white"
                    >
                      <option value="" disabled>
                        Select...
                      </option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      required={field.required}
                      value={formValues[field.name] ?? ''}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                      placeholder={field.type === 'array' ? 'Comma-separated values' : field.placeholder}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-950 text-sm rounded-xl border border-gray-200 dark:border-gray-800 focus:border-brand-primary outline-none text-gray-900 dark:text-white"
                    />
                  )}
                </div>
              ))}

              {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white font-bold text-sm transition-all cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
