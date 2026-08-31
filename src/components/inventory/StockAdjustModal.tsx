import React, { useState } from 'react';
import { Boxes, Check } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';

interface StockAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export const StockAdjustModal: React.FC<StockAdjustModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const { adjustStock } = useApp();
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'remove'>('add');
  const [quantity, setQuantity] = useState<number>(5);
  const [reason, setReason] = useState('Stock Physical Count Correction');
  const [notes, setNotes] = useState('');

  if (!product) return null;

  const currentStock = product.stock;
  const delta = adjustmentType === 'add' ? quantity : -quantity;
  const calculatedNewStock = Math.max(0, currentStock + delta);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    adjustStock(
      product.id,
      delta,
      'adjustment',
      `Manual Adj: ${reason}`,
      notes.trim() || undefined
    );

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Stock Level Adjustment"
      subtitle={`Adjust physical inventory units for ${product.name}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Current vs New preview */}
        <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200 grid grid-cols-2 gap-3 text-center">
          <div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase">Current Stock</span>
            <p className="text-xl font-extrabold text-neutral-900 font-mono">{currentStock} pcs</p>
          </div>
          <div>
            <span className="text-[10px] font-bold text-indigo-600 uppercase">Projected Stock</span>
            <p className="text-xl font-extrabold text-indigo-900 font-mono">
              {calculatedNewStock} pcs
            </p>
          </div>
        </div>

        {/* Add or Remove selector */}
        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setAdjustmentType('add')}
            className={`py-2 rounded-xl border transition-colors ${
              adjustmentType === 'add'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-neutral-700 border-neutral-300'
            }`}
          >
            + Add Stock (Inward)
          </button>
          <button
            type="button"
            onClick={() => setAdjustmentType('remove')}
            className={`py-2 rounded-xl border transition-colors ${
              adjustmentType === 'remove'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-neutral-700 border-neutral-300'
            }`}
          >
            - Reduce Stock (Damage/Shrinkage)
          </button>
        </div>

        {/* Quantity Input */}
        <div>
          <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
            Quantity Units <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            required
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
            className="w-full text-base font-bold font-mono px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
          />
        </div>

        {/* Reason */}
        <div>
          <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
            Adjustment Reason
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden bg-white font-medium"
          >
            <option value="Stock Physical Count Correction">Stock Physical Count Correction</option>
            <option value="Damaged / Fabric Defect">Damaged / Fabric Defect</option>
            <option value="Sample / Display Piece">Sample / Display Piece</option>
            <option value="Supplier Inward Consignment">Supplier Inward Consignment</option>
            <option value="Audit Reconciliation">Audit Reconciliation</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
            Notes / Reference
          </label>
          <input
            type="text"
            placeholder="Optional audit comments"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2 border-t border-neutral-100">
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
            <span>Apply Adjustment</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
