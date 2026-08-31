import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Printer,
  Receipt,
  MessageSquare,
  Eye,
  Filter,
  Ban,
  Calendar,
  CreditCard,
  QrCode,
  Banknote,
  Building2,
  Tag,
  Split,
  Share2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { InvoicePreviewModal } from './InvoicePreviewModal';
import { sendWhatsAppInvoice, generateWhatsAppWebUrl, buildInvoiceWhatsAppMessage } from '../../utils/whatsapp';

interface InvoicesScreenProps {
  onPreviewInvoice: (invoice: Invoice, format: 'thermal80' | 'a4') => void;
}

export const InvoicesScreen: React.FC<InvoicesScreenProps> = ({ onPreviewInvoice }) => {
  const { invoices, shopSettings, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'custom'>('all');
  const [customDate, setCustomDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'cancelled'>('all');

  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [previewFormat, setPreviewFormat] = useState<'thermal80' | 'a4'>('thermal80');

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerPhone.includes(q);

      const matchesPayment =
        paymentFilter === 'all' || inv.paymentMethod.toLowerCase() === paymentFilter.toLowerCase();

      let matchesDate = true;
      if (dateFilter === 'today') {
        matchesDate = inv.date === todayStr;
      } else if (dateFilter === 'custom' && customDate) {
        matchesDate = inv.date === customDate;
      }

      let matchesStatus = true;
      if (statusFilter !== 'all') {
        matchesStatus = inv.status === statusFilter;
      }

      return matchesSearch && matchesPayment && matchesDate && matchesStatus;
    });
  }, [invoices, search, paymentFilter, dateFilter, customDate, statusFilter, todayStr]);

  const totalInvoicesCount = filteredInvoices.length;
  const totalInvoicesAmount = filteredInvoices
    .filter((i) => i.status !== 'cancelled')
    .reduce((s, i) => s + i.grandTotal, 0);
  const totalGstCollected = filteredInvoices
    .filter((i) => i.status !== 'cancelled')
    .reduce((s, i) => s + i.totalGst, 0);
  const avgBillValue = totalInvoicesCount > 0 ? Math.round(totalInvoicesAmount / totalInvoicesCount) : 0;

  const handleSendWhatsAppQuick = async (invoice: Invoice) => {
    const phone = invoice.customerWhatsapp || invoice.customerPhone;
    if (!phone || phone.trim().length < 10) {
      showToast('No customer WhatsApp / mobile number provided.', 'warning');
      return;
    }

    const res = await sendWhatsAppInvoice(invoice, shopSettings);
    if (res.success && res.method === 'cloud_api') {
      showToast('Invoice sent via WhatsApp Cloud API!', 'success');
    } else {
      const msg = buildInvoiceWhatsAppMessage(invoice, shopSettings);
      const url = generateWhatsAppWebUrl(phone, msg);
      window.open(url, '_blank');
      showToast('Opening WhatsApp Web invoice link...', 'info');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Invoices & Tax Billing Records
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit past bills, print thermal receipts, generate A4 tax invoices, and dispatch WhatsApp invoices.
          </p>
        </div>
      </div>

      {/* 4 Stat KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Invoices
          </span>
          <p className="text-2xl font-bold text-slate-900 font-mono">{totalInvoicesCount}</p>
          <p className="text-[11px] text-slate-500">Filtered records</p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Sales Value
          </span>
          <p className="text-2xl font-bold text-indigo-700 font-mono">
            {formatCurrency(totalInvoicesAmount)}
          </p>
          <p className="text-[11px] text-slate-500">Excl. cancelled bills</p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            GST Collected
          </span>
          <p className="text-2xl font-bold text-slate-800 font-mono">
            {formatCurrency(totalGstCollected)}
          </p>
          <p className="text-[11px] text-slate-500">CGST + SGST + IGST</p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Average Bill Value
          </span>
          <p className="text-2xl font-bold text-green-700 font-mono">
            {formatCurrency(avgBillValue)}
          </p>
          <p className="text-[11px] text-slate-500">Per transaction</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search invoice number, customer name, mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
            />
          </div>

          {/* Payment Method */}
          <div>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white font-medium text-slate-700"
            >
              <option value="all">All Payment Modes</option>
              <option value="cash">Cash Only</option>
              <option value="upi">UPI / QR Only</option>
              <option value="card">Card POS Only</option>
              <option value="bank_transfer">Bank Transfer Only</option>
              <option value="credit">Credit / Due Only</option>
              <option value="split">Split Payment Only</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white font-medium text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed Only</option>
              <option value="cancelled">Cancelled Only</option>
            </select>
          </div>
        </div>

        {/* Date Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs pt-1 border-t border-slate-100">
          <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
            Date Filter:
          </span>
          <button
            type="button"
            onClick={() => setDateFilter('all')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              dateFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Dates
          </button>
          <button
            type="button"
            onClick={() => setDateFilter('today')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              dateFilter === 'today'
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100'
            }`}
          >
            Today&apos;s Invoices
          </button>

          <div className="flex items-center gap-1">
            <input
              type="date"
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setDateFilter('custom');
              }}
              className="text-xs px-2 py-1 rounded border border-slate-200 bg-white text-slate-700"
            />
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4 text-center">Items</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Taxable</th>
                <th className="py-3 px-4 text-right">GST</th>
                <th className="py-3 px-4 text-right">Grand Total</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-600">No invoices found</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      <div className="font-medium text-slate-700">{formatDate(inv.date)}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{inv.time}</div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{inv.customerName}</p>
                      <p className="text-[10px] font-mono text-slate-500">{inv.customerPhone}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-semibold text-slate-700">
                        {inv.items.reduce((s, i) => s + i.qty, 0)} pcs
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600">
                      {formatCurrency(inv.taxableAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600">
                      {formatCurrency(inv.totalGst)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant={inv.status === 'cancelled' ? 'danger' : 'success'} size="sm">
                        {inv.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewInvoice(inv);
                          setPreviewFormat('thermal80');
                        }}
                        className="p-1.5 rounded text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                        title="Print 80mm Thermal Receipt"
                      >
                        <Receipt className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPreviewInvoice(inv);
                          setPreviewFormat('a4');
                        }}
                        className="p-1.5 rounded text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                        title="Print A4 Tax Invoice"
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendWhatsAppQuick(inv)}
                        className="p-1.5 rounded text-green-600 hover:text-green-700 hover:bg-green-50 transition-colors cursor-pointer"
                        title="Send via WhatsApp"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
