import React, { useState } from 'react';
import { Plus, Check, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';

interface QuickAddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddedAndAddToCart?: (product: any) => void;
}

export const QuickAddProductModal: React.FC<QuickAddProductModalProps> = ({
  isOpen,
  onClose,
  onAddedAndAddToCart,
}) => {
  const { categories, addCategory, addProduct, shopSettings } = useApp();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Shirt');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [size, setSize] = useState('L (40)');
  const [color, setColor] = useState('');
  const [hsn, setHsn] = useState('6205');
  const [purchasePrice, setPurchasePrice] = useState<number>(400);
  const [sellingPrice, setSellingPrice] = useState<number>(799);
  const [discount, setDiscount] = useState<number>(0);
  const [gstRate, setGstRate] = useState<number>(shopSettings.defaultGstRate || 5);
  const [stock, setStock] = useState<number>(20);
  const [reorderLevel, setReorderLevel] = useState<number>(5);
  const [autoAddAfterSave, setAutoAddAfterSave] = useState(true);

  const handleAddNewCategory = () => {
    if (newCategoryName.trim()) {
      const added = addCategory(newCategoryName.trim());
      setCategory(added.name);
      setNewCategoryName('');
      setShowNewCatInput(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const generatedSku = sku.trim() || `TXT-${Date.now().toString().slice(-4)}`;

    const newProd = addProduct({
      name: name.trim(),
      sku: generatedSku,
      barcode: barcode.trim() || undefined,
      category,
      size: size.trim() || 'Free Size',
      color: color.trim() || undefined,
      hsn: hsn.trim() || '6205',
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      discount: Number(discount) || 0,
      discountType: 'percentage',
      gstRate: Number(gstRate) || 5,
      stock: Number(stock) || 0,
      reorderLevel: Number(reorderLevel) || 5,
      isActive: true,
    });

    if (autoAddAfterSave && onAddedAndAddToCart) {
      onAddedAndAddToCart(newProd);
    }

    // Reset fields
    setName('');
    setSku('');
    setBarcode('');
    setColor('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quick Add Product"
      subtitle="Add any custom textile or apparel item to catalog and bill"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Product Name (Fully Custom) */}
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
            Product Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Pure Linen Mandarin Collar Shirt, Silk Saree, Chino Pants..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full text-xs font-semibold px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
          />
        </div>

        {/* Category & New Category Option */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Category <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowNewCatInput(!showNewCatInput)}
                className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer"
              >
                {showNewCatInput ? 'Choose Existing' : '+ New Category'}
              </button>
            </div>

            {showNewCatInput ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New Category Name..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 text-xs px-3 py-1.5 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddNewCategory}
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-semibold hover:bg-indigo-700 cursor-pointer transition-colors"
                >
                  Add
                </button>
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Size / Dimension
            </label>
            <input
              type="text"
              placeholder="e.g. M (38), L (40), 32, Free Size, 6.2m..."
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none bg-white"
            />
          </div>
        </div>

        {/* Pricing & GST */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Selling Price (₹) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={sellingPrice}
                onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                className="w-full text-xs font-bold pl-7 pr-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none text-slate-900 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Purchase Cost (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
              <input
                type="number"
                min="0"
                step="any"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                className="w-full text-xs pl-7 pr-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none text-slate-900 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              GST Rate (%)
            </label>
            <select
              value={gstRate}
              onChange={(e) => setGstRate(parseInt(e.target.value))}
              className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none bg-white font-semibold"
            >
              <option value="0">0% (Nil)</option>
              <option value="5">5% (Fabrics & Apparels &lt; ₹1k)</option>
              <option value="12">12% (Apparels &gt; ₹1k & Manmade)</option>
              <option value="18">18% (Standard Goods)</option>
              <option value="28">28% (Luxury)</option>
            </select>
          </div>
        </div>

        {/* Stock & SKU */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Opening Stock Qty
            </label>
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value) || 0)}
              className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none font-semibold bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Product SKU / Code
            </label>
            <input
              type="text"
              placeholder="Auto-generated if blank"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none font-mono bg-white uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Color / Shade
            </label>
            <input
              type="text"
              placeholder="e.g. Navy Blue, Maroon..."
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 focus:border-indigo-500 focus:outline-none bg-white"
            />
          </div>
        </div>

        {/* Option: Auto Add To Current Cart */}
        <div className="pt-3 flex items-center justify-between border-t border-slate-200">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={autoAddAfterSave}
              onChange={(e) => setAutoAddAfterSave(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <span>Add directly to current bill upon saving</span>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Save Product</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
