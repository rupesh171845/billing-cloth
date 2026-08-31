import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  FileSpreadsheet,
  Printer,
  Download,
  Landmark,
  TrendingUp,
  Percent,
  Receipt,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export const ReportsScreen: React.FC = () => {
  const { invoices, returns, products } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const [dateRange, setDateRange] = useState<'today' | '7days' | 'month' | 'custom'>('month');
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(todayStr);

  // Filter invoices by date range
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (inv.status === 'cancelled') return false;

      if (dateRange === 'today') {
        return inv.date === todayStr;
      } else if (dateRange === '7days') {
        const d7 = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
        return inv.date >= d7 && inv.date <= todayStr;
      } else if (dateRange === 'month') {
        const d30 = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
        return inv.date >= d30 && inv.date <= todayStr;
      } else {
        return (!startDate || inv.date >= startDate) && (!endDate || inv.date <= endDate);
      }
    });
  }, [invoices, dateRange, startDate, endDate, todayStr]);

  // Aggregate Metrics
  const grossSales = filteredInvoices.reduce((s, i) => s + i.subtotal, 0);
  const totalDiscount = filteredInvoices.reduce(
    (s, i) => s + i.itemDiscountTotal + i.overallDiscountAmount,
    0
  );
  const totalTaxable = filteredInvoices.reduce((s, i) => s + i.taxableAmount, 0);
  const totalCgst = filteredInvoices.reduce((s, i) => s + i.cgstTotal, 0);
  const totalSgst = filteredInvoices.reduce((s, i) => s + i.sgstTotal, 0);
  const totalIgst = filteredInvoices.reduce((s, i) => s + i.igstTotal, 0);
  const totalGst = totalCgst + totalSgst + totalIgst;
  const grandTotal = filteredInvoices.reduce((s, i) => s + i.grandTotal, 0);
  const totalItemsSold = filteredInvoices.reduce(
    (s, i) => s + i.items.reduce((sum, it) => sum + it.qty, 0),
    0
  );

  // GSTR-1 Slab Breakdown (0%, 5%, 12%, 18%)
  const gstSlabs: {
    [rate: number]: { taxable: number; cgst: number; sgst: number; igst: number; totalGst: number };
  } = {
    0: { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalGst: 0 },
    5: { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalGst: 0 },
    12: { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalGst: 0 },
    18: { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalGst: 0 },
  };

  // HSN Summary Map
  const hsnMap: {
    [hsn: string]: { description: string; qty: number; taxable: number; gst: number; total: number };
  } = {};

  filteredInvoices.forEach((inv) => {
    inv.items.forEach((item) => {
      const rate = item.gstRate || 5;
      if (!gstSlabs[rate]) {
        gstSlabs[rate] = { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalGst: 0 };
      }

      gstSlabs[rate].taxable += item.taxableAmount;
      if (inv.isInterState) {
        gstSlabs[rate].igst += item.gstAmount;
      } else {
        gstSlabs[rate].cgst += item.gstAmount / 2;
        gstSlabs[rate].sgst += item.gstAmount / 2;
      }
      gstSlabs[rate].totalGst += item.gstAmount;

      // HSN tracking
      const h = item.hsn || '6205';
      if (!hsnMap[h]) {
        hsnMap[h] = {
          description: item.name,
          qty: 0,
          taxable: 0,
          gst: 0,
          total: 0,
        };
      }
      hsnMap[h].qty += item.qty;
      hsnMap[h].taxable += item.taxableAmount;
      hsnMap[h].gst += item.gstAmount;
      hsnMap[h].total += item.totalAmount;
    });
  });

  // Export to CSV
  const handleExportCsv = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Invoice Number,Date,Customer Name,Phone,Payment Mode,Taxable Amount,GST Total,Grand Total\n';

    filteredInvoices.forEach((inv) => {
      csvContent += `"${inv.invoiceNumber}","${inv.date}","${inv.customerName}","${inv.customerPhone}","${inv.paymentMethod}",${inv.taxableAmount},${inv.totalGst},${inv.grandTotal}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `StitchPOS_Sales_Report_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header & Date Range */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Financial & GST Tax Reports
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            GSTR-1 compliant tax filing breakdowns, HSN summaries, and sales analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Date Pills */}
          <div className="flex bg-neutral-200/80 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setDateRange('today')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                dateRange === 'today' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setDateRange('7days')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                dateRange === '7days' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setDateRange('month')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                dateRange === 'month' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
              }`}
            >
              This Month
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Total Invoices
          </span>
          <p className="text-2xl font-black text-neutral-900 font-mono">
            {filteredInvoices.length} Bills
          </p>
          <p className="text-[11px] text-neutral-500">{totalItemsSold} textile units sold</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Taxable Turnover
          </span>
          <p className="text-2xl font-black text-indigo-900 font-mono">
            {formatCurrency(totalTaxable)}
          </p>
          <p className="text-[11px] text-neutral-500">Before GST</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-neutral-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Total GST Collected
          </span>
          <p className="text-2xl font-black text-purple-900 font-mono">
            {formatCurrency(totalGst)}
          </p>
          <p className="text-[11px] text-purple-700">CGST + SGST + IGST</p>
        </div>

        <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
            Net Sales Revenue
          </span>
          <p className="text-2xl font-black text-emerald-950 font-mono">
            {formatCurrency(grandTotal)}
          </p>
          <p className="text-[11px] text-emerald-700 font-medium">Grand Total Realized</p>
        </div>
      </div>

      {/* GST Slab Breakdown (GSTR-1 Ready) */}
      <div className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-extrabold text-neutral-900">
                GST Rate-wise Filing Summary (GSTR-1)
              </h3>
              <p className="text-xs text-neutral-500">
                Taxable turnover and tax collected split by GST percentage slabs
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">GST Rate</th>
                <th className="py-3 px-4 text-right">Taxable Turnover (₹)</th>
                <th className="py-3 px-4 text-right">CGST Amount (₹)</th>
                <th className="py-3 px-4 text-right">SGST Amount (₹)</th>
                <th className="py-3 px-4 text-right">IGST Amount (₹)</th>
                <th className="py-3 px-4 text-right">Total Tax (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-mono">
              {Object.entries(gstSlabs).map(([rate, data]) => {
                if (data.taxable === 0) return null;
                return (
                  <tr key={rate} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-sans font-bold text-neutral-900">
                      <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs">
                        {rate}% Slab
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-neutral-900">
                      {formatCurrency(data.taxable)}
                    </td>
                    <td className="py-3 px-4 text-right text-neutral-700">
                      {formatCurrency(data.cgst)}
                    </td>
                    <td className="py-3 px-4 text-right text-neutral-700">
                      {formatCurrency(data.sgst)}
                    </td>
                    <td className="py-3 px-4 text-right text-neutral-700">
                      {formatCurrency(data.igst)}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-purple-900">
                      {formatCurrency(data.totalGst)}
                    </td>
                  </tr>
                );
              })}
              {/* Total Row */}
              <tr className="bg-neutral-50 font-bold border-t-2 border-neutral-300">
                <td className="py-3 px-4 font-sans uppercase">Total Summary</td>
                <td className="py-3 px-4 text-right">{formatCurrency(totalTaxable)}</td>
                <td className="py-3 px-4 text-right">{formatCurrency(totalCgst)}</td>
                <td className="py-3 px-4 text-right">{formatCurrency(totalSgst)}</td>
                <td className="py-3 px-4 text-right">{formatCurrency(totalIgst)}</td>
                <td className="py-3 px-4 text-right text-purple-950 font-black">
                  {formatCurrency(totalGst)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* HSN Wise Summary Table */}
      <div className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-neutral-900">HSN / SAC Wise Summary</h3>
          <p className="text-xs text-neutral-500">Mandatory for GST return filing in textile retail</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">HSN Code</th>
                <th className="py-3 px-4">Commodity / Apparel Description</th>
                <th className="py-3 px-4 text-center">Total Quantity</th>
                <th className="py-3 px-4 text-right">Taxable Value (₹)</th>
                <th className="py-3 px-4 text-right">GST Amount (₹)</th>
                <th className="py-3 px-4 text-right">Total Invoice Value (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-mono">
              {Object.entries(hsnMap).map(([hsn, data]) => (
                <tr key={hsn} className="hover:bg-neutral-50">
                  <td className="py-3 px-4 font-bold text-indigo-900">{hsn}</td>
                  <td className="py-3 px-4 font-sans font-medium text-neutral-800">
                    {data.description}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-neutral-900">
                    {data.qty} pcs
                  </td>
                  <td className="py-3 px-4 text-right text-neutral-800">
                    {formatCurrency(data.taxable)}
                  </td>
                  <td className="py-3 px-4 text-right text-purple-900">
                    {formatCurrency(data.gst)}
                  </td>
                  <td className="py-3 px-4 text-right font-black text-neutral-900">
                    {formatCurrency(data.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
