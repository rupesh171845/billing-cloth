import React, { useState, useEffect } from 'react';
import { IndianRupee, Check, AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { SplitPaymentDetails } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface SplitPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  grandTotal: number;
  initialSplit?: SplitPaymentDetails;
  onApplySplit: (details: SplitPaymentDetails) => void;
}

export const SplitPaymentModal: React.FC<SplitPaymentModalProps> = ({
  isOpen,
  onClose,
  grandTotal,
  initialSplit,
  onApplySplit,
}) => {
  const [cash, setCash] = useState<number>(initialSplit?.cash || 0);
  const [upi, setUpi] = useState<number>(initialSplit?.upi || 0);
  const [card, setCard] = useState<number>(initialSplit?.card || 0);
  const [bankTransfer, setBankTransfer] = useState<number>(initialSplit?.bankTransfer || 0);
  const [credit, setCredit] = useState<number>(initialSplit?.credit || 0);

  useEffect(() => {
    if (isOpen) {
      if (initialSplit && (initialSplit.cash || initialSplit.upi || initialSplit.card)) {
        setCash(initialSplit.cash || 0);
        setUpi(initialSplit.upi || 0);
        setCard(initialSplit.card || 0);
        setBankTransfer(initialSplit.bankTransfer || 0);
        setCredit(initialSplit.credit || 0);
      } else {
        // default first half cash
        setCash(Math.floor(grandTotal / 2));
        setUpi(grandTotal - Math.floor(grandTotal / 2));
        setCard(0);
        setBankTransfer(0);
        setCredit(0);
      }
    }
  }, [isOpen, grandTotal]);

  const currentSum = (Number(cash) || 0) + (Number(upi) || 0) + (Number(card) || 0) + (Number(bankTransfer) || 0) + (Number(credit) || 0);
  const remaining = grandTotal - currentSum;
  const isExact = Math.abs(remaining) < 0.01;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isExact) return;

    onApplySplit({
      cash: Number(cash) || 0,
      upi: Number(upi) || 0,
      card: Number(card) || 0,
      bankTransfer: Number(bankTransfer) || 0,
      credit: Number(credit) || 0,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Split Payment Breakdown"
      subtitle={`Distribute the grand total of ${formatCurrency(grandTotal)} across multiple payment modes`}
      maxWidth="md"
    >
      <form onSubmit={handleApply} className="space-y-4">
        {/* Status indicator bar */}
        <div
          className={`p-3 rounded-lg border flex items-center justify-between text-xs ${
            isExact
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : remaining > 0
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div>
            <p className="font-bold text-[11px] uppercase tracking-wider">
              {isExact ? 'Payment Matches Total' : remaining > 0 ? 'Amount Remaining' : 'Overpaid Excess'}
            </p>
            <p className="text-sm font-bold font-mono">
              {isExact ? 'Exact: ₹' + grandTotal : formatCurrency(Math.abs(remaining))}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-semibold text-slate-500">Allocated</span>
            <p className="text-xs font-bold font-mono text-slate-900">{formatCurrency(currentSum)}</p>
          </div>
        </div>

        {/* Inputs */}
        <div className="space-y-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              💵 Cash Amount (₹)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={cash === 0 ? '' : cash}
              placeholder="0.00"
              onChange={(e) => setCash(parseFloat(e.target.value) || 0)}
              className="w-full text-xs font-bold font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              📱 UPI / QR Amount (₹)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={upi === 0 ? '' : upi}
              placeholder="0.00"
              onChange={(e) => setUpi(parseFloat(e.target.value) || 0)}
              className="w-full text-xs font-bold font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              💳 Card Amount (₹)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={card === 0 ? '' : card}
              placeholder="0.00"
              onChange={(e) => setCard(parseFloat(e.target.value) || 0)}
              className="w-full text-xs font-bold font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                🏦 Bank Transfer (₹)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={bankTransfer === 0 ? '' : bankTransfer}
                placeholder="0.00"
                onChange={(e) => setBankTransfer(parseFloat(e.target.value) || 0)}
                className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                📝 Credit / Due (₹)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={credit === 0 ? '' : credit}
                placeholder="0.00"
                onChange={(e) => setCredit(parseFloat(e.target.value) || 0)}
                className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
              />
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="pt-3 flex justify-end gap-2 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isExact}
            className="flex items-center gap-2 px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Apply Split Payment</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
