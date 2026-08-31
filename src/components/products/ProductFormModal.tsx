import React, { useState, useEffect } from 'react';
import { Plus, Check, Trash2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaved?: (product: Product) => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaved,
}) => {
  const { categories, addCategory, addProduct, updateProduct, shopSettings } = useApp();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Shirt');
  const [subcategory, setSubcategory] = useState('');
  const [brand, setBrand] = useState('');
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
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setSku(productToEdit.sku);
      setBarcode(productToEdit.barcode || '');
      setCategory(productToEdit.category);
      setSubcategory(productToEdit.subcategory || '');
      setBrand(productToEdit.brand || '');
      setSize(productToEdit.size);
      setColor(productToEdit.color || '');
      setHsn(productToEdit.hsn);
      setPurchasePrice(productToEdit.purchasePrice);
      setSellingPrice(productToEdit.sellingPrice);
      setDiscount(productToEdit.discount);
      setGstRate(productToEdit.gstRate);
      setStock(productToEdit.stock);
      setReorderLevel(productToEdit.reorderLevel);
      setDescription(productToEdit.description || '');
      setIsActive(productToEdit.isActive);
    } else {
      setName('');
      setSku('');
      setBarcode('');
      setCategory(categories[0]?.name || 'Shirt');
      setSubcategory('');
      setBrand('');
      setSize('L (40)');
      setColor('');
      setHsn('6205');
      setPurchasePrice(450);
      setSellingPrice(899);
      setDiscount(0);
      setGstRate(shopSettings.defaultGstRate || 5);
      setStock(20);
      setReorderLevel(5);
      setDescription('');
      setIsActive(true);
    }
  }, [productToEdit, isOpen, categories, shopSettings]);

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

    if (productToEdit) {
      const updated: Product = {
        ...productToEdit,
        name: name.trim(),
        sku: generatedSku,
        barcode: barcode.trim() || undefined,
        category,
        subcategory: subcategory.trim() || undefined,
        brand: brand.trim() || undefined,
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
        description: description.trim() || undefined,
        isActive,
      };
      updateProduct(updated);
      if (onSaved) onSaved(updated);
    } else {
      const created = addProduct({
        name: name.trim(),
        sku: generatedSku,
        barcode: barcode.trim() || undefined,
        category,
        subcategory: subcategory.trim() || undefined,
        brand: brand.trim() || undefined,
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
        description: description.trim() || undefined,
        isActive,
      });
      if (onSaved) onSaved(created);
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={productToEdit ? 'Edit Product' : 'Add New Textile Product'}
      subtitle="Define custom product name, pricing, GST percentage, and size specifications"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Product Name */}
        <div>
          <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
            Product Name (Fully Custom) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Pure Linen Mandarin Collar Shirt, Silk Saree, Denim Jeans..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
          />
        </div>

        {/* Category, Brand, Subcategory */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Category *
              </label>
              <button
                type="button"
                onClick={() => setShowNewCatInput(!showNewCatInput)}
                className="text-[11px] text-indigo-600 font-bold hover:underline"
              >
                {showNewCatInput ? 'Existing' : '+ New'}
              </button>
            </div>
            {showNewCatInput ? (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Category..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 text-xs px-2.5 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleAddNewCategory}
                  className="px-2.5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                >
                  Add
                </button>
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Subcategory
            </label>
            <input
              type="text"
              placeholder="Formal, Casual, Festive..."
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Brand / Manufacturer
            </label>
            <input
              type="text"
              placeholder="e.g. In-house / Louis / Surat Silks"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Size, Color, HSN, Barcode */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Size / Fit *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 38, 40, XL, 32, Free Size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full text-sm font-semibold px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Color / Shade
            </label>
            <input
              type="text"
              placeholder="e.g. Royal Blue"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              HSN / SAC Code
            </label>
            <input
              type="text"
              placeholder="6205, 5208, 5007"
              value={hsn}
              onChange={(e) => setHsn(e.target.value)}
              className="w-full text-sm font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Barcode / EAN
            </label>
            <input
              type="text"
              placeholder="Optional Barcode"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              className="w-full text-sm font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Pricing, Cost, GST */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Selling MRP (₹) *
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              value={sellingPrice}
              onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
              className="w-full text-sm font-extrabold px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden text-indigo-950 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Purchase Cost (₹)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
              className="w-full text-sm font-semibold px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Default Discount (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              GST Rate (%)
            </label>
            <select
              value={gstRate}
              onChange={(e) => setGstRate(parseInt(e.target.value))}
              className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden bg-white font-bold"
            >
              <option value="0">0% (Exempt)</option>
              <option value="5">5% (Fabrics &lt; ₹1,000)</option>
              <option value="12">12% (Fabrics &gt; ₹1,000)</option>
              <option value="18">18% (Standard)</option>
              <option value="28">28% (Luxury)</option>
            </select>
          </div>
        </div>

        {/* Stock, Reorder Level, SKU */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Current Stock Units *
            </label>
            <input
              type="number"
              min="0"
              required
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value) || 0)}
              className="w-full text-sm font-bold px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Reorder Warning Level
            </label>
            <input
              type="number"
              min="0"
              value={reorderLevel}
              onChange={(e) => setReorderLevel(parseInt(e.target.value) || 0)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Product SKU / Code
            </label>
            <input
              type="text"
              placeholder="e.g. SHIRT-COT-01"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full text-sm font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
          <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span>Product is Active in POS Billing</span>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm shadow-indigo-200"
            >
              <Check className="w-4 h-4" />
              <span>{productToEdit ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
