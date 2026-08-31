import React, { useState } from 'react';
import {
  Boxes,
  AlertTriangle,
  History,
  ArrowDownRight,
  ArrowUpRight,
  Search,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { Badge } from '../common/Badge';
import { StockAdjustModal } from './StockAdjustModal';

export const InventoryScreen: React.FC = () => {
  const { products, stockMovements } = useApp();

  const [activeTab, setActiveTab] = useState<'stock' | 'history'>('stock');
  const [search, setSearch] = useState('');
  const [adjustProd, setAdjustProd] = useState<Product | null>(null);

  const totalProducts = products.length;
  const totalStockUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockItems = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel);
  const outOfStockItems = products.filter((p) => p.stock <= 0);

  const filteredProducts = products.filter((p) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const filteredMovements = stockMovements.filter((m) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      m.productName.toLowerCase().includes(q) ||
      m.sku.toLowerCase().includes(q) ||
      m.reference.toLowerCase().includes(q) ||
      m.user.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Inventory & Stock Control
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time textile stock, reorder warnings, and complete inventory movement logs.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-slate-100 p-0.5 rounded-md text-xs font-semibold border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className={`px-3.5 py-1.5 rounded transition-all cursor-pointer ${
              activeTab === 'stock' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Current Stock ({totalProducts})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded transition-all cursor-pointer ${
              activeTab === 'history' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Movement Audit Log ({stockMovements.length})
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Products
          </span>
          <p className="text-2xl font-bold text-slate-900 font-mono">{totalProducts}</p>
          <p className="text-[11px] text-slate-500">Unique styles & SKUs</p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Stock Units
          </span>
          <p className="text-2xl font-bold text-indigo-700 font-mono">{totalStockUnits} pcs</p>
          <p className="text-[11px] text-slate-500">In physical store</p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
            Low Stock Items
          </span>
          <p className="text-2xl font-bold text-amber-600 font-mono">{lowStockItems.length}</p>
          <p className="text-[11px] text-amber-600">Needs PO reorder</p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
            Out of Stock
          </span>
          <p className="text-2xl font-bold text-rose-600 font-mono">{outOfStockItems.length}</p>
          <p className="text-[11px] text-rose-600">Zero inventory</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter by product name, SKU, reference, user..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 bg-white rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        />
      </div>

      {/* View 1: Stock Level Table */}
      {activeTab === 'stock' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4 text-center">Current Stock</th>
                  <th className="py-3 px-4 text-center">Reorder Level</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((prod) => {
                  const isOut = prod.stock <= 0;
                  const isLow = prod.stock <= prod.reorderLevel;

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{prod.name}</p>
                        {prod.color && (
                          <span className="text-[11px] text-slate-400">{prod.color}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-600">
                        {prod.sku}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                          {prod.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">{prod.size}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-sm text-slate-900">
                        {prod.stock}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">
                        {prod.reorderLevel}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant={isOut ? 'danger' : isLow ? 'warning' : 'success'} size="sm">
                          {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setAdjustProd(prod)}
                          className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition-colors cursor-pointer border border-indigo-200"
                        >
                          Adjust Stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View 2: Movement History Table */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-center">Qty Change</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Recorded By</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMovements.map((mov) => {
                  const isPositive = mov.quantity > 0;
                  const typeVariant =
                    mov.type === 'purchase'
                      ? 'success'
                      : mov.type === 'sale'
                      ? 'primary'
                      : mov.type === 'return'
                      ? 'warning'
                      : 'neutral';

                  return (
                    <tr key={mov.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-500">{mov.date}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{mov.productName}</td>
                      <td className="py-3 px-4 font-mono text-slate-600">{mov.sku}</td>
                      <td className="py-3 px-4">
                        <Badge variant={typeVariant} size="sm">
                          {mov.type.toUpperCase()}
                        </Badge>
                      </td>
                      <td
                        className={`py-3 px-4 text-center font-mono font-bold ${
                          isPositive ? 'text-green-600' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? `+${mov.quantity}` : mov.quantity} pcs
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">{mov.reference}</td>
                      <td className="py-3 px-4 text-slate-600">{mov.user}</td>
                      <td className="py-3 px-4 text-slate-400 italic">{mov.notes || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Adjust Modal */}
      <StockAdjustModal
        isOpen={!!adjustProd}
        onClose={() => setAdjustProd(null)}
        product={adjustProd}
      />
    </div>
  );
};
