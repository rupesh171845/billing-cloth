import React, { useState } from 'react';
import {
  RotateCcw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  ArrowRight,
  CreditCard,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Invoice, ReturnItem } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export const ReturnsScreen: React.FC = () => {
  const { invoices, returns, processReturn, showToast, currentUser } = useApp();

  const [invoiceLookup, setInvoiceLookup] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Return item selection state: { [productId]: { selected: boolean, returnQty: number, reason: string } }
  const [returnItemsState, setReturnItemsState] = useState<{
    [productId: string]: { selected: boolean; returnQty: number; reason: string };
  }>({});

  const [refundMode, setRefundMode] = useState<'cash' | 'credit_note' | 'upi'>('cash');
  const [returnNotes, setReturnNotes] = useState('');

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceLookup.trim()) return;

    const found = invoices.find(
      (i) => i.invoiceNumber.toLowerCase() === invoiceLookup.trim().toLowerCase()
    );

    if (!found) {
      showToast(`Invoice "${invoiceLookup}" not found.`, 'error');
      setSelectedInvoice(null);
      return;
    }

    if (found.status === 'cancelled') {
      showToast('This invoice is already cancelled. Cannot process return.', 'error');
      setSelectedInvoice(null);
      return;
    }

    setSelectedInvoice(found);

    // Initialize return state
    const initState: any = {};
    found.items.forEach((item) => {
      initState[item.productId] = {
        selected: false,
        returnQty: 1,
        reason: 'Size / Fit Issue',
      };
    });
    setReturnItemsState(initState);
  };

  const handleToggleItem = (productId: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        selected: !prev[productId]?.selected,
      },
    }));
  };

  const handleQtyChange = (productId: string, qty: number, maxQty: number) => {
    const validQty = Math.min(Math.max(1, qty), maxQty);
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        returnQty: validQty,
      },
    }));
  };

  const handleReasonChange = (productId: string, reason: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        reason,
      },
    }));
  };

  // Calculate refund amount
  const selectedItemsToReturn: ReturnItem[] = [];
  let calculatedRefund = 0;

  if (selectedInvoice) {
    selectedInvoice.items.forEach((item) => {
      const state = returnItemsState[item.productId];
      if (state && state.selected) {
        const itemUnitPrice = (item.taxableAmount + item.cgstAmount + item.sgstAmount + item.igstAmount) / item.qty;
        const lineRefund = Math.round(itemUnitPrice * state.returnQty);
        calculatedRefund += lineRefund;

        selectedItemsToReturn.push({
          productId: item.productId,
          name: item.name,
          sku: item.sku,
          size: item.size,
          color: item.color,
          originalQty: item.qty,
          returnQty: state.returnQty,
          rate: item.rate,
          itemDiscountAmount: (item.discountAmount / item.qty) * state.returnQty,
          taxableAmount: (item.taxableAmount / item.qty) * state.returnQty,
          gstRate: item.gstRate,
          refundAmount: lineRefund,
        });
      }
    });
  }

  const handleProcessReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    if (selectedItemsToReturn.length === 0) {
      showToast('Please select at least one item to return.', 'error');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    processReturn({
      originalInvoiceId: selectedInvoice.id,
      originalInvoiceNumber: selectedInvoice.invoiceNumber,
      date: todayStr,
      customerId: selectedInvoice.customerId,
      customerName: selectedInvoice.customerName,
      customerPhone: selectedInvoice.customerPhone,
      items: selectedItemsToReturn,
      refundAmount: calculatedRefund,
      refundMethod: refundMode,
      reason: returnNotes || 'Customer return / exchange',
      processedBy: currentUser.name,
    });

    // Reset
    setSelectedInvoice(null);
    setInvoiceLookup('');
    setReturnNotes('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Returns, Exchanges & Credit Notes
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Lookup original invoice, select return items, restock inventory, and issue cash/credit note refunds.
          </p>
        </div>
      </div>

      {/* Invoice Lookup Form */}
      <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Lookup Customer Invoice
        </h3>

        <form onSubmit={handleLookup} className="flex gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              placeholder="Enter Invoice Number (e.g. INV-001001)..."
              value={invoiceLookup}
              onChange={(e) => setInvoiceLookup(e.target.value)}
              className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none font-mono uppercase bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs sm:text-sm font-semibold shadow-xs cursor-pointer transition-colors"
          >
            Find Invoice
          </button>
        </form>

        {/* Selected Invoice Return Interface */}
        {selectedInvoice && (
          <form onSubmit={handleProcessReturn} className="pt-4 border-t border-slate-200 space-y-5">
            {/* Invoice Info Card */}
            <div className="p-3.5 bg-indigo-50/60 rounded-md border border-indigo-200 flex flex-col sm:flex-row justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-700">Invoice Details</span>
                <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                  {selectedInvoice.invoiceNumber}
                </p>
                <p className="text-slate-600">
                  Customer: <strong>{selectedInvoice.customerName}</strong> ({selectedInvoice.customerPhone})
                </p>
              </div>
              <div className="sm:text-right">
                <span className="text-[10px] font-bold uppercase text-indigo-700">Billed Amount</span>
                <p className="text-sm font-bold font-mono text-indigo-900 mt-0.5">
                  {formatCurrency(selectedInvoice.grandTotal)}
                </p>
                <p className="text-slate-500">Date: {formatDate(selectedInvoice.date)}</p>
              </div>
            </div>

            {/* Returnable Items Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Select Items to Return / Exchange
              </label>

              <div className="space-y-2 border border-slate-200 rounded-md p-3 bg-slate-50/50">
                {selectedInvoice.items.map((item) => {
                  const state = returnItemsState[item.productId] || {
                    selected: false,
                    returnQty: 1,
                    reason: 'Size / Fit Issue',
                  };

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-md border transition-all ${
                        state.selected
                          ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/20'
                          : 'bg-white/80 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex items-center gap-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={state.selected}
                            onChange={() => handleToggleItem(item.productId)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                          />
                          <div>
                            <p className="text-xs font-bold text-slate-900">{item.name}</p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              SKU: {item.sku} • Size: {item.size} • Billed Qty: {item.qty}
                            </p>
                          </div>
                        </label>

                        {state.selected && (
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-500">Return Qty:</span>
                              <input
                                type="number"
                                min="1"
                                max={item.qty}
                                value={state.returnQty}
                                onChange={(e) =>
                                  handleQtyChange(
                                    item.productId,
                                    parseInt(e.target.value) || 1,
                                    item.qty
                                  )
                                }
                                className="w-14 text-center text-xs font-bold px-2 py-1 rounded border border-slate-200 bg-white"
                              />
                            </div>

                            <select
                              value={state.reason}
                              onChange={(e) => handleReasonChange(item.productId, e.target.value)}
                              className="text-xs px-2.5 py-1 rounded border border-slate-200 bg-white font-medium text-slate-700"
                            >
                              <option value="Size / Fit Issue">Size / Fit Issue</option>
                              <option value="Fabric Defect / Damage">Fabric Defect / Damage</option>
                              <option value="Color / Style Mismatch">Color / Style Mismatch</option>
                              <option value="Customer Changed Mind">Customer Changed Mind</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Refund Configuration & Total */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                    Refund Mode
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setRefundMode('cash')}
                      className={`py-2 rounded-md border cursor-pointer transition-colors ${
                        refundMode === 'cash'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Cash Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => setRefundMode('credit_note')}
                      className={`py-2 rounded-md border cursor-pointer transition-colors ${
                        refundMode === 'credit_note'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Credit Note
                    </button>
                    <button
                      type="button"
                      onClick={() => setRefundMode('upi')}
                      className={`py-2 rounded-md border cursor-pointer transition-colors ${
                        refundMode === 'upi'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      UPI Transfer
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                    Internal Notes / Comments
                  </label>
                  <input
                    type="text"
                    placeholder="Optional return inspection remarks"
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  />
                </div>
              </div>

              {/* Total Refund Banner */}
              <div className="p-4 rounded-lg bg-slate-900 text-white flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Total Refund Amount
                  </span>
                  <p className="text-2xl font-bold font-mono text-green-400 mt-1">
                    {formatCurrency(calculatedRefund)}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    {selectedItemsToReturn.length} items selected for return
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={selectedItemsToReturn.length === 0}
                  className="w-full mt-4 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white font-semibold text-xs rounded-md shadow-xs cursor-pointer transition-colors"
                >
                  Confirm Return & Restock Inventory
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* History of Past Returns */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Recent Returns & Exchanges</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Return #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Orig. Invoice</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4 text-center">Items Returned</th>
                <th className="py-3 px-4">Refund Mode</th>
                <th className="py-3 px-4 text-right">Refund Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No return transactions recorded yet.
                  </td>
                </tr>
              ) : (
                returns.map((ret) => (
                  <tr key={ret.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-rose-700">
                      {ret.returnNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(ret.date)}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-indigo-700">
                      {ret.originalInvoiceNumber}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{ret.customerName}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-semibold text-slate-700">
                        {ret.items.reduce((s, i) => s + i.returnQty, 0)} pcs
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                        {ret.refundMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-700">
                      {formatCurrency(ret.refundAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
