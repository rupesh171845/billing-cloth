import React, { useState } from 'react';
import {
  Printer,
  FileDown,
  MessageSquare,
  Receipt,
  FileText,
  X,
  Ban,
  Share2,
  Check,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { PrintableInvoice } from './PrintableInvoice';
import { sendWhatsAppInvoice, generateWhatsAppWebUrl, buildInvoiceWhatsAppMessage } from '../../utils/whatsapp';

interface InvoicePreviewModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  defaultFormat?: 'thermal80' | 'a4';
}

export const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  invoice,
  isOpen,
  onClose,
  defaultFormat = 'thermal80',
}) => {
  const { shopSettings, cancelInvoice, showToast } = useApp();
  const [format, setFormat] = useState<'thermal80' | 'a4'>(defaultFormat);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);

  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = async () => {
    const phone = invoice.customerWhatsapp || invoice.customerPhone;
    if (!phone || phone.trim().length < 10) {
      showToast('No customer WhatsApp / mobile number provided.', 'warning');
      return;
    }

    setSendingWhatsapp(true);
    const res = await sendWhatsAppInvoice(invoice, shopSettings);
    setSendingWhatsapp(false);

    if (res.success && res.method === 'cloud_api') {
      showToast('Invoice dispatched via WhatsApp Cloud API!', 'success');
    } else {
      const msg = buildInvoiceWhatsAppMessage(invoice, shopSettings);
      const url = generateWhatsAppWebUrl(phone, msg);
      window.open(url, '_blank');
      showToast('Opened WhatsApp invoice chat.', 'info');
    }
  };

  const handleCancelInvoiceConfirm = () => {
    if (!cancelReason.trim()) {
      showToast('Please specify a cancellation reason.', 'error');
      return;
    }
    cancelInvoice(invoice.id, cancelReason.trim());
    setCancelModalOpen(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <span>Invoice {invoice.invoiceNumber}</span>
          {invoice.status === 'cancelled' && (
            <span className="text-xs bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full">
              CANCELLED
            </span>
          )}
        </div>
      }
      subtitle={`Generated on ${invoice.date} at ${invoice.time} for ${invoice.customerName}`}
      maxWidth={format === 'a4' ? '4xl' : 'xl'}
    >
      <div className="space-y-4">
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
          {/* Format Toggle */}
          <div className="flex bg-slate-200/80 p-0.5 rounded-md text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFormat('thermal80')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition-all cursor-pointer ${
                format === 'thermal80'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>80mm Thermal</span>
            </button>

            <button
              type="button"
              onClick={() => setFormat('a4')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition-all cursor-pointer ${
                format === 'a4' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>A4 Tax Invoice</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleWhatsApp}
              disabled={sendingWhatsapp}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Bill</span>
            </button>

            {invoice.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-rose-700 hover:bg-rose-50 border border-rose-200 text-xs font-semibold cursor-pointer transition-colors"
                title="Cancel Invoice & Restore Stock"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>

        {/* Invoice Preview Sheet */}
        <div className="max-h-[65vh] overflow-y-auto custom-scrollbar flex justify-center p-4 bg-slate-100 rounded-lg border border-slate-200">
          <div className="bg-white shadow-md rounded-md overflow-hidden border border-slate-300">
            <PrintableInvoice
              invoice={invoice}
              shopSettings={shopSettings}
              format={format}
            />
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Invoice & Restore Inventory"
        subtitle={`Cancelling ${invoice.invoiceNumber} will return all items back to stock`}
        maxWidth="sm"
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Cancellation Reason *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Customer changed mind / Billing mistake"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setCancelModalOpen(false)}
              className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleCancelInvoiceConfirm}
              className="px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Confirm Cancel Bill
            </button>
          </div>
        </div>
      </Modal>
    </Modal>
  );
};
