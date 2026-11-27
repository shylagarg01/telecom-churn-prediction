import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { LoginView } from './components/auth/LoginView';
import { RegisterView } from './components/auth/RegisterView';
import { ForgotPasswordView } from './components/auth/ForgotPasswordView';
import { ResetPasswordView } from './components/auth/ResetPasswordView';
import { FirstLoginPasswordModal } from './components/auth/FirstLoginPasswordModal';
import { Layout } from './components/layout/Layout';
import { Overview } from './pages/Overview';
import { Predict } from './pages/Predict';
import { Customers } from './pages/Customers';
import { Models } from './pages/Models';
import { Explainability } from './pages/Explainability';
import { Insights } from './pages/Insights';
import { History } from './pages/History';
import { About } from './pages/About';
import { Settings } from './pages/Settings';
import { Admin } from './pages/Admin';

export function App() {
  const { user, loading, authView, isAdmin } = useAuth();

  // Initialize active tab from path if user lands on /admin
  const [activeTab, setActiveTabState] = useState<string>(() => {
    const path = window.location.pathname.toLowerCase();
    if (path === '/admin') return 'admin';
    return 'overview';
  });

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    const targetPath = tab === 'admin' ? '/admin' : tab === 'overview' ? '/' : `/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/admin') setActiveTabState('admin');
      else if (path === '/' || path === '/overview') setActiveTabState('overview');
      else {
        const clean = path.replace('/', '');
        setActiveTabState(clean || 'overview');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-[#94A3B8] font-mono tracking-wider">
            INITIALIZING CHURNIQ SESSION...
          </span>
        </div>
      </div>
    );
  }

  // Unauthenticated users are strictly routed to the full-page auth experience
  if (!user) {
    switch (authView) {
      case 'signup':
        return <RegisterView />;
      case 'forgot-password':
        return <ForgotPasswordView />;
      case 'reset-password':
        return <ResetPasswordView />;
      case 'login':
      default:
        return <LoginView />;
    }
  }

  const renderActivePage = () => {
    switch (activeTab) {
      case 'admin':
        return isAdmin ? <Admin /> : <Overview setActiveTab={setActiveTab} />;
      case 'overview':
        return <Overview setActiveTab={setActiveTab} />;
      case 'predict':
        return <Predict />;
      case 'customers':
        return <Customers />;
      case 'models':
        return <Models />;
      case 'explainability':
        return <Explainability />;
      case 'insights':
        return <Insights />;
      case 'history':
        return <History />;
      case 'about':
        return <About />;
      case 'settings':
        return <Settings />;
      default:
        return <Overview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <>
      {/* Mandatory password change prompt for bootstrapped accounts on first login */}
      {user.must_change_password && <FirstLoginPasswordModal />}

      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderActivePage()}
      </Layout>
    </>
  );
}

export default App;
