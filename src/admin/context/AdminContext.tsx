import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../../lib/api';

export type AdminViewType =
  | 'dashboard'
  | 'doctors'
  | 'products'
  | 'blog'
  | 'testimonials'
  | 'faqs'
  | 'orders'
  | 'bookings'
  | 'hair-analysis'
  | 'users';

interface AdminProfile {
  id: string;
  email: string;
  name: string;
}

interface AdminContextType {
  authLoading: boolean;
  admin: AdminProfile | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  currentView: AdminViewType;
  setView: (view: AdminViewType) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [currentView, setCurrentView] = useState<AdminViewType>('dashboard');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<{ admin: AdminProfile | null }>('/admin/auth/me');
        setAdmin(res.admin);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ admin: AdminProfile }>('/admin/auth/login', { email, password });
    setAdmin(res.admin);
  };

  const logout = () => {
    api.post('/admin/auth/logout').catch(() => {});
    setAdmin(null);
    setCurrentView('dashboard');
  };

  return (
    <AdminContext.Provider value={{ authLoading, admin, login, logout, currentView, setView: setCurrentView }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within an AdminProvider');
  return ctx;
};
