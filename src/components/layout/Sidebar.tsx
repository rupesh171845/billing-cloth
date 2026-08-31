import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  FileText,
  Shirt,
  Boxes,
  Users2,
  Truck,
  RotateCcw,
  BarChart3,
  CalendarCheck,
  UserCog,
  Settings,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActiveScreen } from '../../types';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface NavItem {
  id: ActiveScreen;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  adminOnly?: boolean;
  highlight?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const {
    activeScreen,
    setActiveScreen,
    currentUser,
    cart,
    products,
    invoices,
  } = useApp();

  const lowStockCount = products.filter((p) => p.stock <= p.reorderLevel).length;

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'pos',
      label: 'Billing / POS',
      icon: <ReceiptText className="w-5 h-5" />,
      badge: cart.length > 0 ? `${cart.length}` : undefined,
      highlight: true,
    },
    {
      id: 'invoices',
      label: 'Invoices',
      icon: <FileText className="w-5 h-5" />,
      badge: invoices.length,
    },
    {
      id: 'products',
      label: 'Products',
      icon: <Shirt className="w-5 h-5" />,
      badge: products.length,
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: <Boxes className="w-5 h-5" />,
      badge: lowStockCount > 0 ? `${lowStockCount} low` : undefined,
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: <Users2 className="w-5 h-5" />,
    },
    {
      id: 'suppliers',
      label: 'Suppliers & Purchases',
      icon: <Truck className="w-5 h-5" />,
    },
    {
      id: 'returns',
      label: 'Returns & Refunds',
      icon: <RotateCcw className="w-5 h-5" />,
    },
    {
      id: 'reports',
      label: 'Sales Reports',
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      id: 'daily_closing',
      label: 'Daily Closing',
      icon: <CalendarCheck className="w-5 h-5" />,
    },
    {
      id: 'users',
      label: 'Users & Roles',
      icon: <UserCog className="w-5 h-5" />,
      adminOnly: true,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-5 h-5" />,
      adminOnly: true,
    },
  ];

  const handleNavClick = (screenId: ActiveScreen) => {
    setActiveScreen(screenId);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-neutral-950/40 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-16 bottom-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Navigation items */}
        <div className="p-3 space-y-1 overflow-y-auto custom-scrollbar flex-1">
          <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Main Navigation
          </div>

          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            const isRestricted = item.adminOnly && currentUser.role !== 'ADMIN';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-slate-100 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                } ${isRestricted ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                title={isRestricted ? 'Admin access required' : item.label}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-4 h-4 flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'text-indigo-600'
                        : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="tracking-tight">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700'
                        : item.id === 'inventory' && lowStockCount > 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom geometric status / shortcut card */}
        <div className="p-3 border-t border-slate-200 space-y-2">
          {/* Pro / Register Status Card */}
          <div className="bg-slate-900 rounded-lg p-3.5 text-white text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                POS ACTIVE
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium leading-tight">
              StitchPOS Enterprise Engine • GST Ready
            </p>
            <button
              type="button"
              onClick={() => handleNavClick('pos')}
              className="w-full bg-indigo-600 hover:bg-indigo-500 py-1.5 rounded-md font-semibold text-[11px] text-white transition-colors cursor-pointer"
            >
              BILLING TERMINAL (F9)
            </button>
          </div>

          {/* Quick Shortcuts */}
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[10px] text-slate-500 grid grid-cols-2 gap-1 font-medium">
            <div><span className="font-mono font-bold text-indigo-600">F2</span> Search</div>
            <div><span className="font-mono font-bold text-indigo-600">F4</span> Customer</div>
            <div><span className="font-mono font-bold text-indigo-600">F8</span> Tender</div>
            <div><span className="font-mono font-bold text-emerald-600">F9</span> Bill</div>
          </div>
        </div>
      </aside>
    </>
  );
};
