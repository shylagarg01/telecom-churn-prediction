import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { AuthModal } from '../auth/AuthModal';

interface LayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  setActiveTab,
  children,
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#07090E] text-white flex flex-col lg:flex-row antialiased selection:bg-primary selection:text-white">
      {/* Persistent Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 min-h-screen">
        <Topbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenMobile={() => setIsMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-150">
          {children}
        </main>

        <footer className="py-4 px-6 border-t border-white/[0.06] text-center text-xs text-zinc-500">
          CHURNIQ • Customer Intelligence & Churn Prediction Platform • Role-Based Access Control Enabled
        </footer>
      </div>

      {/* Global Auth Modal */}
      <AuthModal />
    </div>
  );
};
