import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Filter,
  Edit2,
  Trash2,
  Shirt,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  XCircle,
  Tag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { ProductFormModal } from './ProductFormModal';
import { Modal } from '../common/Modal';

export const ProductsScreen: React.FC = () => {
  const { products, categories, deleteProduct, updateProduct, showToast, currentUser } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [deleteConfirmProd, setDeleteConfirmProd] = useState<Product | null>(null);

  // Filter logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q));

      const matchesCat =
        selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();

      let matchesStock = true;
      if (stockFilter === 'low') {
        matchesStock = p.stock > 0 && p.stock <= p.reorderLevel;
      } else if (stockFilter === 'out') {
        matchesStock = p.stock <= 0;
      }

      return matchesSearch && matchesCat && matchesStock;
    });
  }, [products, search, selectedCategory, stockFilter]);

  const handleEdit = (prod: Product) => {
    setProductToEdit(prod);
    setFormModalOpen(true);
  };

  const handleToggleStatus = (prod: Product) => {
    updateProduct({ ...prod, isActive: !prod.isActive });
    showToast(`Product marked as ${!prod.isActive ? 'Active' : 'Inactive'}`, 'info');
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirmProd) {
      deleteProduct(deleteConfirmProd.id);
      setDeleteConfirmProd(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Product Catalog & Pricing
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Manage textile apparel inventory, custom product names, GST classifications, and pricing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setProductToEdit(null);
            setFormModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm shadow-indigo-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-neutral-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by product name, SKU, brand, barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden bg-white font-medium"
            >
              <option value="all">All Categories ({products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stock Filter Pills */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-neutral-400 uppercase tracking-wider text-[10px]">
            Stock Filter:
          </span>
          <button
            type="button"
            onClick={() => setStockFilter('all')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              stockFilter === 'all'
                ? 'bg-neutral-900 text-white font-bold'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            All Stock
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('low')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              stockFilter === 'low'
                ? 'bg-amber-500 text-white font-bold'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            Low Stock ({products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel).length})
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('out')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              stockFilter === 'out'
                ? 'bg-rose-600 text-white font-bold'
                : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200'
            }`}
          >
            Out of Stock ({products.filter((p) => p.stock <= 0).length})
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/70 text-neutral-500 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">SKU / Code</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Size & Color</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4 text-right">Selling Price</th>
                <th className="py-3 px-4 text-right">GST %</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-neutral-400">
                    <Boxes className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                    <p className="font-bold text-neutral-600">No products match your criteria</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  const isOut = prod.stock <= 0;
                  const isLow = prod.stock <= prod.reorderLevel;

                  return (
                    <tr key={prod.id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-bold text-neutral-900">{prod.name}</p>
                        {prod.brand && (
                          <span className="text-[11px] text-neutral-400">{prod.brand}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-neutral-600">
                        {prod.sku}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                          {prod.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-neutral-800">{prod.size}</div>
                        {prod.color && (
                          <span className="text-[11px] text-neutral-400">{prod.color}</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={isOut ? 'danger' : isLow ? 'warning' : 'success'} size="sm">
                          {isOut ? '0 (Out)' : `${prod.stock} units`}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-extrabold text-neutral-900">
                        {formatCurrency(prod.sellingPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-neutral-700">
                        {prod.gstRate}%
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(prod)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            prod.isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300'
                          }`}
                          title="Click to toggle status"
                        >
                          {prod.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(prod)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteConfirmProd(prod)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Form Modal */}
      <ProductFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        productToEdit={productToEdit}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmProd}
        onClose={() => setDeleteConfirmProd(null)}
        title="Confirm Delete Product"
        subtitle="This action cannot be undone"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-700">
            Are you sure you want to permanently delete{' '}
            <strong className="text-neutral-900">{deleteConfirmProd?.name}</strong> (SKU:{' '}
            {deleteConfirmProd?.sku})?
          </p>

          <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => setDeleteConfirmProd(null)}
              className="px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs"
            >
              Delete Product
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
