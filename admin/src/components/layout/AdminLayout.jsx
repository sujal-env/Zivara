import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Tag, BarChart3, Image, LogOut, ChevronRight, Menu, X, FolderTree } from 'lucide-react';
import { useState } from 'react';
import { useAdminAuth } from '../../store/adminAuth';
import api from '../../lib/api';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/categories', label: 'Categories', icon: FolderTree },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/coupons', label: 'Coupons', icon: Tag },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/banners', label: 'Banners', icon: Image },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-gray-800 flex-shrink-0">
        {(sidebarOpen || mobileOpen) && (
          <div>
            <span className="font-serif text-white text-lg tracking-[0.2em]">ZIVARA</span>
            <p className="text-[9px] text-primary-light tracking-widest uppercase">Admin</p>
          </div>
        )}
        {/* Desktop collapse toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-400 hover:text-white ml-auto hidden lg:block"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        {/* Mobile close button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="text-gray-400 hover:text-white ml-auto lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const active = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
          return (
            <Link key={item.path} to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors group ${active ? 'bg-primary/20 text-primary-light border-r-2 border-primary' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <item.icon size={18} className="flex-shrink-0" />
              {(sidebarOpen || mobileOpen) && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      {(sidebarOpen || mobileOpen) && (
        <div className="px-4 py-4 border-t border-gray-800 flex-shrink-0">
          <p className="text-xs text-gray-400 truncate mb-2">{user?.name}</p>
          <button onClick={handleLogout} className="flex items-center gap-2 text-xs text-gray-400 hover:text-red-400 transition-colors">
            <LogOut size={14} />
            Logout
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="flex bg-gray-50" style={{ height: '100dvh' }}>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — desktop: always visible, mobile: slide-in drawer */}
      <aside className={`
        ${sidebarOpen ? 'w-56' : 'w-16'}
        transition-all duration-300 bg-luxury-black flex flex-col flex-shrink-0
        fixed inset-y-0 left-0 z-30
        lg:relative lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <SidebarContent />
      </aside>

      {/* Main — offset by sidebar width on desktop */}
      <div className={`flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300 ${sidebarOpen ? 'lg:ml-56' : 'lg:ml-16'}`}>
        {/* Topbar */}
        <header className="bg-white border-b border-gray-100 px-4 lg:px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="text-gray-500 hover:text-gray-800 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span>Admin</span>
              <ChevronRight size={12} />
              <span className="text-luxury-black font-medium capitalize">{pathname.split('/').filter(Boolean).pop() || 'Dashboard'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
