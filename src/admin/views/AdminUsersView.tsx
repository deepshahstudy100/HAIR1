import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

interface CustomerUser {
  id: string;
  mobile: string;
  name: string | null;
  email: string | null;
  createdAt: string;
  _count: { orders: number; bookings: number; hairAnalyses: number };
}

export const AdminUsersView: React.FC = () => {
  const [users, setUsers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ items: CustomerUser[] }>('/admin/users')
      .then((res) => setUsers(res.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Customers</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Everyone who has signed in via mobile OTP.</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 text-sm text-gray-500 dark:text-gray-400">No customers yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  <th className="px-5 py-3 font-bold">Mobile</th>
                  <th className="px-5 py-3 font-bold">Orders</th>
                  <th className="px-5 py-3 font-bold">Bookings</th>
                  <th className="px-5 py-3 font-bold">Hair Analyses</th>
                  <th className="px-5 py-3 font-bold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 dark:border-gray-850 last:border-0">
                    <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white">{u.mobile}</td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{u._count.orders}</td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{u._count.bookings}</td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{u._count.hairAnalyses}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
