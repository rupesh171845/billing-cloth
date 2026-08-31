import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  User,
  UserPlus,
  CreditCard,
  QrCode,
  Banknote,
  Building2,
  FileCheck,
  Percent,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Split,
  Tag,
  Clock,
  Printer,
  FileText,
  Check,
  ChevronDown,
  Layers,
  Shirt,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { calculateBillTotals } from '../../utils/calculations';
import { PaymentMethod, Product } from '../../types';
import { QuickAddProductModal } from './QuickAddProductModal';
import { QuickAddCustomerModal } from './QuickAddCustomerModal';
import { SplitPaymentModal } from './SplitPaymentModal';
import { BillSuccessModal } from './BillSuccessModal';
import { Badge } from '../common/Badge';

interface POSScreenProps {
  onPreviewInvoice: (invoice: any, format: 'thermal80' | 'a4') => void;
}

export const POSScreen: React.FC<POSScreenProps> = ({ onPreviewInvoice }) => {
  const {
    products,
    categories,
    cart,
    addToCart,
    addCustomCartItem,
    updateCartItemQty,
    updateCartItemRate,
    updateCartItemDiscount,
    updateCartItemGst,
    updateCartItemSize,
    removeFromCart,
    clearCart,
    currentCustomer,
    setCurrentCustomer,
    walkInCustomer,
    updateWalkInCustomer,
    customers,
    overallDiscountPercent,
    setOverallDiscountPercent,
    isInterState,
    setIsInterState,
    paymentMethod,
    setPaymentMethod,
    splitDetails,
    setSplitDetails,
    currentInvoiceNumber,
    completeBill,
    lastCompletedInvoice,
    setLastCompletedInvoice,
    shopSettings,
    showToast,
  } = useApp();

  // Local POS search and filters
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  // Modals
  const [quickProductModalOpen, setQuickProductModalOpen] = useState(false);
  const [quickCustomerModalOpen, setQuickCustomerModalOpen] = useState(false);
  const [splitModalOpen, setSplitModalOpen] = useState(false);
  const [billNotes, setBillNotes] = useState('');
  const [showCustomItemRow, setShowCustomItemRow] = useState(false);

  // Custom one-off item state
  const [customItemName, setCustomItemName] = useState('');
  const [customItemCategory, setCustomItemCategory] = useState('Shirt');
  const [customItemSize, setCustomItemSize] = useState('Free Size');
  const [customItemRate, setCustomItemRate] = useState<number>(500);
  const [customItemQty, setCustomItemQty] = useState<number>(1);
  const [customItemGst, setCustomItemGst] = useState<number>(5);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.isActive) return false;
      const matchesCat =
        selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();
      const query = productSearch.toLowerCase().trim();
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        (p.barcode && p.barcode.includes(query)) ||
        (p.color && p.color.toLowerCase().includes(query));
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategory, productSearch]);

  // Customer search matching
  const matchedCustomers = useMemo(() => {
    if (!customerSearch.trim()) return [];
    const q = customerSearch.toLowerCase();
    return customers.filter(
      (c) => c.phone.includes(q) || c.name.toLowerCase().includes(q) || (c.city && c.city.toLowerCase().includes(q))
    );
  }, [customers, customerSearch]);

  // Bill Totals
  const totals = calculateBillTotals(cart, overallDiscountPercent, isInterState);

  const handleAddCustomLineItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemName.trim()) {
      showToast('Please enter a product name.', 'error');
      return;
    }

    addCustomCartItem({
      name: customItemName.trim(),
      category: customItemCategory,
      size: customItemSize,
      rate: Number(customItemRate) || 0,
      qty: Number(customItemQty) || 1,
      gstRate: Number(customItemGst) || 5,
    });

    setCustomItemName('');
    setShowCustomItemRow(false);
  };

  const handleCompleteBill = async () => {
    if (cart.length === 0) {
      showToast('Cannot complete bill: Cart is empty.', 'error');
      return;
    }
    await completeBill(billNotes);
    setBillNotes('');
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row overflow-hidden bg-slate-50">
      {/* ================= LEFT PANE: PRODUCT SEARCH & CATALOG (60%) ================= */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-slate-200 bg-white">
        {/* Top Control Bar: Search & Quick Add */}
        <div className="p-3 sm:p-4 border-b border-slate-200 space-y-2.5 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="pos-product-search"
                type="text"
                placeholder="Scan barcode or search name/SKU (F2)..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full text-xs sm:text-sm bg-white pl-9 pr-4 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all font-mono"
              />
              {productSearch && (
                <button
                  type="button"
                  onClick={() => setProductSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 hover:text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setQuickProductModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs cursor-pointer whitespace-nowrap transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCustomItemRow(!showCustomItemRow)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                showCustomItemRow
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-50'
              }`}
              title="Add a quick custom item not in inventory"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Custom Item</span>
            </button>
          </div>

          {/* Quick Custom Item Drawer/Bar */}
          {showCustomItemRow && (
            <form
              onSubmit={handleAddCustomLineItem}
              className="p-3 bg-amber-50 rounded-md border border-amber-200 grid grid-cols-2 sm:grid-cols-6 gap-2 items-end animate-in fade-in duration-150"
            >
              <div className="col-span-2 sm:col-span-2">
                <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                  Custom Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alteration / Custom Saree"
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  className="w-full text-xs bg-white px-2.5 py-1.5 rounded-md border border-amber-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider">Size</label>
                <input
                  type="text"
                  value={customItemSize}
                  onChange={(e) => setCustomItemSize(e.target.value)}
                  className="w-full text-xs bg-white px-2 py-1.5 rounded-md border border-amber-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider">Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={customItemRate}
                  onChange={(e) => setCustomItemRate(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-white px-2 py-1.5 rounded-md border border-amber-300 focus:outline-none font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider">GST %</label>
                <select
                  value={customItemGst}
                  onChange={(e) => setCustomItemGst(parseInt(e.target.value))}
                  className="w-full text-xs bg-white px-1.5 py-1.5 rounded-md border border-amber-300 focus:outline-none"
                >
                  <option value="0">0%</option>
                  <option value="5">5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                </select>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <button
                  type="submit"
                  className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-md shadow-xs cursor-pointer"
                >
                  + Add to Bill
                </button>
              </div>
            </form>
          )}

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap text-xs font-semibold cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap text-xs font-semibold cursor-pointer ${
                  selectedCategory.toLowerCase() === cat.name.toLowerCase()
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="flex-1 p-3 sm:p-4 overflow-y-auto custom-scrollbar bg-slate-50/40">
          {filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
              <Shirt className="w-10 h-10 stroke-1 text-slate-300 mb-2" />
              <p className="font-bold text-slate-700 text-sm">No matching products found</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Try searching with another keyword or click &quot;Add Product&quot; to register a new textile item.
              </p>
              <button
                type="button"
                onClick={() => setQuickProductModalOpen(true)}
                className="mt-3 px-3.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md text-xs font-bold border border-indigo-200 cursor-pointer"
              >
                + Create &quot;{productSearch}&quot; Product
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredProducts.map((prod) => {
                const inCart = cart.find((i) => i.productId === prod.id);
                const isOutOfStock = prod.stock <= 0;
                const isLowStock = prod.stock <= prod.reorderLevel;

                return (
                  <div
                    key={prod.id}
                    onClick={() => addToCart(prod)}
                    className={`relative p-3.5 rounded-lg border transition-all cursor-pointer select-none flex flex-col justify-between shadow-xs ${
                      inCart
                        ? 'border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500'
                        : isOutOfStock
                        ? 'border-rose-200 bg-rose-50/30 opacity-75'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-1.5">
                        <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                          {prod.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isOutOfStock
                              ? 'bg-rose-100 text-rose-700'
                              : isLowStock
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {prod.stock} in stock
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {prod.name}
                      </h4>

                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="font-mono bg-slate-100 px-1 rounded font-semibold text-slate-700">
                          {prod.size}
                        </span>
                        {prod.color && <span>• {prod.color}</span>}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900 font-mono">
                          {formatCurrency(prod.sellingPrice)}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">+{prod.gstRate}%</span>
                      </div>

                      {inCart ? (
                        <span className="w-5 h-5 rounded bg-indigo-600 text-white flex items-center justify-center text-[11px] font-bold">
                          {inCart.qty}
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-600 flex items-center justify-center text-[11px] font-bold transition-colors">
                          +
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ================= RIGHT PANE: ACTIVE BILL & CHECKOUT (40%) ================= */}
      <div className="w-full lg:w-[460px] xl:w-[500px] flex flex-col h-full bg-white border-l border-slate-200 shadow-sm overflow-hidden">
        {/* Bill Header & Customer Selection */}
        <div className="p-3.5 border-b border-slate-200 bg-slate-50 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Invoice No:
              </span>
              <span className="text-xs font-bold text-indigo-700 font-mono bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                {currentInvoiceNumber}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsInterState(!isInterState)}
                className={`text-[11px] font-bold px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                  isInterState
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
                title="Toggle between Intra-State (CGST+SGST) and Inter-State (IGST)"
              >
                {isInterState ? 'IGST (Inter-State)' : 'CGST+SGST (Intra)'}
              </button>

              <button
                type="button"
                onClick={clearCart}
                disabled={cart.length === 0}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                Clear Bill
              </button>
            </div>
          </div>

          {/* Customer Selection Row */}
          <div className="relative">
            {currentCustomer ? (
              <div className="flex items-center justify-between p-2 bg-indigo-50 rounded-md border border-indigo-200 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px]">
                    {currentCustomer.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{currentCustomer.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">{currentCustomer.phone}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentCustomer(null)}
                  className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="pos-customer-phone"
                      type="tel"
                      placeholder="Customer Phone (F4)..."
                      value={walkInCustomer.phone}
                      onChange={(e) => {
                        updateWalkInCustomer('phone', e.target.value);
                        setCustomerSearch(e.target.value);
                        setShowCustomerDropdown(true);
                      }}
                      onFocus={() => setShowCustomerDropdown(true)}
                      className="w-full text-xs bg-white pl-8 pr-3 py-1.5 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none font-mono"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Customer Name..."
                    value={walkInCustomer.name}
                    onChange={(e) => updateWalkInCustomer('name', e.target.value)}
                    className="w-1/3 text-xs bg-white px-2.5 py-1.5 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setQuickCustomerModalOpen(true)}
                    className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
                    title="Add Full Customer Record"
                  >
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>

                {/* Customer search drop list */}
                {showCustomerDropdown && matchedCustomers.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-md shadow-lg border border-slate-200 z-50 p-1 divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {matchedCustomers.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setCurrentCustomer(c);
                          setShowCustomerDropdown(false);
                        }}
                        className="p-2 hover:bg-indigo-50 rounded-sm cursor-pointer text-xs flex items-center justify-between"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{c.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{c.phone}</p>
                        </div>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                          {c.totalBills} Bills
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bill Cart Items Table */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 sm:p-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <ShoppingBag className="w-8 h-8 stroke-1 text-slate-300 mb-2" />
              <p className="font-bold text-slate-700 text-xs">Bill cart is empty</p>
              <p className="text-[11px] text-slate-400 mt-0.5 max-w-xs">
                Select products from catalog or press F2 to search by barcode / SKU.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-md border border-slate-200 bg-slate-50/50 hover:bg-slate-50 shadow-2xs space-y-2 text-xs"
                >
                  {/* Row 1: Name, Size, and Remove */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-bold text-slate-900 leading-snug">{item.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                        <span className="font-mono text-slate-600">SKU: {item.sku}</span>
                        <span>•</span>
                        <input
                          type="text"
                          value={item.size}
                          onChange={(e) => updateCartItemSize(item.id, e.target.value)}
                          className="w-16 px-1 py-0.2 bg-white rounded border border-slate-200 font-medium text-[10px] text-center"
                          title="Click to edit size"
                        />
                        <span>•</span>
                        <span>HSN: {item.hsn}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                      title="Remove Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Row 2: Qty, Rate, Discount, GST, Line Total */}
                  <div className="grid grid-cols-4 gap-2 items-center pt-1.5 border-t border-slate-200/80">
                    {/* Quantity controls */}
                    <div className="flex items-center bg-white rounded p-0.5 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => updateCartItemQty(item.id, item.qty - 1)}
                        className="w-5 h-5 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => updateCartItemQty(item.id, parseInt(e.target.value) || 1)}
                        className="w-7 text-center font-bold bg-transparent text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateCartItemQty(item.id, item.qty + 1)}
                        className="w-5 h-5 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {/* Editable Rate */}
                    <div>
                      <div className="relative">
                        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={item.rate}
                          onChange={(e) => updateCartItemRate(item.id, parseFloat(e.target.value) || 0)}
                          className="w-full text-xs font-bold pl-4 pr-1 py-0.5 bg-white rounded border border-slate-200 focus:outline-none"
                          title="Unit Selling Price"
                        />
                      </div>
                    </div>

                    {/* Discount % & GST % */}
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discountPercent}
                        onChange={(e) =>
                          updateCartItemDiscount(item.id, parseFloat(e.target.value) || 0)
                        }
                        className="w-10 text-[11px] px-1 py-0.5 bg-white rounded border border-slate-200 text-center font-semibold"
                        title="Discount %"
                      />
                      <span className="text-[10px] text-slate-400">%</span>

                      <select
                        value={item.gstRate}
                        onChange={(e) => updateCartItemGst(item.id, parseInt(e.target.value))}
                        className="text-[10px] bg-white rounded border border-slate-200 px-1 py-0.5 font-semibold"
                        title="GST Rate"
                      >
                        <option value="0">0%</option>
                        <option value="5">5%</option>
                        <option value="12">12%</option>
                        <option value="18">18%</option>
                      </select>
                    </div>

                    {/* Amount */}
                    <div className="text-right">
                      <p className="font-bold text-slate-900 font-mono">
                        {formatCurrency(item.totalAmount)}
                      </p>
                      {item.discountAmount > 0 && (
                        <p className="text-[10px] text-green-600 font-medium">
                          -₹{item.discountAmount}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bill Calculations & Checkout Footer */}
        <div className="border-t border-slate-200 bg-slate-50 p-3.5 space-y-3">
          {/* Subtotal, Discount, Tax Breakdown */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal ({cart.reduce((a, b) => a + b.qty, 0)} pcs):</span>
              <span className="font-mono font-bold text-slate-900">
                {formatCurrency(totals.subtotal)}
              </span>
            </div>

            {totals.itemDiscountTotal > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Item Level Discount:</span>
                <span className="font-mono font-bold">
                  -{formatCurrency(totals.itemDiscountTotal)}
                </span>
              </div>
            )}

            {/* Overall Discount Input */}
            <div className="flex items-center justify-between text-slate-600">
              <div className="flex items-center gap-1">
                <span>Overall Discount (%):</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={overallDiscountPercent === 0 ? '' : overallDiscountPercent}
                  placeholder="0"
                  onChange={(e) => setOverallDiscountPercent(parseFloat(e.target.value) || 0)}
                  className="w-12 text-center text-xs font-bold px-1 py-0.5 bg-white border border-slate-200 rounded"
                />
              </div>
              {totals.overallDiscountAmount > 0 && (
                <span className="font-mono font-bold text-green-700">
                  -{formatCurrency(totals.overallDiscountAmount)}
                </span>
              )}
            </div>

            <div className="flex justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-200">
              <span>Taxable Value:</span>
              <span className="font-mono">{formatCurrency(totals.taxableAmount)}</span>
            </div>

            {isInterState ? (
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>IGST Total:</span>
                <span className="font-mono">{formatCurrency(totals.igstTotal)}</span>
              </div>
            ) : (
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>CGST + SGST (50% each):</span>
                <span className="font-mono">
                  {formatCurrency(totals.cgstTotal)} + {formatCurrency(totals.sgstTotal)}
                </span>
              </div>
            )}

            {totals.roundOff !== 0 && (
              <div className="flex justify-between text-slate-400 text-[10px]">
                <span>Round Off:</span>
                <span className="font-mono">
                  {totals.roundOff > 0 ? `+${totals.roundOff}` : totals.roundOff}
                </span>
              </div>
            )}
          </div>

          {/* GRAND TOTAL BANNER */}
          <div className="p-3.5 rounded-lg bg-slate-900 text-white flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Grand Total
              </span>
              <p className="text-[11px] text-slate-300">Incl. all taxes & discounts</p>
            </div>
            <p className="text-2xl font-bold font-mono text-emerald-400">
              {formatCurrency(totals.grandTotal)}
            </p>
          </div>

          {/* Payment Method Selector Buttons */}
          <div id="pos-payment-methods" className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Payment Mode (F8)
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`py-1.5 px-2 rounded-md border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Banknote className="w-3.5 h-3.5" />
                <span>Cash</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`py-1.5 px-2 rounded-md border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  paymentMethod === 'upi'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`py-1.5 px-2 rounded-md border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('bank_transfer')}
                className={`py-1.5 px-2 rounded-md border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  paymentMethod === 'bank_transfer'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bank IMPS</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('credit')}
                className={`py-1.5 px-2 rounded-md border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  paymentMethod === 'credit'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Credit Due</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('split');
                  setSplitModalOpen(true);
                }}
                className={`py-1.5 px-2 rounded-md border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  paymentMethod === 'split'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Split className="w-3.5 h-3.5" />
                <span>Split Pay</span>
              </button>
            </div>
          </div>

          {/* COMPLETE BILL ACTION BUTTON */}
          <button
            type="button"
            onClick={handleCompleteBill}
            disabled={cart.length === 0}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-xs cursor-pointer transition-colors"
          >
            <Check className="w-4 h-4 stroke-2" />
            <span>COMPLETE BILL</span>
            <span className="text-[10px] bg-black/20 px-1.5 py-0.5 rounded font-mono font-bold">
              F9
            </span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <QuickAddProductModal
        isOpen={quickProductModalOpen}
        onClose={() => setQuickProductModalOpen(false)}
        onAddedAndAddToCart={(newProd) => addToCart(newProd)}
      />

      <QuickAddCustomerModal
        isOpen={quickCustomerModalOpen}
        onClose={() => setQuickCustomerModalOpen(false)}
        onCustomerSelected={(cust) => setCurrentCustomer(cust)}
      />

      <SplitPaymentModal
        isOpen={splitModalOpen}
        onClose={() => setSplitModalOpen(false)}
        grandTotal={totals.grandTotal}
        initialSplit={splitDetails}
        onApplySplit={(details) => setSplitDetails(details)}
      />

      <BillSuccessModal
        isOpen={!!lastCompletedInvoice}
        invoice={lastCompletedInvoice}
        onClose={() => setLastCompletedInvoice(null)}
        onNewBill={() => {
          setLastCompletedInvoice(null);
          clearCart();
        }}
        onPreviewInvoice={(inv, format) => onPreviewInvoice(inv, format)}
      />
    </div>
  );
};
