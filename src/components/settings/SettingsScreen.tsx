import React, { useState } from 'react';
import {
  Settings,
  Store,
  Landmark,
  Printer,
  MessageSquare,
  Building,
  Save,
  Check,
  RotateCcw,
  Download,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ShopSettings } from '../../types';

export const SettingsScreen: React.FC = () => {
  const { shopSettings, updateShopSettings, showToast, resetToInitialData } = useApp();

  const [formData, setFormData] = useState<ShopSettings>({ ...shopSettings });
  const [activeTab, setActiveTab] = useState<
    'store' | 'tax' | 'print' | 'whatsapp' | 'bank' | 'backup'
  >('store');

  const handleChange = (field: keyof ShopSettings, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateShopSettings(formData);
  };

  // Export JSON database backup
  const handleExportBackup = () => {
    const data = localStorage.getItem('stitch_pos_store_v1');
    if (!data) return;

    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StitchPOS_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Database backup downloaded successfully!', 'success');
  };

  // Import JSON database backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const content = evt.target?.result as string;
        JSON.parse(content); // validate JSON
        localStorage.setItem('stitch_pos_store_v1', content);
        showToast('Database restored! Reloading application...', 'success');
        setTimeout(() => window.location.reload(), 1000);
      } catch (err) {
        showToast('Invalid backup file format.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Store Setup & POS Preferences
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure textile boutique credentials, GST settings, WhatsApp Business API, and printing parameters.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          className="flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 p-0.5 rounded-md text-xs font-semibold border border-slate-200 overflow-x-auto custom-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('store')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'store' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>Store Info</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tax')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'tax' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>GST & Tax</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('print')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'print' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Bill & Print Styles</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('whatsapp')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'whatsapp' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>WhatsApp API</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bank')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'bank' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Bank & UPI</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('backup')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'backup' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Backup / Restore</span>
        </button>
      </div>

      {/* Form Area */}
      <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg border border-slate-200 shadow-xs space-y-5">
        {/* Tab 1: Store Info */}
        {activeTab === 'store' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Store Profile & Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Shop / Brand Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shopName}
                  onChange={(e) => handleChange('shopName', e.target.value)}
                  className="w-full text-xs font-bold px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Tagline / Brand Motto
                </label>
                <input
                  type="text"
                  value={formData.tagline || ''}
                  onChange={(e) => handleChange('tagline', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Shop Address *
              </label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Pincode *
                </label>
                <input
                  type="text"
                  required
                  value={formData.pincode}
                  onChange={(e) => handleChange('pincode', e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Official Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: GST & Tax */}
        {activeTab === 'tax' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Goods and Services Tax (GST) Configuration
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Store GSTIN *
                </label>
                <input
                  type="text"
                  required
                  value={formData.gstin}
                  onChange={(e) => handleChange('gstin', e.target.value)}
                  className="w-full text-sm font-mono font-bold px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none uppercase bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  State GST Code (e.g. 33 for Tamil Nadu, 24 for Gujarat)
                </label>
                <input
                  type="text"
                  required
                  value={formData.stateCode}
                  onChange={(e) => handleChange('stateCode', e.target.value)}
                  className="w-full text-sm font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Default Textile GST Rate (%)
                </label>
                <select
                  value={formData.defaultGstRate}
                  onChange={(e) => handleChange('defaultGstRate', parseInt(e.target.value))}
                  className="w-full text-xs font-bold px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="0">0% (Exempt)</option>
                  <option value="5">5% (Fabrics &lt; ₹1,000)</option>
                  <option value="12">12% (Fabrics &gt; ₹1,000)</option>
                  <option value="18">18% (Readymade Standard)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Invoice Number Prefix
                </label>
                <input
                  type="text"
                  value={formData.invoicePrefix}
                  onChange={(e) => handleChange('invoicePrefix', e.target.value)}
                  className="w-full text-xs font-mono font-bold px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none uppercase bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Print & Bill Styles */}
        {activeTab === 'print' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Print Format & Layout Customization
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Default Print Format
                </label>
                <select
                  value={formData.defaultPrinterFormat}
                  onChange={(e) => handleChange('defaultPrinterFormat', e.target.value as any)}
                  className="w-full text-xs font-bold px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="thermal80">80mm Thermal Receipt (POS Roll)</option>
                  <option value="a4">A4 Full Page GST Tax Invoice</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Auto-Print on Bill Completion
                </label>
                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="auto-print"
                    checked={formData.autoPrintAfterBill}
                    onChange={(e) => handleChange('autoPrintAfterBill', e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="auto-print" className="text-xs font-medium text-slate-700">
                    Automatically trigger print dialog after bill payment
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Receipt Footer Notes & Exchange Policy
              </label>
              <textarea
                rows={3}
                value={formData.termsAndConditions}
                onChange={(e) => handleChange('termsAndConditions', e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
              />
            </div>
          </div>
        )}

        {/* Tab 4: WhatsApp Cloud API */}
        {activeTab === 'whatsapp' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Meta WhatsApp Business Cloud API Integration
            </h3>
            <p className="text-xs text-slate-500">
              When configured with Meta Cloud API tokens, invoices are dispatched directly as verified WhatsApp messages to customer mobile numbers.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  WhatsApp Phone Number ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1048291048194"
                  value={formData.whatsappPhoneNumberId || ''}
                  onChange={(e) => handleChange('whatsappPhoneNumberId', e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Business Account ID (WABA ID)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 294819048102"
                  value={formData.whatsappAccountId || ''}
                  onChange={(e) => handleChange('whatsappAccountId', e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Permanent System User Access Token
              </label>
              <input
                type="password"
                placeholder="EAABwz..."
                value={formData.whatsappAccessToken || ''}
                onChange={(e) => handleChange('whatsappAccessToken', e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
              />
            </div>
          </div>
        )}

        {/* Tab 5: Bank Details */}
        {activeTab === 'bank' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Bank Details & Store UPI ID for Invoices
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Store UPI ID / VPA *
                </label>
                <input
                  type="text"
                  required
                  value={formData.upiId}
                  onChange={(e) => handleChange('upiId', e.target.value)}
                  className="w-full text-xs font-mono font-bold px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => handleChange('bankName', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={formData.bankAccountNumber}
                  onChange={(e) => handleChange('bankAccountNumber', e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  IFSC Code
                </label>
                <input
                  type="text"
                  value={formData.bankIfsc}
                  onChange={(e) => handleChange('bankIfsc', e.target.value)}
                  className="w-full text-xs font-mono uppercase px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Bank Branch
                </label>
                <input
                  type="text"
                  value={formData.bankBranch}
                  onChange={(e) => handleChange('bankBranch', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Backup / Restore */}
        {activeTab === 'backup' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Data Backup & System Recovery
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Safely download an offline JSON backup of all products, stock levels, customers, and invoice records.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900">Export Backup</h4>
                <p className="text-[11px] text-slate-500">Download complete store data as JSON.</p>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Backup JSON</span>
                </button>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900">Restore Backup</h4>
                <p className="text-[11px] text-slate-500">Upload a previously exported JSON backup file.</p>
                <label className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose JSON File</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="p-4 bg-rose-50 rounded-lg border border-rose-200 space-y-3">
                <h4 className="text-xs font-bold text-rose-900">Reset Demo Data</h4>
                <p className="text-[11px] text-rose-700">Restore original pre-populated textile boutique catalog.</p>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all store data to default demo state?')) {
                      resetToInitialData();
                    }
                  }}
                  className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Demo Data</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Save button footer */}
        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Save Store Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
