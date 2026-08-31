import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Receipt,
  FileText,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Customer } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { QuickAddCustomerModal } from '../pos/QuickAddCustomerModal';
import { CustomerDetailModal } from './CustomerDetailModal';

interface CustomersScreenProps {
  onPreviewInvoice: (invoice: any, format: 'thermal80' | 'a4') => void;
}

export const CustomersScreen: React.FC<CustomersScreenProps> = ({ onPreviewInvoice }) => {
  const { customers } = useApp();

  const [search, setSearch] = useState('');
  const [addCustomerOpen, setAddCustomerOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.city && c.city.toLowerCase().includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Customer Accounts & Loyalty
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Manage repeat textile clients, loyalty points, WhatsApp contacts, and lifetime bills.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddCustomerOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm shadow-indigo-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-neutral-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by customer name, mobile number, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/70 text-neutral-500 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Mobile / WhatsApp</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-center">Total Bills</th>
                <th className="py-3 px-4 text-center">Loyalty Points</th>
                <th className="py-3 px-4 text-right">Lifetime Spent</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                    <p className="font-bold text-neutral-600">No customers found</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-neutral-900">{cust.name}</p>
                      {cust.gstin && (
                        <span className="text-[10px] font-mono text-neutral-400">
                          GST: {cust.gstin}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-neutral-700">
                      {cust.phone}
                    </td>
                    <td className="py-3 px-4 text-neutral-600">
                      {cust.city ? `${cust.city}, ${cust.state || ''}` : 'Local'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold bg-neutral-100 text-neutral-800 px-2 py-0.5 rounded">
                        {cust.totalBills}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-extrabold text-amber-600 font-mono">
                        {cust.loyaltyPoints} pts
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-extrabold text-neutral-900">
                      {formatCurrency(cust.totalPurchases)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(cust)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>History</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      <QuickAddCustomerModal
        isOpen={addCustomerOpen}
        onClose={() => setAddCustomerOpen(false)}
      />

      {/* Customer Detail & Invoices Modal */}
      <CustomerDetailModal
        isOpen={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        customer={selectedCustomer}
        onPreviewInvoice={(inv, fmt) => onPreviewInvoice(inv, fmt)}
      />
    </div>
  );
};
