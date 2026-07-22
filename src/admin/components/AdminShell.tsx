import React from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  ShoppingBag,
  Newspaper,
  Quote,
  HelpCircle,
  Package,
  CalendarCheck,
  ScanFace,
  Users,
  LogOut,
} from 'lucide-react';
import { useAdmin, AdminViewType } from '../context/AdminContext';

const NAV_ITEMS: { view: AdminViewType; label: string; icon: React.ElementType }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'orders', label: 'Orders', icon: Package },
  { view: 'bookings', label: 'Consultations', icon: CalendarCheck },
  { view: 'hair-analysis', label: 'Hair Analysis Leads', icon: ScanFace },
  { view: 'doctors', label: 'Doctors', icon: Stethoscope },
  { view: 'products', label: 'Products', icon: ShoppingBag },
  { view: 'blog', label: 'Blog Posts', icon: Newspaper },
  { view: 'testimonials', label: 'Testimonials', icon: Quote },
  { view: 'faqs', label: 'FAQs', icon: HelpCircle },
  { view: 'users', label: 'Customers', icon: Users },
];

export const AdminShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { admin, logout, currentView, setView } = useAdmin();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-gray-900 text-white flex flex-col">
        <div className="p-5 border-b border-white/10">
          <span className="block font-display font-black text-lg leading-tight">
            Ludhiana <span className="text-brand-secondary">Hair Studio</span>
          </span>
          <span className="block text-[10px] font-bold tracking-widest text-brand-accent uppercase mt-1">
            Admin Portal
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              onClick={() => setView(view)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                currentView === view
                  ? 'bg-brand-primary text-white shadow-md'
                  : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="text-xs text-gray-400 truncate">
            Signed in as <span className="text-white font-semibold">{admin?.name}</span>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white/5 hover:bg-white/10 text-gray-200 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="p-6 sm:p-10 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
};
