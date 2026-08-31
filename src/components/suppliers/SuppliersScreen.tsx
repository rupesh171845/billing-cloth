import React, { useState } from 'react';
import {
  Truck,
  Plus,
  Search,
  Building,
  Phone,
  Mail,
  MapPin,
  FileSpreadsheet,
  FileText,
  BadgePercent,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Supplier } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { NewPurchaseModal } from './NewPurchaseModal';

export const SuppliersScreen: React.FC = () => {
  const { suppliers, purchases, addSupplier } = useApp();

  const [activeTab, setActiveTab] = useState<'purchases' | 'suppliers'>('purchases');
  const [search, setSearch] = useState('');
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [addSupplierModalOpen, setAddSupplierModalOpen] = useState(false);

  // New Supplier Form State
  const [newSupName, setNewSupName] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupGstin, setNewSupGstin] = useState('');
  const [newSupAddress, setNewSupAddress] = useState('');
  const [newSupCity, setNewSupCity] = useState('');
  const [newSupState, setNewSupState] = useState('Gujarat');

  const filteredSuppliers = suppliers.filter((s) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.phone.includes(q) ||
      s.city.toLowerCase().includes(q) ||
      (s.gstin && s.gstin.toLowerCase().includes(q))
    );
  });

  const filteredPurchases = purchases.filter((p) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      p.supplierName.toLowerCase().includes(q) ||
      p.invoiceNumber.toLowerCase().includes(q)
    );
  });

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName.trim() || !newSupPhone.trim()) return;

    addSupplier({
      name: newSupName.trim(),
      phone: newSupPhone.trim(),
      email: newSupEmail.trim() || undefined,
      gstin: newSupGstin.trim() || undefined,
      address: newSupAddress.trim() || undefined,
      city: newSupCity.trim() || 'Surat',
      state: newSupState.trim() || 'Gujarat',
      totalPurchases: 0,
      balanceDue: 0,
    });

    setNewSupName('');
    setNewSupPhone('');
    setNewSupEmail('');
    setNewSupGstin('');
    setNewSupAddress('');
    setAddSupplierModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Suppliers & Inward Purchases
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Manage textile mills, weavers, vendors, and inward stock purchase entries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAddSupplierModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Supplier</span>
          </button>

          <button
            type="button"
            onClick={() => setPurchaseModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Truck className="w-4 h-4" />
            <span>New Stock Inward Entry</span>
          </button>
        </div>
      </div>

      {/* Tab bar & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-neutral-200 shadow-xs">
        <div className="flex bg-neutral-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('purchases')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'purchases'
                ? 'bg-white text-neutral-900 shadow-xs'
                : 'text-neutral-600'
            }`}
          >
            Inward Purchase Bills ({purchases.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('suppliers')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'suppliers'
                ? 'bg-white text-neutral-900 shadow-xs'
                : 'text-neutral-600'
            }`}
          >
            Supplier Directory ({suppliers.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search supplier, bill number, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Tab 1: Purchases List */}
      {activeTab === 'purchases' && (
        <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50/70 text-neutral-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Supplier Name</th>
                  <th className="py-3 px-4">GSTIN</th>
                  <th className="py-3 px-4 text-center">Items Inward</th>
                  <th className="py-3 px-4 text-right">Taxable Amount</th>
                  <th className="py-3 px-4 text-right">GST Total</th>
                  <th className="py-3 px-4 text-right">Grand Total</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredPurchases.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-900">
                      {p.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-neutral-500">{formatDate(p.date)}</td>
                    <td className="py-3 px-4 font-bold text-neutral-900">{p.supplierName}</td>
                    <td className="py-3 px-4 font-mono text-neutral-500">
                      {p.supplierGstin || 'Unregistered'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-semibold text-neutral-700">
                        {p.items.reduce((s, i) => s + i.quantity, 0)} pcs
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-neutral-700">
                      {formatCurrency(p.subtotal)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-neutral-700">
                      {formatCurrency(p.totalGst)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-extrabold text-neutral-900">
                      {formatCurrency(p.grandTotal)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant="success" size="sm">
                        COMPLETED
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Suppliers Directory */}
      {activeTab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSuppliers.map((s) => (
            <div
              key={s.id}
              className="p-5 bg-white rounded-3xl border border-neutral-200 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-neutral-900">{s.name}</h4>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      {s.gstin ? `GST: ${s.gstin}` : 'Unregistered Vendor'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1 text-xs text-neutral-600">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="font-mono">{s.phone}</span>
                </div>
                {s.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{s.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                  <span>
                    {s.city}, {s.state}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">
                    Total Inward
                  </span>
                  <p className="font-bold font-mono text-neutral-900">
                    {formatCurrency(s.totalPurchases)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">
                    Balance Due
                  </span>
                  <p className="font-bold font-mono text-rose-600">
                    {formatCurrency(s.balanceDue)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Purchase Inward Modal */}
      <NewPurchaseModal
        isOpen={purchaseModalOpen}
        onClose={() => setPurchaseModalOpen(false)}
      />

      {/* Add Supplier Modal */}
      <Modal
        isOpen={addSupplierModalOpen}
        onClose={() => setAddSupplierModalOpen(false)}
        title="Add New Mill / Supplier"
        subtitle="Register textile manufacturer or wholesale vendor"
        maxWidth="md"
      >
        <form onSubmit={handleCreateSupplier} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Supplier / Mill Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Surat Silk Mills Ltd."
              value={newSupName}
              onChange={(e) => setNewSupName(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
                Phone *
              </label>
              <input
                type="tel"
                required
                placeholder="9876543210"
                value={newSupPhone}
                onChange={(e) => setNewSupPhone(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
                GSTIN
              </label>
              <input
                type="text"
                placeholder="24ABCDE1234F1Z5"
                value={newSupGstin}
                onChange={(e) => setNewSupGstin(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
                City
              </label>
              <input
                type="text"
                placeholder="Surat"
                value={newSupCity}
                onChange={(e) => setNewSupCity(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
                State
              </label>
              <input
                type="text"
                placeholder="Gujarat"
                value={newSupState}
                onChange={(e) => setNewSupState(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => setAddSupplierModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
            >
              <Check className="w-4 h-4" />
              <span>Save Supplier</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
