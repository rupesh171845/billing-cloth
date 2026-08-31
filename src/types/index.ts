export type UserRole = 'ADMIN' | 'CASHIER';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  phone: string;
  active: boolean;
  avatarColor?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  itemCount?: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: string;
  subcategory?: string;
  brand?: string;
  size: string;
  color?: string;
  hsn: string;
  purchasePrice: number;
  sellingPrice: number;
  discount: number; // percentage or fixed
  discountType: 'percentage' | 'fixed';
  gstRate: number; // 0, 5, 12, 18, 28
  stock: number;
  reorderLevel: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  gstin?: string;
  notes?: string;
  totalPurchases: number;
  totalBills: number;
  lastPurchaseDate?: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  gstin?: string;
  notes?: string;
  totalPurchases: number;
  createdAt: string;
}

export interface PurchaseItem {
  productId: string;
  name: string;
  sku: string;
  size: string;
  quantity: number;
  purchasePrice: number;
  gstRate: number;
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
}

export interface Purchase {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplierName: string;
  supplierGstin?: string;
  invoiceNumber: string; // Supplier's bill number
  date: string;
  items: PurchaseItem[];
  subtotal: number;
  totalGst: number;
  grandTotal: number;
  status: 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface CartItem {
  id: string; // unique cart line id
  productId: string;
  name: string;
  sku: string;
  category: string;
  size: string;
  color?: string;
  hsn: string;
  qty: number;
  rate: number;
  discountPercent: number;
  discountAmount: number;
  taxableAmount: number;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  availableStock: number;
}

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'bank_transfer' | 'credit' | 'split';

export interface SplitPaymentDetails {
  cash: number;
  upi: number;
  card: number;
  bankTransfer: number;
  credit: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerWhatsapp?: string;
  customerEmail?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerGstin?: string;
  items: CartItem[];
  subtotal: number;
  itemDiscountTotal: number;
  overallDiscountPercent: number;
  overallDiscountAmount: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalGst: number;
  isInterState: boolean;
  roundOff: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  splitDetails?: SplitPaymentDetails;
  amountPaid: number;
  balanceDue: number;
  status: 'completed' | 'cancelled' | 'returned_partial' | 'returned_full' | 'draft';
  cashierId: string;
  cashierName: string;
  notes?: string;
  createdAt: string;
}

export interface ReturnItem {
  productId: string;
  name: string;
  sku: string;
  size: string;
  color?: string;
  originalQty: number;
  returnQty: number;
  rate: number;
  itemDiscountAmount: number;
  taxableAmount: number;
  gstRate: number;
  refundAmount: number;
}

export interface SalesReturn {
  id: string;
  returnNumber: string;
  originalInvoiceId: string;
  originalInvoiceNumber: string;
  date: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  items: ReturnItem[];
  refundAmount: number;
  refundMethod: 'cash' | 'upi' | 'credit_note';
  reason: string;
  processedBy: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number; // positive or negative
  type: 'purchase' | 'sale' | 'return' | 'adjustment';
  reference: string; // e.g. "Invoice INV-00001", "PO-2024-01", "Manual Adj"
  user: string;
  date: string;
  notes?: string;
}

export interface DailyClosing {
  id: string;
  date: string;
  openingCash: number;
  cashSales: number;
  upiSales: number;
  cardSales: number;
  bankTransferSales: number;
  creditSales: number;
  returnsTotal: number;
  discountsTotal: number;
  gstTotal: number;
  grossSales: number;
  netSales: number;
  expectedCash: number;
  actualCashClosing?: number;
  discrepancy?: number;
  closedBy: string;
  closedAt: string;
  isClosed: boolean;
  notes?: string;
}

export interface ShopSettings {
  shopName: string;
  tagline?: string;
  logoUrl?: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  pincode: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  gstin: string;
  // Billing
  invoicePrefix: string;
  startingInvoiceNumber: number;
  defaultGstRate: number;
  currency: string;
  termsAndConditions: string;
  footerNote: string;
  // Payment
  upiId: string;
  upiQrName: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankBranch: string;
  // WhatsApp Cloud API
  whatsappEnabled: boolean;
  whatsappAccountId: string;
  whatsappPhoneNumberId: string;
  whatsappAccessToken: string;
  whatsappTemplateName: string;
  // Printer
  defaultPrinterFormat: 'thermal80' | 'a4';
  autoPrintAfterBill: boolean;
}

export type ActiveScreen =
  | 'dashboard'
  | 'pos'
  | 'invoices'
  | 'products'
  | 'inventory'
  | 'customers'
  | 'suppliers'
  | 'returns'
  | 'reports'
  | 'daily_closing'
  | 'users'
  | 'settings';
