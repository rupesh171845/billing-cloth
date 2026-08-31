import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  PlusCircle,
  Clock,
  Calendar,
  UserCheck,
  Shield,
  Menu,
  X,
  Bell,
  RefreshCw,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const {
    shopSettings,
    currentUser,
    setCurrentUser,
    users,
    activeScreen,
    setActiveScreen,
    products,
    invoices,
    clearCart,
    showToast,
  } = useApp();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
      setCurrentDate(
        now.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Global search across products & invoices
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }

    const q = query.toLowerCase();
    const matchedProducts = products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      .slice(0, 4)
      .map((p) => ({ type: 'product', data: p }));

    const matchedInvoices = invoices
      .filter((i) => i.invoiceNumber.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q) || i.customerPhone.includes(q))
      .slice(0, 3)
      .map((i) => ({ type: 'invoice', data: i }));

    setSearchResults([...matchedProducts, ...matchedInvoices]);
    setShowSearchDropdown(true);
  };

  const handleStartNewBill = () => {
    clearCart();
    setActiveScreen('pos');
    showToast('New billing session initialized.', 'info');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Left: Mobile Toggle & Shop Branding */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none cursor-pointer"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-sm flex items-center justify-center text-white font-bold text-base shadow-xs">
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-slate-900 text-sm sm:text-base leading-tight tracking-tight uppercase">
                  {shopSettings.shopName}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded uppercase tracking-wider">
                  SYSTEM ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden md:block leading-none mt-0.5">
                {shopSettings.city}, {shopSettings.state} • GSTIN: {shopSettings.gstin || 'Unregistered'}
              </p>
            </div>
          </div>
        </div>

        {/* Middle: Universal Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-6 relative">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products, SKU, barcode, or bills..."
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => searchQuery && setShowSearchDropdown(true)}
              className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs text-slate-800 placeholder-slate-400 pl-9 pr-4 py-1.5 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all"
            />
          </div>

          {/* Search Results Dropdown */}
          {showSearchDropdown && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-md shadow-lg border border-slate-200 overflow-hidden z-40">
              <div className="p-1.5 divide-y divide-slate-100">
                {searchResults.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setShowSearchDropdown(false);
                      setSearchQuery('');
                      if (item.type === 'product') {
                        setActiveScreen('products');
                      } else {
                        setActiveScreen('invoices');
                      }
                    }}
                    className="p-2 hover:bg-slate-50 rounded-sm cursor-pointer transition-colors flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.type === 'product' ? item.data.name : `Invoice #${item.data.invoiceNumber}`}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.type === 'product'
                          ? `SKU: ${item.data.sku} • Stock: ${item.data.stock} • ₹${item.data.sellingPrice}`
                          : `Customer: ${item.data.customerName} • ₹${item.data.grandTotal}`}
                      </p>
                    </div>
                    <Badge variant={item.type === 'product' ? 'primary' : 'success'} size="sm">
                      {item.type === 'product' ? 'Product' : 'Bill'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Date/Time + New Bill Button + User Role Switcher */}
        <div className="flex items-center gap-3">
          {/* Live Date and Clock */}
          <div className="hidden xl:flex items-center gap-3 text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{currentDate}</span>
            </div>
            <div className="w-px h-3 bg-slate-300" />
            <div className="flex items-center gap-1.5 font-mono text-slate-900">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              <span>{currentTime}</span>
            </div>
          </div>

          {/* Quick Action: New Bill Button */}
          <button
            type="button"
            onClick={handleStartNewBill}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer ${
              activeScreen === 'pos'
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Bill</span>
            <kbd className="hidden lg:inline-block text-[10px] bg-black/20 text-white px-1 rounded font-mono">
              F9
            </kbd>
          </button>

          {/* User Profile & Role Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors text-left cursor-pointer"
            >
              <div
                className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center"
              >
                {currentUser.name.charAt(0)}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-slate-800 leading-none">{currentUser.name.split(' ')[0]}</p>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {currentUser.role}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {/* User Dropdown */}
            {showUserDropdown && (
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-md shadow-lg border border-slate-200 p-2 z-50">
                <div className="p-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-500">{currentUser.phone}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Shield className="w-3 h-3 text-indigo-600" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                      Role: {currentUser.role}
                    </span>
                  </div>
                </div>

                <div className="py-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 py-1">
                    Switch User
                  </p>
                  {users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setCurrentUser(u);
                        setShowUserDropdown(false);
                        showToast(`Switched account to ${u.name} (${u.role})`, 'info');
                      }}
                      className={`w-full text-left flex items-center justify-between p-2 rounded-sm text-xs transition-colors cursor-pointer ${
                        currentUser.id === u.id
                          ? 'bg-slate-100 text-indigo-900 font-bold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{u.name}</span>
                      <span className="text-[10px] font-medium text-slate-400">{u.role}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setActiveScreen('settings');
                    }}
                    className="w-full text-left p-2 rounded-sm text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Shop Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
