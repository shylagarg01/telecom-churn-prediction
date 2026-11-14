import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, DemoAccount } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: 'admin' | 'analyst' | 'viewer') => Promise<void>;
  isAdmin: boolean;
  isAnalyst: boolean;
  isViewer: boolean;
  canPredict: boolean;
  canDelete: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const initAuth = async () => {
      const savedUser = api.getCurrentUser();
      if (savedUser) {
        setUser(savedUser);
      } else {
        // Automatically sign in as default Admin for seamless demonstration!
        try {
          const res = await api.login('admin@churniq.io', 'admin123');
          setUser(res.user);
        } catch {
          // Fallback guest
          setUser({
            id: 'demo-admin',
            email: 'admin@churniq.io',
            full_name: 'Sarah Connor',
            role: 'admin',
          });
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setUser(res.user);
    setIsAuthModalOpen(false);
  };

  const register = async (email: string, password: string, name: string, role: string) => {
    const res = await api.register(email, password, name, role);
    setUser(res.user);
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    api.logout();
    setUser(null);
  };

  const switchRole = async (targetRole: 'admin' | 'analyst' | 'viewer') => {
    const credentials: Record<string, { email: string; pass: string }> = {
      admin: { email: 'admin@churniq.io', pass: 'admin123' },
      analyst: { email: 'analyst@churniq.io', pass: 'analyst123' },
      viewer: { email: 'viewer@churniq.io', pass: 'viewer123' },
    };
    const cred = credentials[targetRole];
    if (cred) {
      await login(cred.email, cred.pass);
    }
  };

  const role = user?.role || 'viewer';
  const isAdmin = role === 'admin';
  const isAnalyst = role === 'analyst';
  const isViewer = role === 'viewer';
  const canPredict = isAdmin || isAnalyst;
  const canDelete = isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        switchRole,
        isAdmin,
        isAnalyst,
        isViewer,
        canPredict,
        canDelete,
        isAuthModalOpen,
        setIsAuthModalOpen,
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
