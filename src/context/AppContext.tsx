import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ActiveScreen,
  CartItem,
  Category,
  Customer,
  DailyClosing,
  Invoice,
  PaymentMethod,
  Product,
  Purchase,
  SalesReturn,
  ShopSettings,
  SplitPaymentDetails,
  StockMovement,
  Supplier,
  User,
} from '../types';
import {
  initialCategories,
  initialCustomers,
  initialDailyClosing,
  initialInvoices,
  initialProducts,
  initialShopSettings,
  initialStockMovements,
  initialSuppliers,
  initialUsers,
} from '../data/initialData';
import { calculateBillTotals, calculateItemTotals } from '../utils/calculations';
import { generateInvoiceNumber } from '../utils/formatters';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

interface AppContextType {
  activeScreen: ActiveScreen;
  setActiveScreen: (screen: ActiveScreen) => void;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  users: User[];
  categories: Category[];
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  purchases: Purchase[];
  invoices: Invoice[];
  returns: SalesReturn[];
  stockMovements: StockMovement[];
  shopSettings: ShopSettings;
  dailyClosings: DailyClosing[];
  toast: Toast | null;
  showToast: (text: string, type?: 'success' | 'error' | 'info' | 'warning') => void;

  // POS State
  cart: CartItem[];
  currentCustomer: Customer | null;
  walkInCustomer: {
    name: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    city: string;
    state: string;
    gstin: string;
  };
  overallDiscountPercent: number;
  isInterState: boolean;
  paymentMethod: PaymentMethod;
  splitDetails: SplitPaymentDetails;
  currentInvoiceNumber: string;
  lastCompletedInvoice: Invoice | null;
  setLastCompletedInvoice: (inv: Invoice | null) => void;
  quickAddProductModalOpen: boolean;
  setQuickAddProductModalOpen: (open: boolean) => void;
  quickAddCustomerModalOpen: boolean;
  setQuickAddCustomerModalOpen: (open: boolean) => void;

