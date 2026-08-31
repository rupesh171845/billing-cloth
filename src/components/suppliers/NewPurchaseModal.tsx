import React, { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { Modal } from '../common/Modal';
import { PurchaseItem, Supplier } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';

interface NewPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewPurchaseModal: React.FC<NewPurchaseModalProps> = ({ isOpen, onClose }) => {
  const { suppliers, products, addPurchase, showToast } = useApp();

  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // Line items
  const [items, setItems] = useState<
    {
      productId: string;
      quantity: number;
      purchasePrice: number;
      gstRate: number;
    }[]
  >([
    {
      productId: products[0]?.id || '',
      quantity: 10,
      purchasePrice: products[0]?.purchasePrice || 400,
      gstRate: products[0]?.gstRate || 5,
    },
  ]);

  const handleProductChange = (index: number, pId: string) => {
    const prod = products.find((p) => p.id === pId);
    if (!prod) return;
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      productId: pId,
      purchasePrice: prod.purchasePrice,
      gstRate: prod.gstRate,
    };
    setItems(updated);
  };

  const handleItemChange = (index: number, field: string, value: number) => {
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    setItems(updated);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      {
        productId: products[0]?.id || '',
        quantity: 10,
        purchasePrice: products[0]?.purchasePrice || 400,
        gstRate: products[0]?.gstRate || 5,
      },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // Calculations
  let subtotal = 0;
  let totalGst = 0;

  const processedItems: PurchaseItem[] = items.map((item) => {
    const prod = products.find((p) => p.id === item.productId);
    const lineSubtotal = item.quantity * item.purchasePrice;
    const lineGst = lineSubtotal * (item.gstRate / 100);
    const lineTotal = lineSubtotal + lineGst;

    subtotal += lineSubtotal;
    totalGst += lineGst;

    return {
      productId: item.productId,
      name: prod?.name || 'Product',
      sku: prod?.sku || 'SKU',
      size: prod?.size || 'Standard',
      quantity: item.quantity,
      purchasePrice: item.purchasePrice,
      gstRate: item.gstRate,
      taxableAmount: lineSubtotal,
      gstAmount: lineGst,
      totalAmount: lineTotal,
    };
  });

  const grandTotal = Math.round(subtotal + totalGst);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup) {
      showToast('Please select a supplier.', 'error');
      return;
    }
    if (!invoiceNumber.trim()) {
      showToast("Please enter supplier's invoice number.", 'error');
      return;
    }

    addPurchase({
      supplierId: sup.id,
      supplierName: sup.name,
      supplierGstin: sup.gstin,
      invoiceNumber: invoiceNumber.trim(),
      date,
      items: processedItems,
      subtotal,
      totalGst,
      grandTotal,
      status: 'completed',
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Purchase Entry (Stock Inward)"
      subtitle="Inward goods from mill/manufacturer and increase warehouse inventory"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Supplier & Bill Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Select Supplier *
            </label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden bg-white"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Supplier Invoice No *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. SSM/2026/088"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Purchase Date *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Item rows */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
              Purchase Items (Inward Stock)
            </label>
            <button
              type="button"
              onClick={addItemRow}
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another Item</span>
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar p-1">
            {items.map((row, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200 grid grid-cols-12 gap-2 items-center text-xs"
              >
                <div className="col-span-5">
                  <label className="block text-[10px] text-neutral-400 font-semibold uppercase">
                    Product
                  </label>
                  <select
                    value={row.productId}
                    onChange={(e) => handleProductChange(idx, e.target.value)}
                    className="w-full text-xs bg-white rounded border border-neutral-300 p-1 font-semibold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.size})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] text-neutral-400 font-semibold uppercase">
                    Qty Inward
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={row.quantity}
                    onChange={(e) =>
                      handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)
                    }
                    className="w-full text-xs bg-white rounded border border-neutral-300 p-1 font-mono font-bold"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] text-neutral-400 font-semibold uppercase">
                    Cost Rate (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={row.purchasePrice}
                    onChange={(e) =>
                      handleItemChange(idx, 'purchasePrice', parseFloat(e.target.value) || 0)
                    }
                    className="w-full text-xs bg-white rounded border border-neutral-300 p-1 font-mono font-bold"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] text-neutral-400 font-semibold uppercase">
                    GST %
                  </label>
                  <select
                    value={row.gstRate}
                    onChange={(e) => handleItemChange(idx, 'gstRate', parseInt(e.target.value))}
                    className="w-full text-xs bg-white rounded border border-neutral-300 p-1 font-bold"
                  >
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                  </select>
                </div>

                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItemRow(idx)}
                    className="p-1 text-neutral-400 hover:text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals Summary */}
        <div className="p-3 bg-neutral-900 text-white rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase">
              Total Purchase Value
            </span>
            <p className="text-xs text-neutral-300">
              Taxable: {formatCurrency(subtotal)} • GST: {formatCurrency(totalGst)}
            </p>
          </div>
          <p className="text-xl font-black font-mono text-emerald-400">
            {formatCurrency(grandTotal)}
          </p>
        </div>

        {/* Action */}
        <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
          >
            <Check className="w-4 h-4" />
            <span>Complete Inward & Add Stock</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
