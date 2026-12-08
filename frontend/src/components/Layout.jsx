import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Bell,
  Box,
  Cpu,
  FileText,
  History,
  Info,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sliders,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../api/client';
import { DeepShieldLogo } from './MotionPrimitives';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/digital-twin', label: '3D Digital Twin', icon: Box },
  { to: '/simulation', label: 'Simulation Center', icon: Sliders },
  { to: '/ai-prediction', label: 'AI Risk Prediction', icon: Cpu },
  { to: '/anomalies', label: 'Leakage Anomalies', icon: AlertTriangle },
  { to: '/components', label: 'Components', icon: Layers },
  { to: '/maintenance', label: 'Maintenance AI', icon: Wrench },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/history', label: 'Assessment History', icon: History },
  { to: '/reports', label: 'PDF Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About Project', icon: Info },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationAPI
      .list()
      .then((res) => {
        const unread = (res.data || []).filter((n) => !n.is_read).length;
        setUnreadCount(unread);
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-5 px-3">
      <div className="px-2 mb-6 flex items-center justify-between">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <DeepShieldLogo />
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#8496A3] hover:text-[#F4F8F7] hover:bg-[#123B56]/50"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#167D83]/60 to-[#123B56]/60 text-[#9BE7E5] border border-[#54C6C2]/30 shadow-md shadow-[#54C6C2]/10'
                  : 'text-[#8496A3] hover:text-[#F4F8F7] hover:bg-[#123B56]/40'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </span>
            {to === '/notifications' && unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#E58B79]/25 text-[#E58B79] border border-[#E58B79]/40">
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="pt-4 mt-4 border-t border-[#9BE7E5]/10 px-2 space-y-3">
        <div className="p-3 rounded-xl bg-[#0B2338]/80 border border-[#9BE7E5]/10">
          <p className="text-xs font-semibold text-[#F4F8F7] truncate">
            {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username}
          </p>
          <p className="text-[11px] text-[#54C6C2] capitalize">{user?.role || 'Researcher'}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#E58B79] bg-[#E58B79]/10 hover:bg-[#E58B79]/20 border border-[#E58B79]/25 transition"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#071B2C] text-[#F4F8F7] overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#9BE7E5]/10 bg-[#071B2C]/95 backdrop-blur-xl sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-68 bg-[#071B2C] border-r border-[#9BE7E5]/15 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between border-b border-[#9BE7E5]/10 bg-[#071B2C]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#9BE7E5] bg-[#123B56]/50 border border-[#9BE7E5]/15"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#123B56]/45 border border-[#54C6C2]/25 text-xs text-[#9BE7E5]">
              <Activity className="w-3.5 h-3.5 text-[#54C6C2]" />
              <span>Academic Simulation Prototype — Synthetic Telemetry</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/notifications"
              className="relative p-2 rounded-xl bg-[#123B56]/45 border border-[#9BE7E5]/15 text-[#9BE7E5] hover:border-[#54C6C2]/40 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-bold flex items-center justify-center rounded-full bg-[#E58B79] text-[#071B2C]">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link
              to="/digital-twin"
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C] hover:opacity-95 transition shadow-md shadow-[#54C6C2]/20"
            >
              Open 3D Twin
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 ocean-gradient-bg">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
