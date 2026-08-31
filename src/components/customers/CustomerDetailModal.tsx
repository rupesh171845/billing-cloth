import React from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Receipt,
  FileText,
  MessageSquare,
  Printer,
  X,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Customer, Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onPreviewInvoice: (invoice: Invoice, format: 'thermal80' | 'a4') => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  isOpen,
  onClose,
  customer,
  onPreviewInvoice,
}) => {
  const { invoices } = useApp();

  if (!customer) return null;

  // Filter invoices for this customer
  const customerInvoices = invoices.filter(
    (inv) =>
      inv.customerId === customer.id ||
      inv.customerPhone === customer.phone ||
      (inv.customerName.toLowerCase() === customer.name.toLowerCase() && customer.name !== 'Walk-in Customer')
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Customer Profile & Purchase History"
      subtitle={`Customer account #${customer.phone}`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Customer Header Card */}
        <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-lg">
              {customer.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-neutral-900">{customer.name}</h3>
              <p className="text-xs text-neutral-500 font-mono flex items-center gap-1">
                <Phone className="w-3 h-3 text-neutral-400" />
                {customer.phone}
              </p>
            </div>
          </div>

          <div className="space-y-1 text-xs text-neutral-600">
            {customer.email && (
              <p className="flex items-center gap-1.5 truncate">
                <Mail className="w-3 h-3 text-neutral-400" />
                <span>{customer.email}</span>
              </p>
            )}
            {customer.address && (
              <p className="flex items-center gap-1.5 truncate">
                <MapPin className="w-3 h-3 text-neutral-400" />
                <span>
                  {customer.address}, {customer.city}
                </span>
              </p>
            )}
            {customer.gstin && (
              <p className="font-mono text-neutral-700">
                GSTIN: <strong>{customer.gstin}</strong>
              </p>
            )}
          </div>

          {/* Metrics */}
          <div className="bg-white p-3 rounded-xl border border-neutral-200/80 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] font-bold text-neutral-400 uppercase">
                Loyalty Points
              </span>
              <p className="text-base font-black text-amber-600 font-mono">
                {customer.loyaltyPoints} pts
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-neutral-400 uppercase">
                Total Spent
              </span>
              <p className="text-base font-black text-indigo-900 font-mono">
                {formatCurrency(customer.totalPurchases)}
              </p>
            </div>
          </div>
        </div>

        {/* Invoices History Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
            Past Bills & Invoices ({customerInvoices.length})
          </h4>

          {customerInvoices.length === 0 ? (
            <p className="text-xs text-neutral-400 text-center py-6">
              No bills recorded for this customer yet.
            </p>
          ) : (
            <div className="max-h-60 overflow-y-auto custom-scrollbar border border-neutral-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Invoice #</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Items</th>
                    <th className="py-2.5 px-3">Mode</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {customerInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-neutral-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-900">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-2.5 px-3 text-neutral-500">{formatDate(inv.date)}</td>
                      <td className="py-2.5 px-3 text-neutral-700">
                        {inv.items.reduce((s, i) => s + i.qty, 0)} pcs
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[10px] font-bold uppercase bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-700">
                          {inv.paymentMethod}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-neutral-900">
                        {formatCurrency(inv.grandTotal)}
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => onPreviewInvoice(inv, 'thermal80')}
                          className="px-2 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-[10px]"
                        >
                          Print
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewInvoice(inv, 'a4')}
                          className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[10px]"
                        >
                          A4
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