  // POS Actions
  addToCart: (product: Product, customQty?: number, customRate?: number, customSize?: string) => void;
  addCustomCartItem: (item: {
    name: string;
    category: string;
    size: string;
    color?: string;
    hsn?: string;
    rate: number;
    qty: number;
    discountPercent?: number;
    gstRate?: number;
  }) => void;
  updateCartItemQty: (cartItemId: string, qty: number) => void;
  updateCartItemRate: (cartItemId: string, rate: number) => void;
  updateCartItemDiscount: (cartItemId: string, discountPercent: number) => void;
  updateCartItemGst: (cartItemId: string, gstRate: number) => void;
  updateCartItemSize: (cartItemId: string, size: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  setCurrentCustomer: (customer: Customer | null) => void;
  updateWalkInCustomer: (field: string, value: string) => void;
  setOverallDiscountPercent: (pct: number) => void;
  setIsInterState: (isInter: boolean) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setSplitDetails: (details: SplitPaymentDetails) => void;
  completeBill: (notes?: string) => Promise<Invoice | null>;

  // Management Actions
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => boolean;
  addCategory: (name: string) => Category;
  adjustStock: (productId: string, deltaQty: number, type: 'purchase' | 'adjustment', reference: string, notes?: string) => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'totalPurchases' | 'totalBills' | 'createdAt'>) => Customer;
  updateCustomer: (customer: Customer) => void;
  addSupplier: (supplier: Omit<Supplier, 'id' | 'totalPurchases' | 'createdAt'>) => Supplier;
  addPurchase: (purchase: Omit<Purchase, 'id' | 'purchaseNumber' | 'createdAt'>) => void;
  processReturn: (returnData: Omit<SalesReturn, 'id' | 'returnNumber' | 'createdAt'>) => SalesReturn;
  cancelInvoice: (invoiceId: string, reason: string) => boolean;
  updateShopSettings: (settings: Partial<ShopSettings>) => void;
  closeDay: (actualCashCount: number, notes?: string) => DailyClosing;
  resetToInitialData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'stitch_pos_store_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial or stored state
  const loadStored = () => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
    }
    return null;
  };

  const storedData = loadStored();

  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('pos');
  const [users] = useState<User[]>(storedData?.users || initialUsers);
  const [currentUser, setCurrentUser] = useState<User>(storedData?.currentUser || initialUsers[0]);
  const [categories, setCategories] = useState<Category[]>(storedData?.categories || initialCategories);
  const [products, setProducts] = useState<Product[]>(storedData?.products || initialProducts);
  const [customers, setCustomers] = useState<Customer[]>(storedData?.customers || initialCustomers);
  const [suppliers, setSuppliers] = useState<Supplier[]>(storedData?.suppliers || initialSuppliers);
  const [purchases, setPurchases] = useState<Purchase[]>(storedData?.purchases || []);
  const [invoices, setInvoices] = useState<Invoice[]>(storedData?.invoices || initialInvoices);
  const [returns, setReturns] = useState<SalesReturn[]>(storedData?.returns || []);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(storedData?.stockMovements || initialStockMovements);
  const [shopSettings, setShopSettings] = useState<ShopSettings>(storedData?.shopSettings || initialShopSettings);
  const [dailyClosings, setDailyClosings] = useState<DailyClosing[]>(storedData?.dailyClosings || [initialDailyClosing]);

  const [toast, setToast] = useState<Toast | null>(null);

  // POS specific state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null);
  const [walkInCustomer, setWalkInCustomer] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    city: '',
    state: '',
    gstin: '',
  });
  const [overallDiscountPercent, setOverallDiscountPercent] = useState<number>(0);
  const [isInterState, setIsInterState] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [splitDetails, setSplitDetails] = useState<SplitPaymentDetails>({
    cash: 0,
    upi: 0,
    card: 0,
    bankTransfer: 0,
    credit: 0,
  });
  const [lastCompletedInvoice, setLastCompletedInvoice] = useState<Invoice | null>(null);
  const [quickAddProductModalOpen, setQuickAddProductModalOpen] = useState(false);
  const [quickAddCustomerModalOpen, setQuickAddCustomerModalOpen] = useState(false);

  // Compute live next invoice number
  const nextInvoiceSequence = invoices.length + shopSettings.startingInvoiceNumber;
  const currentInvoiceNumber = generateInvoiceNumber(shopSettings.invoicePrefix, nextInvoiceSequence);

  // Save to localStorage when state changes
  useEffect(() => {
    try {
      const dataToSave = {
        users,
        currentUser,
        categories,
        products,
        customers,
        suppliers,
        purchases,
        invoices,
        returns,
        stockMovements,
        shopSettings,
        dailyClosings,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }, [
    users,
    currentUser,
    categories,
    products,
    customers,
    suppliers,
    purchases,
    invoices,
    returns,
    stockMovements,
    shopSettings,
    dailyClosings,
  ]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    const id = Date.now().toString();
    setToast({ id, type, text });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  };

  // Keyboard shortcut listener for POS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not trigger if inside input or textarea unless specific function keys
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      if (e.key === 'F2') {
        e.preventDefault();
        setActiveScreen('pos');
        const searchInput = document.getElementById('pos-product-search') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      } else if (e.key === 'F4') {
        e.preventDefault();
        setActiveScreen('pos');
        const custInput = document.getElementById('pos-customer-phone') as HTMLInputElement;
        if (custInput) {
          custInput.focus();
        }
      } else if (e.key === 'F8') {
        e.preventDefault();
        setActiveScreen('pos');
        const paySelector = document.getElementById('pos-payment-methods');
        if (paySelector) {
          paySelector.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (e.key === 'F9') {
        e.preventDefault();
        if (cart.length > 0) {
          completeBill();
        }
      } else if (e.key === 'Escape' && !isInput) {
        setQuickAddProductModalOpen(false);
        setQuickAddCustomerModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, currentCustomer, walkInCustomer, paymentMethod, isInterState, overallDiscountPercent]);

  // Cart actions
  const addToCart = (product: Product, customQty: number = 1, customRate?: number, customSize?: string) => {
    if (product.stock <= 0) {
      showToast(`Warning: "${product.name}" is currently out of stock. Added with 0 inventory available.`, 'warning');
    }

    const rate = customRate !== undefined ? customRate : product.sellingPrice;
    const discountPercent = product.discountType === 'percentage' ? product.discount : 0;
    const size = customSize || product.size || 'Standard';

    // Check if same product & size already in cart
    const existingIndex = cart.findIndex((item) => item.productId === product.id && item.size === size);

    if (existingIndex > -1) {
      const existing = cart[existingIndex];
      const newQty = existing.qty + customQty;
      const computed = calculateItemTotals(existing.rate, newQty, existing.discountPercent, existing.gstRate, isInterState);

      const updated = [...cart];
      updated[existingIndex] = {
        ...existing,
        qty: newQty,
        ...computed,
      };
      setCart(updated);
      showToast(`Updated quantity of "${product.name}" (${size}) to ${newQty}.`, 'info');
    } else {
      const computed = calculateItemTotals(rate, customQty, discountPercent, product.gstRate, isInterState);
      const newItem: CartItem = {
        id: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        productId: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        size,
        color: product.color,
        hsn: product.hsn,
        qty: customQty,
        rate,
        discountPercent,
        discountAmount: computed.discountAmount,
        taxableAmount: computed.taxableAmount,
        gstRate: product.gstRate,
        cgstAmount: computed.cgstAmount,
        sgstAmount: computed.sgstAmount,
        igstAmount: computed.igstAmount,
        totalAmount: computed.totalAmount,
        availableStock: product.stock,
      };
      setCart([...cart, newItem]);
      showToast(`Added "${product.name}" (${size}) to bill.`, 'success');
    }
  };

  const addCustomCartItem = (customItem: {
    name: string;
    category: string;
    size: string;
    color?: string;
    hsn?: string;
    rate: number;
    qty: number;
    discountPercent?: number;
    gstRate?: number;
  }) => {
    const rate = customItem.rate || 0;
    const qty = customItem.qty || 1;
    const disc = customItem.discountPercent || 0;
    const gst = customItem.gstRate !== undefined ? customItem.gstRate : shopSettings.defaultGstRate;
    const computed = calculateItemTotals(rate, qty, disc, gst, isInterState);

    const newItem: CartItem = {
      id: `cart-custom-${Date.now()}`,
      productId: `custom-${Date.now()}`,
      name: customItem.name.trim() || 'Custom Textile Item',
      sku: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      category: customItem.category || 'Other',
      size: customItem.size || 'Free Size',
      color: customItem.color || 'Standard',
      hsn: customItem.hsn || '6205',
      qty,
      rate,
      discountPercent: disc,
      discountAmount: computed.discountAmount,
      taxableAmount: computed.taxableAmount,
      gstRate: gst,
      cgstAmount: computed.cgstAmount,
      sgstAmount: computed.sgstAmount,
      igstAmount: computed.igstAmount,
      totalAmount: computed.totalAmount,
      availableStock: 999,
    };

    setCart([...cart, newItem]);
    showToast(`Added custom product "${newItem.name}" to bill.`, 'success');
  };

  const updateCartItemQty = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const computed = calculateItemTotals(item.rate, newQty, item.discountPercent, item.gstRate, isInterState);
          return {
            ...item,
            qty: newQty,
            ...computed,
          };
        }
        return item;
      })
    );
  };

  const updateCartItemRate = (cartItemId: string, newRate: number) => {
    const rate = Math.max(0, newRate);
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const computed = calculateItemTotals(rate, item.qty, item.discountPercent, item.gstRate, isInterState);
          return {
            ...item,
            rate,
            ...computed,
          };
        }
        return item;
      })
    );
  };

  const updateCartItemDiscount = (cartItemId: string, discountPercent: number) => {
    const disc = Math.min(100, Math.max(0, discountPercent));
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const computed = calculateItemTotals(item.rate, item.qty, disc, item.gstRate, isInterState);
          return {
            ...item,
            discountPercent: disc,
            ...computed,
          };
        }
        return item;
      })
    );
  };

  const updateCartItemGst = (cartItemId: string, gstRate: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const computed = calculateItemTotals(item.rate, item.qty, item.discountPercent, gstRate, isInterState);
          return {
            ...item,
            gstRate,
            ...computed,
          };
        }
        return item;
      })
    );
  };

  const updateCartItemSize = (cartItemId: string, size: string) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          return { ...item, size };
        }
        return item;
      })
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
    showToast('Item removed from bill.', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setCurrentCustomer(null);
    setWalkInCustomer({
      name: '',
      phone: '',
      whatsapp: '',
      email: '',
      address: '',
      city: '',
      state: '',
      gstin: '',
    });
    setOverallDiscountPercent(0);
    setIsInterState(false);
    setPaymentMethod('cash');
    setSplitDetails({ cash: 0, upi: 0, card: 0, bankTransfer: 0, credit: 0 });
  };

  const updateWalkInCustomer = (field: string, value: string) => {
    setWalkInCustomer((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'phone' && !prev.whatsapp ? { whatsapp: value } : {}),
    }));
  };

  // Complete Bill Action
  const completeBill = async (notes?: string): Promise<Invoice | null> => {
    if (cart.length === 0) {
      showToast('Bill cannot be completed with an empty cart. Please add items.', 'error');
      return null;
    }

    const billTotals = calculateBillTotals(cart, overallDiscountPercent, isInterState);
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    const custName = currentCustomer?.name || walkInCustomer.name.trim() || 'Walk-in Retail Customer';
    const custPhone = currentCustomer?.phone || walkInCustomer.phone.trim() || '';
    const custWhatsapp = currentCustomer?.whatsapp || walkInCustomer.whatsapp.trim() || custPhone;
    const custEmail = currentCustomer?.email || walkInCustomer.email.trim();
    const custAddress = currentCustomer?.address || walkInCustomer.address.trim();
    const custCity = currentCustomer?.city || walkInCustomer.city.trim() || shopSettings.city;
    const custState = currentCustomer?.state || walkInCustomer.state.trim() || shopSettings.state;
    const custGstin = currentCustomer?.gstin || walkInCustomer.gstin.trim();

    // Verify split payment sums if split
    let amountPaid = billTotals.grandTotal;
    if (paymentMethod === 'split') {
      const splitTotal =
        (splitDetails.cash || 0) +
        (splitDetails.upi || 0) +
        (splitDetails.card || 0) +
        (splitDetails.bankTransfer || 0) +
        (splitDetails.credit || 0);
      if (Math.abs(splitTotal - billTotals.grandTotal) > 1) {
        showToast(`Split payment sum (₹${splitTotal}) does not match Grand Total (₹${billTotals.grandTotal}).`, 'error');
        return null;
      }
      amountPaid = splitTotal;
    }

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: currentInvoiceNumber,
      date: dateStr,
      time: timeStr,
      customerId: currentCustomer?.id,
      customerName: custName,
      customerPhone: custPhone,
      customerWhatsapp: custWhatsapp,
      customerEmail: custEmail,
      customerAddress: custAddress,
      customerCity: custCity,
      customerState: custState,
      customerGstin: custGstin,
      items: [...cart],
      subtotal: billTotals.subtotal,
      itemDiscountTotal: billTotals.itemDiscountTotal,
      overallDiscountPercent,
      overallDiscountAmount: billTotals.overallDiscountAmount,
      taxableAmount: billTotals.taxableAmount,
      cgstTotal: billTotals.cgstTotal,
      sgstTotal: billTotals.sgstTotal,
      igstTotal: billTotals.igstTotal,
      totalGst: billTotals.totalGst,
      isInterState,
      roundOff: billTotals.roundOff,
      grandTotal: billTotals.grandTotal,
      paymentMethod,
      splitDetails: paymentMethod === 'split' ? { ...splitDetails } : undefined,
      amountPaid,
      balanceDue: paymentMethod === 'credit' ? billTotals.grandTotal : 0,
      status: 'completed',
      cashierId: currentUser.id,
      cashierName: currentUser.name,
      notes: notes || '',
      createdAt: now.toISOString(),
    };

    // 1. Reduce product stock & record stock movements
    const movementsToAdd: StockMovement[] = [];
    const updatedProducts = products.map((prod) => {
      const matchingItems = cart.filter((item) => item.productId === prod.id);
      if (matchingItems.length > 0) {
        const totalQtyDeducted = matchingItems.reduce((sum, item) => sum + item.qty, 0);
        movementsToAdd.push({
          id: `mov-${Date.now()}-${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: -totalQtyDeducted,
          type: 'sale',
          reference: `Invoice ${newInvoice.invoiceNumber}`,
          user: currentUser.name,
          date: `${dateStr} ${timeStr}`,
          notes: `Sold to ${custName}`,
        });
        return {
          ...prod,
          stock: Math.max(0, prod.stock - totalQtyDeducted),
          updatedAt: now.toISOString(),
        };
      }
      return prod;
    });

    // 2. Update customer statistics if known customer or auto-create if phone provided
    let updatedCustomers = [...customers];
    if (currentCustomer) {
      updatedCustomers = customers.map((c) =>
        c.id === currentCustomer.id
          ? {
              ...c,
              totalPurchases: c.totalPurchases + newInvoice.grandTotal,
              totalBills: c.totalBills + 1,
              lastPurchaseDate: dateStr,
            }
          : c
      );
    } else if (custPhone && custPhone.length >= 10 && custName !== 'Walk-in Retail Customer') {
      const newCust: Customer = {
        id: `cust-${Date.now()}`,
        name: custName,
        phone: custPhone,
        whatsapp: custWhatsapp,
        email: custEmail,
        address: custAddress,
        city: custCity,
        state: custState,
        gstin: custGstin,
        totalPurchases: newInvoice.grandTotal,
        totalBills: 1,
        lastPurchaseDate: dateStr,
        createdAt: now.toISOString(),
      };
      updatedCustomers.push(newCust);
    }

    // 3. Update current daily closing metrics
    const updatedDailyClosing = dailyClosings.map((closing) => {
      if (closing.date === dateStr && !closing.isClosed) {
        let cashInc = 0;
        let upiInc = 0;
        let cardInc = 0;
        let bankInc = 0;
        let creditInc = 0;

        if (paymentMethod === 'cash') cashInc = newInvoice.grandTotal;
        else if (paymentMethod === 'upi') upiInc = newInvoice.grandTotal;
        else if (paymentMethod === 'card') cardInc = newInvoice.grandTotal;
        else if (paymentMethod === 'bank_transfer') bankInc = newInvoice.grandTotal;
        else if (paymentMethod === 'credit') creditInc = newInvoice.grandTotal;
        else if (paymentMethod === 'split' && newInvoice.splitDetails) {
          cashInc = newInvoice.splitDetails.cash || 0;
          upiInc = newInvoice.splitDetails.upi || 0;
          cardInc = newInvoice.splitDetails.card || 0;
          bankInc = newInvoice.splitDetails.bankTransfer || 0;
          creditInc = newInvoice.splitDetails.credit || 0;
        }

        return {
          ...closing,
          cashSales: closing.cashSales + cashInc,
          upiSales: closing.upiSales + upiInc,
          cardSales: closing.cardSales + cardInc,
          bankTransferSales: closing.bankTransferSales + bankInc,
          creditSales: closing.creditSales + creditInc,
          discountsTotal: closing.discountsTotal + newInvoice.itemDiscountTotal + newInvoice.overallDiscountAmount,
          gstTotal: closing.gstTotal + newInvoice.totalGst,
          grossSales: closing.grossSales + newInvoice.subtotal,
          netSales: closing.netSales + newInvoice.grandTotal,
          expectedCash: closing.expectedCash + cashInc,
        };
      }
      return closing;
    });

    // Save states
    setProducts(updatedProducts);
    setStockMovements((prev) => [...movementsToAdd, ...prev]);
    setCustomers(updatedCustomers);
    setInvoices([newInvoice, ...invoices]);
    setDailyClosings(updatedDailyClosing);

    setLastCompletedInvoice(newInvoice);
    clearCart();

    showToast(`Invoice #${newInvoice.invoiceNumber} completed successfully for ₹${newInvoice.grandTotal.toLocaleString('en-IN')}!`, 'success');
    return newInvoice;
  };

  // Product actions
  const addProduct = (prodData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...prodData,
      id: `prod-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };

    setProducts((prev) => [newProduct, ...prev]);

    // If opening stock > 0, log stock movement
    if (newProduct.stock > 0) {
      setStockMovements((prev) => [
        {
          id: `mov-open-${newProduct.id}`,
          productId: newProduct.id,
          productName: newProduct.name,
          sku: newProduct.sku,
          quantity: newProduct.stock,
          type: 'adjustment',
          reference: 'Opening Stock Entry',
          user: currentUser.name,
          date: `${new Date().toISOString().split('T')[0]} 10:00 AM`,
          notes: 'Product catalog initialization',
        },
        ...prev,
      ]);
    }

    // Update category item count
    setCategories((prev) =>
      prev.map((c) => (c.name.toLowerCase() === newProduct.category.toLowerCase() ? { ...c, itemCount: (c.itemCount || 0) + 1 } : c))
    );

    showToast(`Product "${newProduct.name}" created successfully.`, 'success');
    return newProduct;
  };

  const updateProduct = (product: Product) => {
    const now = new Date().toISOString();
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...product, updatedAt: now } : p)));
    showToast(`Product "${product.name}" updated.`, 'success');
  };

  const deleteProduct = (productId: string): boolean => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return false;
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast(`Product "${prod.name}" deleted.`, 'info');
    return true;
  };

  const addCategory = (name: string): Category => {
    const trimmed = name.trim();
    const existing = categories.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
    if (existing) return existing;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      itemCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    showToast(`New category "${trimmed}" added.`, 'success');
    return newCat;
  };

  const adjustStock = (
    productId: string,
    deltaQty: number,
    type: 'purchase' | 'adjustment',
    reference: string,
    notes?: string
  ) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    const updatedStock = Math.max(0, prod.stock + deltaQty);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: updatedStock, updatedAt: new Date().toISOString() } : p))
    );

    const now = new Date();
    setStockMovements((prev) => [
      {
        id: `mov-adj-${Date.now()}`,
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        quantity: deltaQty,
        type,
        reference,
        user: currentUser.name,
        date: `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}`,
        notes,
      },
      ...prev,
    ]);

    showToast(`Stock for "${prod.name}" adjusted to ${updatedStock} units.`, 'success');
  };

  // Customer actions
  const addCustomer = (custData: Omit<Customer, 'id' | 'totalPurchases' | 'totalBills' | 'createdAt'>): Customer => {
    const newCust: Customer = {
      ...custData,
      id: `cust-${Date.now()}`,
      totalPurchases: 0,
      totalBills: 0,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCust, ...prev]);
    showToast(`Customer "${newCust.name}" added successfully.`, 'success');
    return newCust;
  };

  const updateCustomer = (cust: Customer) => {
    setCustomers((prev) => prev.map((c) => (c.id === cust.id ? cust : c)));
    showToast(`Customer "${cust.name}" details updated.`, 'success');
  };

  // Supplier & Purchase
  const addSupplier = (supData: Omit<Supplier, 'id' | 'totalPurchases' | 'createdAt'>): Supplier => {
    const newSup: Supplier = {
      ...supData,
      id: `sup-${Date.now()}`,
      totalPurchases: 0,
      createdAt: new Date().toISOString(),
    };
    setSuppliers((prev) => [newSup, ...prev]);
    showToast(`Supplier "${newSup.name}" added.`, 'success');
    return newSup;
  };

  const addPurchase = (purchaseData: Omit<Purchase, 'id' | 'purchaseNumber' | 'createdAt'>) => {
    const now = new Date();
    const pNumber = `PO-${now.getFullYear()}-${String(purchases.length + 1).padStart(4, '0')}`;
    const newPurchase: Purchase = {
      ...purchaseData,
      id: `pur-${Date.now()}`,
      purchaseNumber: pNumber,
      createdAt: now.toISOString(),
    };

    // Update stock for each product in purchase
    const movements: StockMovement[] = [];
    const updatedProducts = products.map((prod) => {
      const match = purchaseData.items.find((item) => item.productId === prod.id);
      if (match) {
        movements.push({
          id: `mov-pur-${Date.now()}-${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: match.quantity,
          type: 'purchase',
          reference: `PO ${pNumber} (Inv ${purchaseData.invoiceNumber})`,
          user: currentUser.name,
          date: `${purchaseData.date} 11:00 AM`,
          notes: `Supplier: ${purchaseData.supplierName}`,
        });
        return {
          ...prod,
          stock: prod.stock + match.quantity,
          purchasePrice: match.purchasePrice,
          updatedAt: now.toISOString(),
        };
      }
      return prod;
    });

    // Update supplier total
    setSuppliers((prev) =>
      prev.map((s) => (s.id === purchaseData.supplierId ? { ...s, totalPurchases: s.totalPurchases + purchaseData.grandTotal } : s))
    );

    setProducts(updatedProducts);
    setStockMovements((prev) => [...movements, ...prev]);
    setPurchases([newPurchase, ...purchases]);
    showToast(`Purchase order #${pNumber} recorded. Stock increased.`, 'success');
  };

  // Return Processing
  const processReturn = (returnData: Omit<SalesReturn, 'id' | 'returnNumber' | 'createdAt'>): SalesReturn => {
    const now = new Date();
    const retNumber = `RET-${String(returns.length + 101).padStart(6, '0')}`;
    const newReturn: SalesReturn = {
      ...returnData,
      id: `ret-${Date.now()}`,
      returnNumber: retNumber,
      createdAt: now.toISOString(),
    };

    // 1. Restore stock
    const movements: StockMovement[] = [];
    const updatedProducts = products.map((prod) => {
      const itemRet = returnData.items.find((i) => i.productId === prod.id);
      if (itemRet && itemRet.returnQty > 0) {
        movements.push({
          id: `mov-ret-${Date.now()}-${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: itemRet.returnQty,
          type: 'return',
          reference: `Return ${retNumber} (Orig ${returnData.originalInvoiceNumber})`,
          user: currentUser.name,
          date: `${returnData.date} ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}`,
          notes: returnData.reason,
        });
        return {
          ...prod,
          stock: prod.stock + itemRet.returnQty,
          updatedAt: now.toISOString(),
        };
      }
      return prod;
    });

    // 2. Update invoice status
    const updatedInvoices = invoices.map((inv) => {
      if (inv.id === returnData.originalInvoiceId) {
        const totalOrigQty = inv.items.reduce((s, i) => s + i.qty, 0);
        const totalRetQty = returnData.items.reduce((s, i) => s + i.returnQty, 0);
        const isFullReturn = totalRetQty >= totalOrigQty;
        return {
          ...inv,
          status: (isFullReturn ? 'returned_full' : 'returned_partial') as any,
        };
      }
      return inv;
    });

    // 3. Update daily closing returns sum
    const dateStr = now.toISOString().split('T')[0];
    const updatedClosings = dailyClosings.map((c) => {
      if (c.date === dateStr && !c.isClosed) {
        return {
          ...c,
          returnsTotal: c.returnsTotal + returnData.refundAmount,
          netSales: Math.max(0, c.netSales - returnData.refundAmount),
          expectedCash: returnData.refundMethod === 'cash' ? Math.max(0, c.expectedCash - returnData.refundAmount) : c.expectedCash,
        };
      }
      return c;
    });

    setProducts(updatedProducts);
    setStockMovements((prev) => [...movements, ...prev]);
    setInvoices(updatedInvoices);
    setReturns([newReturn, ...returns]);
    setDailyClosings(updatedClosings);

    showToast(`Return #${retNumber} processed for ₹${returnData.refundAmount.toLocaleString('en-IN')}. Stock restored.`, 'success');
    return newReturn;
  };

  const cancelInvoice = (invoiceId: string, reason: string): boolean => {
    if (currentUser.role !== 'ADMIN') {
      showToast('Permission denied: Only Admin can cancel invoices.', 'error');
      return false;
    }

    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === 'cancelled') {
      showToast('Invoice not found or already cancelled.', 'error');
      return false;
    }

    // Restore stock
    const now = new Date();
    const movements: StockMovement[] = [];
    const updatedProducts = products.map((prod) => {
      const match = inv.items.find((item) => item.productId === prod.id);
      if (match) {
        movements.push({
          id: `mov-cancel-${Date.now()}-${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: match.qty,
          type: 'adjustment',
          reference: `Cancelled Invoice ${inv.invoiceNumber}`,
          user: currentUser.name,
          date: `${now.toISOString().split('T')[0]} 12:00 PM`,
          notes: `Reason: ${reason}`,
        });
        return {
          ...prod,
          stock: prod.stock + match.qty,
          updatedAt: now.toISOString(),
        };
      }
      return prod;
    });

    setProducts(updatedProducts);
    setStockMovements((prev) => [...movements, ...prev]);
    setInvoices((prev) => prev.map((i) => (i.id === invoiceId ? { ...i, status: 'cancelled', notes: `Cancelled: ${reason}` } : i)));
    showToast(`Invoice #${inv.invoiceNumber} has been cancelled. Stock restored.`, 'warning');
    return true;
  };

  const updateShopSettings = (newSettings: Partial<ShopSettings>) => {
    setShopSettings((prev) => ({ ...prev, ...newSettings }));
    showToast('Shop & Billing settings updated successfully.', 'success');
  };

  const closeDay = (actualCashCount: number, notes?: string): DailyClosing => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    let existing = dailyClosings.find((c) => c.date === dateStr);
    if (!existing) {
      existing = {
        ...initialDailyClosing,
        id: `close-${dateStr}`,
        date: dateStr,
      };
    }

    const discrepancy = actualCashCount - existing.expectedCash;
    const closedRecord: DailyClosing = {
      ...existing,
      actualCashClosing: actualCashCount,
      discrepancy,
      closedBy: currentUser.name,
      closedAt: timeStr,
      isClosed: true,
      notes: notes || existing.notes,
    };

    setDailyClosings((prev) => [closedRecord, ...prev.filter((c) => c.date !== dateStr)]);
    showToast(`Day closing completed for ${dateStr}. Expected: ₹${existing.expectedCash}, Counted: ₹${actualCashCount}.`, 'success');
    return closedRecord;
  };

  const resetToInitialData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setCategories(initialCategories);
    setProducts(initialProducts);
    setCustomers(initialCustomers);
    setSuppliers(initialSuppliers);
    setPurchases([]);
    setInvoices(initialInvoices);
    setReturns([]);
    setStockMovements(initialStockMovements);
    setShopSettings(initialShopSettings);
    setDailyClosings([initialDailyClosing]);
    setCurrentUser(initialUsers[0]);
    clearCart();
    showToast('Reset to demo textile store sample data.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        activeScreen,
        setActiveScreen,
        currentUser,
        setCurrentUser,
        users,
        categories,
        products,
        customers,
        suppliers,
        purchases,
        invoices,
        returns,
        stockMovements,
        shopSettings,
        dailyClosings,
        toast,
        showToast,
        cart,
        currentCustomer,
        walkInCustomer,
        overallDiscountPercent,
        isInterState,
        paymentMethod,
        splitDetails,
        currentInvoiceNumber,
        lastCompletedInvoice,
        setLastCompletedInvoice,
        quickAddProductModalOpen,
        setQuickAddProductModalOpen,
        quickAddCustomerModalOpen,
        setQuickAddCustomerModalOpen,
        addToCart,
        addCustomCartItem,
        updateCartItemQty,
        updateCartItemRate,
        updateCartItemDiscount,
        updateCartItemGst,
        updateCartItemSize,
        removeFromCart,
        clearCart,
        setCurrentCustomer,
        updateWalkInCustomer,
        setOverallDiscountPercent,
        setIsInterState,
        setPaymentMethod,
        setSplitDetails,
        completeBill,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        adjustStock,
        addCustomer,
        updateCustomer,
        addSupplier,
        addPurchase,
        processReturn,
        cancelInvoice,
        updateShopSettings,
        closeDay,
        resetToInitialData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
