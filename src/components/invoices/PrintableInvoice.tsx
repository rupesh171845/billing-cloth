import React from 'react';
import { Invoice, ShopSettings } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface PrintableInvoiceProps {
  invoice: Invoice;
  shopSettings: ShopSettings;
  format?: 'thermal80' | 'a4';
}

export const PrintableInvoice: React.FC<PrintableInvoiceProps> = ({
  invoice,
  shopSettings,
  format = 'thermal80',
}) => {
  const isThermal = format === 'thermal80';

  if (isThermal) {
    return (
      <div id="printable-invoice" className="w-[80mm] p-2 bg-white text-black font-mono text-[11px] leading-tight">
        {/* Store Header */}
        <div className="text-center pb-2 border-b border-dashed border-black">
          <h2 className="text-sm font-extrabold uppercase tracking-wide">{shopSettings.shopName}</h2>
          {shopSettings.tagline && <p className="text-[10px] italic">{shopSettings.tagline}</p>}
          <p className="text-[10px] mt-0.5">{shopSettings.address}</p>
          <p className="text-[10px]">{shopSettings.city}, {shopSettings.state} - {shopSettings.pincode}</p>
          <p className="text-[10px] font-bold">Ph: {shopSettings.phone}</p>
          {shopSettings.gstin && (
            <p className="text-[10px] font-bold mt-0.5">GSTIN: {shopSettings.gstin}</p>
          )}
        </div>

        {/* Invoice Info */}
        <div className="py-2 border-b border-dashed border-black text-[10px] space-y-0.5">
          <div className="flex justify-between font-bold">
            <span>TAX INVOICE</span>
            <span>{invoice.invoiceNumber}</span>
          </div>
          <div className="flex justify-between">
            <span>Date: {formatDate(invoice.date)}</span>
            <span>Time: {invoice.time}</span>
          </div>
          <div className="flex justify-between">
            <span>Customer: {invoice.customerName}</span>
            <span>{invoice.customerPhone}</span>
          </div>
          {invoice.customerGstin && <div>Cust GSTIN: {invoice.customerGstin}</div>}
          <div className="flex justify-between">
            <span>Cashier: {invoice.cashierName}</span>
            <span className="uppercase font-bold">Mode: {invoice.paymentMethod}</span>
          </div>
        </div>

        {/* Item Table */}
        <div className="py-2 border-b border-dashed border-black">
          <div className="flex justify-between font-bold border-b border-black pb-1 mb-1 text-[10px]">
            <span className="w-1/2">Item [Size]</span>
            <span className="w-12 text-center">Qty</span>
            <span className="w-12 text-right">Rate</span>
            <span className="w-14 text-right">Amt</span>
          </div>

          <div className="space-y-1">
            {invoice.items.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between font-bold">
                  <span className="w-1/2 truncate">{item.name}</span>
                  <span className="w-12 text-center">{item.qty}</span>
                  <span className="w-12 text-right">{item.rate}</span>
                  <span className="w-14 text-right">{item.totalAmount}</span>
                </div>
                <div className="flex justify-between text-[9px] text-neutral-600 pl-1">
                  <span>
                    Sz:{item.size} • HSN:{item.hsn} • GST:{item.gstRate}%
                  </span>
                  {item.discountAmount > 0 && <span>Disc:-₹{item.discountAmount}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Tax Summary */}
        <div className="py-2 border-b border-dashed border-black space-y-0.5 text-[10px]">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{formatCurrency(invoice.subtotal)}</span>
          </div>

          {invoice.itemDiscountTotal > 0 && (
            <div className="flex justify-between">
              <span>Item Discount:</span>
              <span>-{formatCurrency(invoice.itemDiscountTotal)}</span>
            </div>
          )}

          {invoice.overallDiscountAmount > 0 && (
            <div className="flex justify-between">
              <span>Overall Disc ({invoice.overallDiscountPercent}%):</span>
              <span>-{formatCurrency(invoice.overallDiscountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between">
            <span>Taxable Value:</span>
            <span>{formatCurrency(invoice.taxableAmount)}</span>
          </div>

          {invoice.isInterState ? (
            <div className="flex justify-between">
              <span>IGST:</span>
              <span>{formatCurrency(invoice.igstTotal)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between">
                <span>CGST:</span>
                <span>{formatCurrency(invoice.cgstTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST:</span>
                <span>{formatCurrency(invoice.sgstTotal)}</span>
              </div>
            </>
          )}

          {invoice.roundOff !== 0 && (
            <div className="flex justify-between text-[9px]">
              <span>Round Off:</span>
              <span>{invoice.roundOff > 0 ? `+${invoice.roundOff}` : invoice.roundOff}</span>
            </div>
          )}

          <div className="flex justify-between font-extrabold text-xs pt-1 border-t border-black">
            <span>GRAND TOTAL:</span>
            <span>{formatCurrency(invoice.grandTotal)}</span>
          </div>
        </div>

        {/* Split details if present */}
        {invoice.paymentMethod === 'split' && invoice.splitDetails && (
          <div className="py-1 border-b border-dashed border-black text-[9px]">
            <span className="font-bold">Payment Tender Split:</span>
            <div className="grid grid-cols-2 gap-1 mt-0.5">
              {invoice.splitDetails.cash > 0 && <span>Cash: ₹{invoice.splitDetails.cash}</span>}
              {invoice.splitDetails.upi > 0 && <span>UPI: ₹{invoice.splitDetails.upi}</span>}
              {invoice.splitDetails.card > 0 && <span>Card: ₹{invoice.splitDetails.card}</span>}
              {invoice.splitDetails.bankTransfer > 0 && <span>Bank: ₹{invoice.splitDetails.bankTransfer}</span>}
              {invoice.splitDetails.credit > 0 && <span>Credit: ₹{invoice.splitDetails.credit}</span>}
            </div>
          </div>
        )}

        {/* Footer Notes */}
        <div className="text-center pt-2 space-y-1 text-[9px]">
          {shopSettings.invoiceFooterNotes && (
            <p className="font-medium whitespace-pre-line">{shopSettings.invoiceFooterNotes}</p>
          )}
          <p className="font-bold uppercase tracking-wider">*** THANK YOU! VISIT AGAIN ***</p>
          <p className="text-[8px] text-neutral-500">StitchPOS Textile Retail Software</p>
        </div>
      </div>
    );
  }

  // ================= A4 TAX INVOICE FORMAT =================
  return (
    <div id="printable-invoice" className="w-[210mm] min-h-[297mm] p-8 bg-white text-black font-sans text-xs leading-normal">
      {/* Header Banner */}
      <div className="border-b-2 border-neutral-900 pb-4 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-neutral-900">
            {shopSettings.shopName}
          </h1>
          {shopSettings.tagline && (
            <p className="text-xs text-neutral-600 font-semibold italic">{shopSettings.tagline}</p>
          )}
          <div className="text-xs text-neutral-700 mt-1 space-y-0.5">
            <p>{shopSettings.address}</p>
            <p>{shopSettings.city}, {shopSettings.state} - {shopSettings.pincode}</p>
            <p>Phone: <strong>{shopSettings.phone}</strong> | Email: {shopSettings.email}</p>
          </div>
        </div>

        <div className="text-right">
          <span className="inline-block px-3 py-1 bg-neutral-900 text-white font-extrabold text-sm tracking-wider uppercase rounded">
            TAX INVOICE
          </span>
          <div className="mt-2 text-xs space-y-0.5">
            <p className="font-mono"><strong>GSTIN:</strong> {shopSettings.gstin}</p>
            <p><strong>State Code:</strong> {shopSettings.stateCode} ({shopSettings.state})</p>
            <p className="font-mono font-bold text-sm text-indigo-950 mt-1">
              Invoice #{invoice.invoiceNumber}
            </p>
          </div>
        </div>
      </div>

      {/* Bill To & Invoice Meta Box */}
      <div className="grid grid-cols-2 gap-4 my-4 p-3 bg-neutral-50 border border-neutral-300 rounded-lg">
        <div>
          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
            Billed To Customer
          </span>
          <p className="text-sm font-bold text-neutral-900 mt-0.5">{invoice.customerName}</p>
          <p className="text-xs text-neutral-700">Phone: {invoice.customerPhone}</p>
          {invoice.customerAddress && (
            <p className="text-xs text-neutral-600">{invoice.customerAddress}, {invoice.customerCity}</p>
          )}
          {invoice.customerGstin && (
            <p className="text-xs font-mono font-bold mt-1">Customer GSTIN: {invoice.customerGstin}</p>
          )}
        </div>

        <div className="text-right space-y-1 text-xs">
          <p><strong>Invoice Date:</strong> {formatDate(invoice.date)}</p>
          <p><strong>Invoice Time:</strong> {invoice.time}</p>
          <p><strong>Payment Mode:</strong> <span className="uppercase font-bold">{invoice.paymentMethod}</span></p>
          <p><strong>Place of Supply:</strong> {invoice.isInterState ? 'Inter-State' : shopSettings.state}</p>
          <p><strong>Billed By:</strong> {invoice.cashierName}</p>
        </div>
      </div>

      {/* Items Table with HSN and GST */}
      <table className="w-full border-collapse border border-neutral-300 text-xs my-4">
        <thead>
          <tr className="bg-neutral-100 border-b border-neutral-300 text-neutral-700 font-bold uppercase text-[10px]">
            <th className="border border-neutral-300 p-2 text-center w-8">#</th>
            <th className="border border-neutral-300 p-2 text-left">Item Description</th>
            <th className="border border-neutral-300 p-2 text-center w-16">HSN</th>
            <th className="border border-neutral-300 p-2 text-center w-16">Size</th>
            <th className="border border-neutral-300 p-2 text-center w-12">Qty</th>
            <th className="border border-neutral-300 p-2 text-right w-20">Rate (₹)</th>
            <th className="border border-neutral-300 p-2 text-right w-16">Disc (₹)</th>
            <th className="border border-neutral-300 p-2 text-right w-20">Taxable</th>
            <th className="border border-neutral-300 p-2 text-center w-14">GST %</th>
            <th className="border border-neutral-300 p-2 text-right w-24">Total (₹)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={idx} className="border-b border-neutral-200">
              <td className="border border-neutral-300 p-2 text-center font-mono">{idx + 1}</td>
              <td className="border border-neutral-300 p-2 font-bold">{item.name}</td>
              <td className="border border-neutral-300 p-2 text-center font-mono">{item.hsn}</td>
              <td className="border border-neutral-300 p-2 text-center">{item.size}</td>
              <td className="border border-neutral-300 p-2 text-center font-bold">{item.qty}</td>
              <td className="border border-neutral-300 p-2 text-right font-mono">{item.rate.toFixed(2)}</td>
              <td className="border border-neutral-300 p-2 text-right font-mono text-emerald-700">
                {item.discountAmount > 0 ? item.discountAmount.toFixed(2) : '-'}
              </td>
              <td className="border border-neutral-300 p-2 text-right font-mono">
                {item.taxableAmount.toFixed(2)}
              </td>
              <td className="border border-neutral-300 p-2 text-center font-bold">{item.gstRate}%</td>
              <td className="border border-neutral-300 p-2 text-right font-mono font-bold">
                {item.totalAmount.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary Box & Bank Details */}
      <div className="grid grid-cols-2 gap-6 my-4">
        {/* Bank & Payment Information */}
        <div className="p-3 border border-neutral-200 rounded-lg space-y-2 text-xs">
          <h4 className="font-bold uppercase text-[10px] text-neutral-600 tracking-wider">
            Bank Details & Remittance
          </h4>
          <div className="space-y-0.5 text-neutral-700">
            <p><strong>Bank Name:</strong> {shopSettings.bankDetails.bankName}</p>
            <p><strong>Account Name:</strong> {shopSettings.bankDetails.accountName}</p>
            <p className="font-mono"><strong>Account No:</strong> {shopSettings.bankDetails.accountNumber}</p>
            <p className="font-mono"><strong>IFSC Code:</strong> {shopSettings.bankDetails.ifsc}</p>
            <p className="font-mono"><strong>UPI ID:</strong> {shopSettings.upiId}</p>
          </div>

          <div className="pt-2 border-t border-neutral-200">
            <p className="text-[10px] font-semibold text-neutral-500">Terms & Conditions:</p>
            <p className="text-[10px] text-neutral-600">
              Goods once sold can only be exchanged within 7 days with original invoice tag. No cash refunds.
            </p>
          </div>
        </div>

        {/* GST & Grand Total Calculation */}
        <div className="space-y-1 text-xs border border-neutral-300 rounded-lg p-3 bg-neutral-50">
          <div className="flex justify-between">
            <span>Items Subtotal:</span>
            <span className="font-mono font-bold">{formatCurrency(invoice.subtotal)}</span>
          </div>

          {invoice.itemDiscountTotal > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Item Discounts:</span>
              <span className="font-mono">-{formatCurrency(invoice.itemDiscountTotal)}</span>
            </div>
          )}

          {invoice.overallDiscountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Overall Discount ({invoice.overallDiscountPercent}%):</span>
              <span className="font-mono">-{formatCurrency(invoice.overallDiscountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between font-semibold border-t border-neutral-200 pt-1">
            <span>Taxable Amount:</span>
            <span className="font-mono">{formatCurrency(invoice.taxableAmount)}</span>
          </div>

          {invoice.isInterState ? (
            <div className="flex justify-between">
              <span>Integrated GST (IGST):</span>
              <span className="font-mono">{formatCurrency(invoice.igstTotal)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between">
                <span>Central GST (CGST):</span>
                <span className="font-mono">{formatCurrency(invoice.cgstTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>State GST (SGST):</span>
                <span className="font-mono">{formatCurrency(invoice.sgstTotal)}</span>
              </div>
            </>
          )}

          {invoice.roundOff !== 0 && (
            <div className="flex justify-between text-neutral-500">
              <span>Round Off:</span>
              <span className="font-mono">{invoice.roundOff > 0 ? `+${invoice.roundOff}` : invoice.roundOff}</span>
            </div>
          )}

          <div className="flex justify-between font-black text-base border-t-2 border-neutral-900 pt-2 text-neutral-900">
            <span>GRAND TOTAL:</span>
            <span className="font-mono text-indigo-950">{formatCurrency(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Signature Section */}
      <div className="mt-12 pt-6 border-t border-neutral-300 flex justify-between items-end text-xs">
        <div className="text-neutral-500 text-[10px]">
          <p>This is a computer generated tax invoice.</p>
          <p>Generated by StitchPOS Textile & Apparel Retail System</p>
        </div>

        <div className="text-right">
          <p className="font-bold uppercase text-neutral-800">For {shopSettings.shopName}</p>
          <div className="h-12"></div>
          <p className="border-t border-neutral-400 pt-1 font-semibold text-neutral-700">
            Authorized Signatory
          </p>
        </div>
      </div>
    </div>
  );
};
