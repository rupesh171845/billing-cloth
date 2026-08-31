import React, { useState } from 'react';
import {
  CalendarCheck,
  Banknote,
  QrCode,
  CreditCard,
  Building2,
  Printer,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export const DailyClosingScreen: React.FC = () => {
  const { invoices, returns, currentUser, dailyClosings, closeDay, showToast } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayInvoices = invoices.filter((i) => i.date === todayStr && i.status !== 'cancelled');
  const todayReturns = returns.filter((r) => r.date === todayStr);

  const [actualCash, setActualCash] = useState<number>(0);
  const [closingNotes, setClosingNotes] = useState('');

  // Cash collections
  let cashSales = 0;
  let upiSales = 0;
  let cardSales = 0;
  let bankSales = 0;
  let creditSales = 0;

  todayInvoices.forEach((inv) => {
    if (inv.paymentMethod === 'cash') cashSales += inv.grandTotal;
    else if (inv.paymentMethod === 'upi') upiSales += inv.grandTotal;
    else if (inv.paymentMethod === 'card') cardSales += inv.grandTotal;
    else if (inv.paymentMethod === 'bank_transfer') bankSales += inv.grandTotal;
    else if (inv.paymentMethod === 'credit') creditSales += inv.grandTotal;
    else if (inv.paymentMethod === 'split' && inv.splitDetails) {
      cashSales += inv.splitDetails.cash || 0;
      upiSales += inv.splitDetails.upi || 0;
      cardSales += inv.splitDetails.card || 0;
      bankSales += inv.splitDetails.bankTransfer || 0;
      creditSales += inv.splitDetails.credit || 0;
    }
  });

  const grossSales = todayInvoices.reduce((s, i) => s + i.subtotal, 0);
  const totalReturns = todayReturns.reduce((s, r) => s + r.refundAmount, 0);
  const netSales = Math.max(0, todayInvoices.reduce((s, i) => s + i.grandTotal, 0) - totalReturns);

  const openingCash = 5000;
  const expectedCash = openingCash + cashSales - (todayReturns.length > 0 ? totalReturns : 0);
  const cashDifference = (Number(actualCash) || 0) - expectedCash;

  const handleCloseRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (actualCash <= 0 && cashSales > 0) {
      if (!window.confirm('Actual physical cash is entered as 0. Are you sure?')) return;
    }

    closeDay(Number(actualCash) || 0, closingNotes.trim() || undefined);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Daily Register Closing (Day End)
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Reconcile physical cash drawer with POS collections, tally digital receipts, and audit day closing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold shadow-xs cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Closing Statement</span>
        </button>
      </div>

      {/* Main Closing Worksheet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Register Calculation Form (2 cols) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Today Collection Summary Cards */}
          <div className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-neutral-900 uppercase tracking-wider">
              Today&apos;s Revenue Breakdown ({todayInvoices.length} Bills)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase">Cash Sales</span>
                <p className="text-lg font-black font-mono text-emerald-950">
                  {formatCurrency(cashSales)}
                </p>
              </div>

              <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-200">
                <span className="text-[10px] font-bold text-indigo-800 uppercase">UPI / QR</span>
                <p className="text-lg font-black font-mono text-indigo-950">
                  {formatCurrency(upiSales)}
                </p>
              </div>

              <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200">
                <span className="text-[10px] font-bold text-blue-800 uppercase">Card POS</span>
                <p className="text-lg font-black font-mono text-blue-950">
                  {formatCurrency(cardSales)}
                </p>
              </div>

              <div className="p-3 bg-purple-50 rounded-2xl border border-purple-200">
                <span className="text-[10px] font-bold text-purple-800 uppercase">Bank IMPS</span>
                <p className="text-lg font-black font-mono text-purple-950">
                  {formatCurrency(bankSales)}
                </p>
              </div>
            </div>
          </div>

          {/* Cash Drawer Reconciler Form */}
          <form onSubmit={handleCloseRegister} className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-neutral-900 uppercase tracking-wider">
              Cash Drawer Reconciliation
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                  Opening Float (₹)
                </label>
                <div className="w-full text-sm font-mono font-bold px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-700">
                  {formatCurrency(openingCash)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                  Actual Physical Cash Count (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="Counted cash in drawer"
                  value={actualCash === 0 ? '' : actualCash}
                  onChange={(e) => setActualCash(parseFloat(e.target.value) || 0)}
                  className="w-full text-sm font-mono font-black text-indigo-950 px-3 py-2 rounded-xl border-2 border-indigo-400 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                Closing Remarks / Cashier Notes
              </label>
              <input
                type="text"
                placeholder="e.g. All counted correctly, handed over drawer key to manager"
                value={closingNotes}
                onChange={(e) => setClosingNotes(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
              />
            </div>

            {/* Reconciliation Variance Output */}
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                Math.abs(cashDifference) < 1
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : cashDifference > 0
                  ? 'bg-blue-50 border-blue-200 text-blue-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  Cash Difference Status
                </span>
                <p className="text-lg font-black font-mono">
                  {Math.abs(cashDifference) < 1
                    ? 'PERFECT MATCH (₹0 Variance)'
                    : cashDifference > 0
                    ? `SURPLUS: +${formatCurrency(cashDifference)}`
                    : `SHORTAGE: -${formatCurrency(Math.abs(cashDifference))}`}
                </p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  Expected in drawer: {formatCurrency(expectedCash)} | Physical counted:{' '}
                  {formatCurrency(actualCash)}
                </p>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs shadow-lg cursor-pointer"
              >
                Confirm Day Close
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Past Day Closing History */}
        <div className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-xs space-y-4">
          <h3 className="text-sm font-extrabold text-neutral-900 uppercase tracking-wider">
            Past Closing Logs
          </h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
            {dailyClosings.length === 0 ? (
              <p className="text-xs text-neutral-400 text-center py-8">
                No past daily closings on record.
              </p>
            ) : (
              dailyClosings.map((dc) => (
                <div
                  key={dc.id}
                  className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-1.5 text-xs"
                >
                  <div className="flex justify-between font-bold text-neutral-900">
                    <span>{formatDate(dc.date)}</span>
                    <span className="font-mono text-neutral-500 text-[11px]">{dc.closedAt}</span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>Net Sales:</span>
                    <span className="font-mono font-bold text-neutral-900">
                      {formatCurrency(dc.netSales)}
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>Cash / Digital:</span>
                    <span className="font-mono">
                      ₹{dc.cashSales} / ₹{dc.upiSales + dc.cardSales}
                    </span>
                  </div>

                  <div className="flex justify-between text-[11px] pt-1 border-t border-neutral-200/60">
                    <span className="text-neutral-500">By: {dc.closedBy}</span>
                    <span
                      className={`font-bold font-mono ${
                        (dc.discrepancy || 0) === 0
                          ? 'text-emerald-700'
                          : (dc.discrepancy || 0) > 0
                          ? 'text-blue-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {(dc.discrepancy || 0) === 0
                        ? 'Exact'
                        : (dc.discrepancy || 0) > 0
                        ? `+₹${dc.discrepancy}`
                        : `-₹${Math.abs(dc.discrepancy || 0)}`}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
