import React, { useEffect, useState } from 'react';
import { Users, Stethoscope, ShoppingBag, Package, CalendarCheck, ScanFace, DollarSign, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

interface DashboardData {
  counts: {
    users: number;
    doctors: number;
    products: number;
    orders: number;
    bookings: number;
    hairAnalyses: number;
  };
  totalRevenue: number;
  recentOrders: { id: string; orderNumber: string; fullName: string; total: number; status: string; createdAt: string }[];
  recentBookings: { id: string; name: string; concern: string; status: string; createdAt: string }[];
}

const StatCard: React.FC<{ icon: React.ElementType; label: string; value: string | number }> = ({
  icon: Icon,
  label,
  value,
}) => (
  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-brand-primary" />
    </div>
    <div>
      <div className="text-2xl font-black text-gray-900 dark:text-white leading-tight">{value}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wide">{label}</div>
    </div>
  </div>
);

export const AdminDashboardView: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get<DashboardData>('/admin/dashboard').then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Studio activity at a glance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={DollarSign} label="Revenue" value={`$${data.totalRevenue.toFixed(2)}`} />
        <StatCard icon={Package} label="Orders" value={data.counts.orders} />
        <StatCard icon={CalendarCheck} label="Bookings" value={data.counts.bookings} />
        <StatCard icon={ScanFace} label="Hair Analyses" value={data.counts.hairAnalyses} />
        <StatCard icon={Stethoscope} label="Doctors" value={data.counts.doctors} />
        <StatCard icon={ShoppingBag} label="Products" value={data.counts.products} />
        <StatCard icon={Users} label="Customers" value={data.counts.users} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-4">Recent Orders</h3>
          {data.recentOrders.length === 0 ? (
            <p className="text-xs text-gray-400">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{o.orderNumber}</div>
                    <div className="text-xs text-gray-400">{o.fullName}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-brand-primary">${o.total.toFixed(2)}</div>
                    <div className="text-[10px] uppercase text-gray-400">{o.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-4">Recent Consultation Bookings</h3>
          {data.recentBookings.length === 0 ? (
            <p className="text-xs text-gray-400">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{b.name}</div>
                    <div className="text-xs text-gray-400">{b.concern}</div>
                  </div>
                  <div className="text-[10px] uppercase text-gray-400">{b.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
