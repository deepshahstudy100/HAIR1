import React from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { AdminShell } from './components/AdminShell';
import { AdminLoginView } from './views/AdminLoginView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AdminDoctorsView } from './views/AdminDoctorsView';
import { AdminProductsView } from './views/AdminProductsView';
import { AdminBlogView } from './views/AdminBlogView';
import { AdminTestimonialsView } from './views/AdminTestimonialsView';
import { AdminFaqsView } from './views/AdminFaqsView';
import { AdminOrdersView } from './views/AdminOrdersView';
import { AdminBookingsView } from './views/AdminBookingsView';
import { AdminHairAnalysisView } from './views/AdminHairAnalysisView';
import { AdminUsersView } from './views/AdminUsersView';

const AdminContent: React.FC = () => {
  const { authLoading, admin, currentView } = useAdmin();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-800 border-t-emerald-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginView />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <AdminDashboardView />;
      case 'doctors':
        return <AdminDoctorsView />;
      case 'products':
        return <AdminProductsView />;
      case 'blog':
        return <AdminBlogView />;
      case 'testimonials':
        return <AdminTestimonialsView />;
      case 'faqs':
        return <AdminFaqsView />;
      case 'orders':
        return <AdminOrdersView />;
      case 'bookings':
        return <AdminBookingsView />;
      case 'hair-analysis':
        return <AdminHairAnalysisView />;
      case 'users':
        return <AdminUsersView />;
      default:
        return <AdminDashboardView />;
    }
  };

  return <AdminShell>{renderView()}</AdminShell>;
};

export const AdminApp: React.FC = () => (
  <AdminProvider>
    <AdminContent />
  </AdminProvider>
);
