import React, { useEffect, useState } from 'react';
import { Loader2, X, CalendarClock } from 'lucide-react';
import { api } from '../../lib/api';

const STATUSES = ['NEW', 'CONTACTED', 'SCHEDULED', 'COMPLETED', 'CANCELLED'];

interface Booking {
  id: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  concern: string;
  reason: string;
  status: string;
  createdAt: string;
  doctor?: { name: string; specialty: string } | null;
}

const statusColor: Record<string, string> = {
  NEW: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  CONTACTED: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  SCHEDULED: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
  COMPLETED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  CANCELLED: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
};

export const AdminBookingsView: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const query = statusFilter ? `?status=${statusFilter}` : '';
      const res = await api.get<{ items: Booking[] }>(`/admin/bookings${query}`);
      setBookings(res.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const updateStatus = async (status: string) => {
    if (!selected) return;
    setUpdating(true);
    try {
      const res = await api.patch<{ item: Booking }>(`/admin/bookings/${selected.id}`, { status });
      setSelected(res.item);
      setBookings((prev) => prev.map((b) => (b.id === res.item.id ? res.item : b)));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Consultation Bookings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Inquiries submitted through the booking form.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm text-gray-900 dark:text-white"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 text-sm text-gray-500 dark:text-gray-400">No bookings yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  <th className="px-5 py-3 font-bold">Name</th>
                  <th className="px-5 py-3 font-bold">Concern</th>
                  <th className="px-5 py-3 font-bold">Preferred Date</th>
                  <th className="px-5 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setSelected(b)}
                    className="border-b border-gray-50 dark:border-gray-850 last:border-0 hover:bg-gray-50/60 dark:hover:bg-gray-800/40 cursor-pointer"
                  >
                    <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white">{b.name}</td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{b.concern}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">
                      {b.date} · {b.time}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-extrabold uppercase ${statusColor[b.status]}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">{selected.name}</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto text-sm">
              <div className="text-xs text-gray-500">
                {selected.phone} · {selected.email}
              </div>
              <div className="text-gray-700 dark:text-gray-300">
                <strong>Preferred:</strong> {selected.date} at {selected.time}
              </div>
              {selected.doctor && (
                <div className="text-gray-700 dark:text-gray-300">
                  <strong>Requested Doctor:</strong> {selected.doctor.name} ({selected.doctor.specialty})
                </div>
              )}
              <div className="text-gray-700 dark:text-gray-300">
                <strong>Concern:</strong> {selected.concern}
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-950 rounded-xl text-gray-600 dark:text-gray-300">
                {selected.reason}
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> Update Status
                </label>
                <select
                  value={selected.status}
                  disabled={updating}
                  onChange={(e) => updateStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl text-sm text-gray-900 dark:text-white"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
