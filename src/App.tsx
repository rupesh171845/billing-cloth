import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { NotificationToast } from './components/common/NotificationToast';
import { InvoicePreviewModal } from './components/invoices/InvoicePreviewModal';
import { Invoice } from './types';

// Screens
import { POSScreen } from './components/pos/POSScreen';
import { DashboardScreen } from './components/dashboard/DashboardScreen';
import { ProductsScreen } from './components/products/ProductsScreen';
import { InventoryScreen } from './components/inventory/InventoryScreen';
import { SuppliersScreen } from './components/suppliers/SuppliersScreen';
import { CustomersScreen } from './components/customers/CustomersScreen';
import { InvoicesScreen } from './components/invoices/InvoicesScreen';
import { ReturnsScreen } from './components/returns/ReturnsScreen';
import { ReportsScreen } from './components/reports/ReportsScreen';
import { DailyClosingScreen } from './components/reports/DailyClosingScreen';
import { SettingsScreen } from './components/settings/SettingsScreen';
import { UsersScreen } from './components/users/UsersScreen';

const MainLayout: React.FC = () => {
  const { activeScreen, setActiveScreen, cart, completeBill, showToast } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [previewFormat, setPreviewFormat] = useState<'thermal80' | 'a4'>('thermal80');

  // Handle global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F2: Focus POS Product Search
      if (e.key === 'F2') {
        e.preventDefault();
        setActiveScreen('pos');
        setTimeout(() => {
          document.getElementById('pos-product-search')?.focus();
        }, 100);
      }
      // F4: Focus POS Customer Phone
      else if (e.key === 'F4') {
        e.preventDefault();
        setActiveScreen('pos');
        setTimeout(() => {
          document.getElementById('pos-customer-phone')?.focus();
        }, 100);
      }
      // F8: Focus Payment Method
      else if (e.key === 'F8') {
        e.preventDefault();
        setActiveScreen('pos');
        setTimeout(() => {
          document.getElementById('pos-payment-methods')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
      // F9: Complete Bill
      else if (e.key === 'F9') {
        e.preventDefault();
        if (activeScreen === 'pos' && cart.length > 0) {
          completeBill();
        } else if (activeScreen !== 'pos') {
          setActiveScreen('pos');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeScreen, cart, completeBill, setActiveScreen]);

  const handlePreviewInvoice = (invoice: Invoice, format: 'thermal80' | 'a4') => {
    setPreviewInvoice(invoice);
    setPreviewFormat(format);
  };

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'pos':
        return <POSScreen onPreviewInvoice={handlePreviewInvoice} />;
      case 'dashboard':
        return <DashboardScreen onPreviewInvoice={handlePreviewInvoice} />;
      case 'products':
        return <ProductsScreen />;
      case 'inventory':
        return <InventoryScreen />;
      case 'suppliers':
        return <SuppliersScreen />;
      case 'customers':
        return <CustomersScreen onPreviewInvoice={handlePreviewInvoice} />;
      case 'invoices':
        return <InvoicesScreen onPreviewInvoice={handlePreviewInvoice} />;
      case 'returns':
        return <ReturnsScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'daily_closing':
        return <DailyClosingScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'users':
        return <UsersScreen />;
      default:
        return <POSScreen onPreviewInvoice={handlePreviewInvoice} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans antialiased text-slate-800 select-none">
      {/* Sidebar Navigation */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-hidden bg-slate-50">
          {renderActiveScreen()}
        </main>
      </div>

      {/* Notification Toast */}
      <NotificationToast />

      {/* Invoice Preview Modal */}
      <InvoicePreviewModal
        invoice={previewInvoice}
        isOpen={!!previewInvoice}
        onClose={() => setPreviewInvoice(null)}
        defaultFormat={previewFormat}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
