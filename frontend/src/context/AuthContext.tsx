import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRoleType } from '../types';
import { api } from '../services/api';

export type AuthView = 'login' | 'signup' | 'forgot-password' | 'reset-password';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authView: AuthView;
  setAuthView: (view: AuthView) => void;
  resetToken: string | null;
  setResetToken: (token: string | null) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isAnalyst: boolean;
  isViewer: boolean;
  canPredict: boolean;
  canDelete: boolean;
  canConfigure: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [resetToken, setResetToken] = useState<string | null>(null);

  // Synchronize initial authView with browser path
  const [authView, setAuthViewState] = useState<AuthView>(() => {
    const path = window.location.pathname.toLowerCase();
    if (path === '/signup' || path === '/register') return 'signup';
    if (path === '/forgot-password') return 'forgot-password';
    if (path === '/reset-password') return 'reset-password';
    return 'login';
  });

  const setAuthView = (view: AuthView) => {
    setAuthViewState(view);
    const targetPath = view === 'signup' ? '/signup' : `/${view}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/signup' || path === '/register') setAuthViewState('signup');
      else if (path === '/forgot-password') setAuthViewState('forgot-password');
      else if (path === '/reset-password') setAuthViewState('reset-password');
      else if (path === '/login') setAuthViewState('login');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('churniq_token');
      if (token) {
        try {
          const profile = await api.getMe();
          setUser(profile);
        } catch {
          // Token expired or invalid: clear session
          api.logout();
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.login(email, password);
    setUser(res.user);
    return res.user;
  };

  const register = async (email: string, password: string, name: string) => {
    // Public registration securely defaults to 'ANALYST' role
    const res = await api.register(email, password, name, 'ANALYST');
    setUser(res.user);
  };

  const logout = () => {
    api.logout();
    setUser(null);
    setAuthView('login');
  };

  const updateUser = (updated: User) => {
    setUser(updated);
  };

  const normalizedRole = (user?.role || '').toUpperCase();
  const isSuperAdmin = normalizedRole === 'SUPER_ADMIN';
  const isAdmin = isSuperAdmin || normalizedRole === 'ADMIN';
  const isAnalyst = isAdmin || normalizedRole === 'ANALYST';
  const isViewer = normalizedRole === 'VIEWER';
  const canPredict = isAnalyst || isAdmin;
  const canDelete = isAdmin;
  const canConfigure = isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authView,
        setAuthView,
        resetToken,
        setResetToken,
        login,
        register,
        logout,
        updateUser,
        isSuperAdmin,
        isAdmin,
        isAnalyst,
        isViewer,
        canPredict,
        canDelete,
        canConfigure,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
