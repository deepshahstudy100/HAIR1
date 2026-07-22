import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Doctor,
  Product,
  BlogPost,
  Testimonial,
  FAQ,
  CartItem,
  BookingDetails,
  BookingRecord,
  OrderDetails,
  OrderRecord,
} from '../types';
import { api } from '../lib/api';

export type ViewType =
  | 'landing'
  | 'about'
  | 'doctors'
  | 'products'
  | 'transplant'
  | 'booking'
  | 'contact'
  | 'blog'
  | 'cart'
  | 'checkout'
  | 'order-success'
  | 'analysis';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  currentView: ViewType;
  setView: (view: ViewType) => void;

  authLoading: boolean;
  isAuthenticated: boolean;
  userMobile: string | null;
  requestOtp: (mobile: string) => Promise<string>;
  verifyOtp: (mobile: string, code: string) => Promise<void>;
  logout: () => void;

  showAppointmentsModal: boolean;
  setShowAppointmentsModal: (show: boolean) => void;
  showOrdersModal: boolean;
  setShowOrdersModal: (show: boolean) => void;

  dataLoading: boolean;
  doctors: Doctor[];
  products: Product[];
  blogs: BlogPost[];
  testimonials: Testimonial[];
  faqs: FAQ[];

  selectedDoctorId: string | null;
  setSelectedDoctorId: (id: string | null) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedBlogId: string | null;
  setSelectedBlogId: (id: string | null) => void;

  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;

  bookings: BookingRecord[];
  addBooking: (booking: BookingDetails) => Promise<void>;

  orders: OrderRecord[];
  placeOrder: (payload: {
    shipping: OrderDetails['shipping'];
    paymentMethod: string;
  }) => Promise<OrderRecord>;
  lastOrder: OrderDetails | null;
  setLastOrder: (order: OrderDetails | null) => void;

  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setViewRaw] = useState<ViewType>('landing');

  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userMobile, setUserMobile] = useState<string | null>(null);

  const [dataLoading, setDataLoading] = useState(true);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);

  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [lastOrder, setLastOrder] = useState<OrderDetails | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [showAppointmentsModal, setShowAppointmentsModal] = useState<boolean>(false);
  const [showOrdersModal, setShowOrdersModal] = useState<boolean>(false);

  // Toast utilities
  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load public reference data once on mount
  useEffect(() => {
    (async () => {
      try {
        const [doctorsRes, productsRes, blogRes, testimonialsRes, faqsRes] = await Promise.all([
          api.get<{ items: Doctor[] }>('/doctors'),
          api.get<{ items: Product[] }>('/products'),
          api.get<{ items: BlogPost[] }>('/blog'),
          api.get<{ items: Testimonial[] }>('/testimonials'),
          api.get<{ items: FAQ[] }>('/faqs'),
        ]);
        setDoctors(doctorsRes.items);
        setProducts(productsRes.items);
        setBlogs(blogRes.items);
        setTestimonials(testimonialsRes.items);
        setFaqs(faqsRes.items);
      } catch (err) {
        addToast('Could not load studio content. Please refresh the page.', 'error');
      } finally {
        setDataLoading(false);
      }
    })();
  }, [addToast]);

  const fetchMine = useCallback(async () => {
    try {
      const [bookingsRes, ordersRes] = await Promise.all([
        api.get<{ items: BookingRecord[] }>('/bookings/mine'),
        api.get<{ items: OrderRecord[] }>('/orders/mine'),
      ]);
      setBookings(bookingsRes.items);
      setOrders(ordersRes.items);
    } catch {
      // non-fatal — appointments/orders modals just show empty state
    }
  }, []);

  // Restore session on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<{ user: { id: string; mobile: string } | null }>('/auth/me');
        if (res.user) {
          setIsAuthenticated(true);
          setUserMobile(res.user.mobile);
          fetchMine();
        }
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [fetchMine]);

  const setView = (view: ViewType) => {
    setViewRaw(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const requestOtp = async (mobile: string): Promise<string> => {
    const res = await api.post<{ success: boolean; devOtp: string }>('/auth/otp/request', { mobile });
    return res.devOtp;
  };

  const verifyOtp = async (mobile: string, code: string): Promise<void> => {
    const res = await api.post<{ user: { id: string; mobile: string } }>('/auth/otp/verify', {
      mobile,
      code,
    });
    setIsAuthenticated(true);
    setUserMobile(res.user.mobile);
    addToast('Logged in successfully', 'success');
    fetchMine();
  };

  const logout = () => {
    api.post('/auth/logout').catch(() => {});
    setIsAuthenticated(false);
    setUserMobile(null);
    setBookings([]);
    setOrders([]);
    setShowAppointmentsModal(false);
    setShowOrdersModal(false);
    addToast('Logged out successfully', 'info');
  };

  // Cart operations (client-side only)
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        addToast(`Increased ${product.name} quantity to ${updated[existingIndex].quantity}`, 'success');
        return updated;
      }
      addToast(`Added ${product.name} to cart`, 'success');
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const product = prev.find((item) => item.product.id === productId)?.product;
      if (product) {
        addToast(`Removed ${product.name} from cart`, 'info');
      }
      return prev.filter((item) => item.product.id !== productId);
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: qty } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const addBooking = async (booking: BookingDetails) => {
    await api.post('/bookings', booking);
    addToast('Inquiry received! Our care coordinator will contact you shortly.', 'success');
    fetchMine();
  };

  const placeOrder = async (payload: {
    shipping: OrderDetails['shipping'];
    paymentMethod: string;
  }): Promise<OrderRecord> => {
    const res = await api.post<{ item: OrderRecord }>('/orders', {
      shipping: payload.shipping,
      paymentMethod: payload.paymentMethod,
      items: cart.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
    });
    setLastOrder(res.item);
    setOrders((prev) => [res.item, ...prev]);
    return res.item;
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setView,
        authLoading,
        isAuthenticated,
        userMobile,
        requestOtp,
        verifyOtp,
        logout,
        showAppointmentsModal,
        setShowAppointmentsModal,
        showOrdersModal,
        setShowOrdersModal,
        dataLoading,
        doctors,
        products,
        blogs,
        testimonials,
        faqs,
        selectedDoctorId,
        setSelectedDoctorId,
        selectedProductId,
        setSelectedProductId,
        selectedBlogId,
        setSelectedBlogId,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartTotal,
        bookings,
        addBooking,
        orders,
        placeOrder,
        lastOrder,
        setLastOrder,
        darkMode,
        setDarkMode,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
