import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Printer,
  FileDown,
  MessageSquare,
  PlusCircle,
  Share2,
  Receipt,
  Sparkles,
  ExternalLink,
  Check,
  AlertTriangle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Modal } from '../common/Modal';
import { Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { sendWhatsAppInvoice, generateWhatsAppWebUrl, buildInvoiceWhatsAppMessage } from '../../utils/whatsapp';

interface BillSuccessModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  onNewBill: () => void;
  onPreviewInvoice: (invoice: Invoice, format: 'thermal80' | 'a4') => void;
}

export const BillSuccessModal: React.FC<BillSuccessModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onNewBill,
  onPreviewInvoice,
}) => {
  const { shopSettings, showToast } = useApp();
  const [whatsAppStatus, setWhatsAppStatus] = useState<
    'idle' | 'sending' | 'sent' | 'not_configured' | 'error'
  >('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen && invoice) {
      // Trigger subtle confetti
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899'],
        });
      } catch (e) {
        // ignore
      }

      setWhatsAppStatus('idle');
      setStatusMessage('');
    }
  }, [isOpen, invoice]);

  if (!invoice) return null;

  const handleSendWhatsApp = async () => {
    const phone = invoice.customerWhatsapp || invoice.customerPhone;
    if (!phone || phone.trim().length < 10) {
      showToast('No customer WhatsApp / mobile number on this invoice.', 'warning');
      return;
    }

    setWhatsAppStatus('sending');
    setStatusMessage('Connecting to WhatsApp Business Gateway...');

    const result = await sendWhatsAppInvoice(invoice, shopSettings);

    if (result.success && result.method === 'cloud_api') {
      setWhatsAppStatus('sent');
      setStatusMessage(`Sent successfully via WhatsApp Cloud API! (Msg ID: ${result.messageId})`);
      showToast('Invoice sent to customer WhatsApp successfully!', 'success');
    } else {
      // Not configured with API credentials -> open WhatsApp Web / App directly
      setWhatsAppStatus('not_configured');
      setStatusMessage('WhatsApp Business API not configured. Opening WhatsApp Web link...');
      
      const msg = buildInvoiceWhatsAppMessage(invoice, shopSettings);
      const url = generateWhatsAppWebUrl(phone, msg);
      window.open(url, '_blank');
      showToast('Opened invoice in WhatsApp.', 'info');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Bill Completed Successfully!</span>
        </div>
      }
      subtitle="Invoice recorded and stock deducted from inventory"
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Bill Summary Banner */}
        <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200/80">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Invoice Number
              </span>
              <p className="text-lg font-bold text-slate-900 font-mono">
                {invoice.invoiceNumber}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Grand Total
              </span>
              <p className="text-2xl font-bold text-emerald-700 font-mono">
                {formatCurrency(invoice.grandTotal)}
              </p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-emerald-200/60 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-700">
            <div>
              <span className="text-slate-500 font-medium">Customer:</span>
              <p className="font-bold truncate">{invoice.customerName}</p>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Payment Mode:</span>
              <p className="font-bold uppercase tracking-wider">{invoice.paymentMethod}</p>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Total Items:</span>
              <p className="font-bold">{invoice.items.reduce((a, b) => a + b.qty, 0)} pcs</p>
            </div>
          </div>
        </div>

        {/* WhatsApp Dispatch Section */}
        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-emerald-500 text-white flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Send Bill via WhatsApp</p>
                <p className="text-[11px] text-slate-500">
                  Target: {invoice.customerWhatsapp || invoice.customerPhone || 'No number provided'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendWhatsApp}
              disabled={whatsAppStatus === 'sending'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
            >
              {whatsAppStatus === 'sending' ? (
                <span>Sending...</span>
              ) : whatsAppStatus === 'sent' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Sent!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Send WhatsApp</span>
                </>
              )}
            </button>
          </div>

          {statusMessage && (
            <p className="text-[11px] text-slate-600 bg-white p-2 rounded-md border border-slate-200 font-medium">
              {statusMessage}
            </p>
          )}
        </div>

        {/* Print Options */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onPreviewInvoice(invoice, 'thermal80')}
            className="flex items-center justify-center gap-2 p-3 rounded-lg border border-indigo-200 hover:border-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-900 font-semibold text-xs transition-all cursor-pointer"
          >
            <Receipt className="w-4 h-4 text-indigo-600" />
            <span>Print Thermal (80mm)</span>
          </button>

          <button
            type="button"
            onClick={() => onPreviewInvoice(invoice, 'a4')}
            className="flex items-center justify-center gap-2 p-3 rounded-lg border border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold text-xs transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            <span>Print Tax Invoice (A4)</span>
          </button>
        </div>

        {/* Start New Bill Main Action */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onNewBill}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-xs cursor-pointer transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Start Next Bill (New Customer)</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
