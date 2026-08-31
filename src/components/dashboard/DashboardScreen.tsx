import React from 'react';
import {
  TrendingUp,
  Receipt,
  ShoppingBag,
  Percent,
  Landmark,
  RotateCcw,
  BadgePercent,
  PlusCircle,
  Shirt,
  Users,
  BarChart3,
  CalendarCheck,
  CreditCard,
  QrCode,
  Banknote,
  Building2,
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';

interface DashboardScreenProps {
  onPreviewInvoice: (invoice: any, format: 'thermal80' | 'a4') => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onPreviewInvoice }) => {
  const {
    invoices,
    products,
    customers,
    categories,
    returns,
    dailyClosings,
    setActiveScreen,
    clearCart,
  } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayInvoices = invoices.filter((i) => i.date === todayStr && i.status !== 'cancelled');
  const todayReturns = returns.filter((r) => r.date === todayStr);

  const todayGrossSales = todayInvoices.reduce((sum, i) => sum + i.subtotal, 0);
  const todayDiscount = todayInvoices.reduce((sum, i) => sum + i.itemDiscountTotal + i.overallDiscountAmount, 0);
  const todayGst = todayInvoices.reduce((sum, i) => sum + i.totalGst, 0);
  const todayReturnsAmount = todayReturns.reduce((sum, r) => sum + r.refundAmount, 0);
  const todayNetSales = Math.max(0, todayInvoices.reduce((sum, i) => sum + i.grandTotal, 0) - todayReturnsAmount);
  const todayItemsSold = todayInvoices.reduce((sum, i) => sum + i.items.reduce((s, item) => s + item.qty, 0), 0);

  // Payment Breakdown for Today
  const cashSales = todayInvoices
    .filter((i) => i.paymentMethod === 'cash')
    .reduce((s, i) => s + i.grandTotal, 0);
  const upiSales = todayInvoices
    .filter((i) => i.paymentMethod === 'upi')
    .reduce((s, i) => s + i.grandTotal, 0);
  const cardSales = todayInvoices
    .filter((i) => i.paymentMethod === 'card')
    .reduce((s, i) => s + i.grandTotal, 0);
  const bankSales = todayInvoices
    .filter((i) => i.paymentMethod === 'bank_transfer')
    .reduce((s, i) => s + i.grandTotal, 0);
  const creditSales = todayInvoices
    .filter((i) => i.paymentMethod === 'credit')
    .reduce((s, i) => s + i.grandTotal, 0);

  // Split payment allocations
  todayInvoices
    .filter((i) => i.paymentMethod === 'split' && i.splitDetails)
    .forEach((i) => {
      // already represented
    });

  const lowStockProducts = products.filter((p) => p.stock <= p.reorderLevel);

  // Top Selling Products Calculation
  const productSalesMap: { [prodId: string]: { name: string; qty: number; total: number; category: string } } = {};
  invoices.forEach((inv) => {
    if (inv.status === 'cancelled') return;
    inv.items.forEach((item) => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = {
          name: item.name,
          qty: 0,
          total: 0,
          category: item.category,
        };
      }
      productSalesMap[item.productId].qty += item.qty;
      productSalesMap[item.productId].total += item.totalAmount;
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Top Categories
  const categorySalesMap: { [cat: string]: number } = {};
  invoices.forEach((inv) => {
    if (inv.status === 'cancelled') return;
    inv.items.forEach((item) => {
      categorySalesMap[item.category] = (categorySalesMap[item.category] || 0) + item.totalAmount;
    });
  });

  const topCategories = Object.entries(categorySalesMap)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 4);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Top Welcome & Quick Actions Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 rounded-lg p-6 sm:p-7 text-white border border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded uppercase tracking-wider border border-indigo-400/30">
              REAL-TIME OVERVIEW
            </span>
            <span className="text-xs font-semibold text-slate-400">GST Active</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Today&apos;s Store Performance
          </h2>
          <p className="text-xs text-slate-400">
            Real-time retail sales, tax collection, inventory alerts & terminal activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              clearCart();
              setActiveScreen('pos');
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Bill (F9)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('products')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
          >
            <Shirt className="w-4 h-4" />
            <span>Products</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('daily_closing')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Day Closing</span>
          </button>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {/* Today Sales */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            Today&apos;s Gross
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-mono">
            {formatCurrency(todayGrossSales)}
          </h3>
          <div className="flex items-center gap-1 text-slate-500 text-[11px] font-medium">
            <span>Before discount & tax</span>
          </div>
        </div>

        {/* Today Bills */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            Bills Generated
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-mono">
            {todayInvoices.length}
          </h3>
          <div className="flex items-center gap-1 text-green-600 text-[11px] font-bold">
            <span>Active Terminal</span>
          </div>
        </div>

        {/* Items Sold */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            Items Sold
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-mono">
            {todayItemsSold} pcs
          </h3>
          <div className="flex items-center gap-1 text-slate-500 text-[11px] font-medium">
            <span>Units moved</span>
          </div>
        </div>

        {/* Total Discount */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            Total Discount
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-amber-600 font-mono">
            {formatCurrency(todayDiscount)}
          </h3>
          <div className="flex items-center gap-1 text-amber-600 text-[11px] font-medium">
            <span>Promotions</span>
          </div>
        </div>

        {/* GST Collected */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            GST Collected
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-mono">
            {formatCurrency(todayGst)}
          </h3>
          <div className="flex items-center gap-1 text-indigo-600 text-[11px] font-medium">
            <span>CGST + SGST + IGST</span>
          </div>
        </div>

        {/* Returns */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
            Returns Value
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-rose-600 font-mono">
            {formatCurrency(todayReturnsAmount)}
          </h3>
          <div className="flex items-center gap-1 text-rose-600 text-[11px] font-medium">
            <span>{todayReturns.length} refunds</span>
          </div>
        </div>

        {/* Net Sales */}
        <div className="p-5 rounded-lg bg-slate-900 text-white border border-slate-800 shadow-sm space-y-2 col-span-2 sm:col-span-1">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Net Revenue
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
            {formatCurrency(todayNetSales)}
          </h3>
          <div className="flex items-center gap-1 text-slate-400 text-[11px] font-medium">
            <span>Net inflow today</span>
          </div>
        </div>
      </div>

      {/* Payment Summary Breakdown */}
      <div className="p-6 bg-white rounded-lg border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Payment Breakdown</h3>
            <p className="text-xs text-slate-500">Real-time split of today&apos;s collections by tender</p>
          </div>
          <span className="text-xs font-bold text-slate-600 font-mono bg-slate-100 px-2.5 py-1 rounded">
            Total: {formatCurrency(todayNetSales)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Banknote className="w-4 h-4 text-emerald-600" />
              <span>Cash</span>
            </div>
            <p className="text-base font-bold text-slate-900 font-mono">
              {formatCurrency(cashSales)}
            </p>
          </div>

          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <QrCode className="w-4 h-4 text-indigo-600" />
              <span>UPI / QR</span>
            </div>
            <p className="text-base font-bold text-slate-900 font-mono">
              {formatCurrency(upiSales)}
            </p>
          </div>

          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <CreditCard className="w-4 h-4 text-blue-600" />
              <span>Card POS</span>
            </div>
            <p className="text-base font-bold text-slate-900 font-mono">
              {formatCurrency(cardSales)}
            </p>
          </div>

          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Building2 className="w-4 h-4 text-purple-600" />
              <span>Bank IMPS</span>
            </div>
            <p className="text-base font-bold text-slate-900 font-mono">
              {formatCurrency(bankSales)}
            </p>
          </div>

          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Percent className="w-4 h-4 text-amber-600" />
              <span>Credit Due</span>
            </div>
            <p className="text-base font-bold text-slate-900 font-mono">
              {formatCurrency(creditSales)}
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Top Products & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="p-6 bg-white rounded-lg border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Top Selling Items</h3>
              <p className="text-xs text-slate-500">Highest volume moving apparel</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen('reports')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
            >
              <span>View Report</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {topProducts.map((p, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-sm bg-slate-100 font-bold text-[11px] flex items-center justify-center text-slate-600">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 line-clamp-1">{p.name}</p>
                    <span className="text-[11px] text-slate-400">{p.category}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 font-mono">
                    {formatCurrency(p.total)}
                  </p>
                  <p className="text-[11px] text-green-600 font-semibold">{p.qty} sold</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Warnings */}
        <div className="p-6 bg-white rounded-lg border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Low Stock Warnings</h3>
                <p className="text-xs text-slate-500">Items below reorder threshold</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen('inventory')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Inventory ({lowStockProducts.length})
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-green-600 font-medium py-6 text-center">
              All stock levels are healthy. No replenishment needed.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.slice(0, 5).map((prod) => (
                <div key={prod.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{prod.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      SKU: {prod.sku} • Size: {prod.size}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant={prod.stock === 0 ? 'danger' : 'warning'} size="sm">
                      {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} left (Min: ${prod.reorderLevel})`}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Recent Invoices</h3>
            <p className="text-xs text-slate-500">Latest completed customer transactions</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen('invoices')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
          >
            <span>All Invoices</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-widest border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Invoice #</th>
                <th className="px-6 py-3">Date / Time</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Items</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3 text-right">Grand Total</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.slice(0, 5).map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-mono font-bold text-indigo-700">{inv.invoiceNumber}</td>
                  <td className="px-6 py-3.5 text-slate-500">
                    {formatDate(inv.date)} • {inv.time}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-slate-800">{inv.customerName}</td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {inv.items.reduce((s, i) => s + i.qty, 0)} pcs
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="font-bold uppercase text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {inv.paymentMethod}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                    {formatCurrency(inv.grandTotal)}
                  </td>
                  <td className="px-6 py-3.5 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => onPreviewInvoice(inv, 'thermal80')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-[11px] transition-colors cursor-pointer"
                    >
                      Print
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewInvoice(inv, 'a4')}
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded text-[11px] transition-colors cursor-pointer"
                    >
                      A4 PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
