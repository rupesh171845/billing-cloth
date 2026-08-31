import { CartItem } from '../types';

export interface TaxBreakup {
  subtotal: number;
  itemDiscountTotal: number;
  overallDiscountAmount: number;
  totalDiscount: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalGst: number;
  roundOff: number;
  grandTotal: number;
}

/**
 * Calculates a single cart item's tax, discount, and final amount.
 */
export function calculateItemTotals(
  rate: number,
  qty: number,
  discountPercent: number,
  gstRate: number,
  isInterState: boolean = false
) {
  const lineSubtotal = rate * qty;
  const discountAmount = Math.round((lineSubtotal * (discountPercent / 100)) * 100) / 100;
  const taxableAmount = Math.max(0, lineSubtotal - discountAmount);
  
  const gstAmount = Math.round((taxableAmount * (gstRate / 100)) * 100) / 100;
  
  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  if (isInterState) {
    igst = gstAmount;
  } else {
    cgst = Math.round((gstAmount / 2) * 100) / 100;
    sgst = Math.round((gstAmount - cgst) * 100) / 100; // ensure rounding exactness
  }

  const totalAmount = taxableAmount + gstAmount;

  return {
    lineSubtotal,
    discountAmount,
    taxableAmount,
    cgstAmount: cgst,
    sgstAmount: sgst,
    igstAmount: igst,
    totalGstAmount: gstAmount,
    totalAmount,
  };
}

/**
 * Computes entire invoice bill totals including line items, overall discount, tax breakup, and round off.
 */
export function calculateBillTotals(
  items: CartItem[],
  overallDiscountPercent: number = 0,
  isInterState: boolean = false
): TaxBreakup {
  let subtotal = 0;
  let itemDiscountTotal = 0;
  let taxableSum = 0;
  let totalGst = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  items.forEach((item) => {
    subtotal += item.rate * item.qty;
    itemDiscountTotal += item.discountAmount;
    taxableSum += item.taxableAmount;
    
    if (isInterState) {
      igstTotal += item.igstAmount;
    } else {
      cgstTotal += item.cgstAmount;
      sgstTotal += item.sgstAmount;
    }
  });

  totalGst = isInterState ? igstTotal : cgstTotal + sgstTotal;

  // Overall additional discount (applied on remaining taxable or subtotal)
  const overallDiscountAmount = overallDiscountPercent > 0 
    ? Math.round((taxableSum * (overallDiscountPercent / 100)) * 100) / 100 
    : 0;

  const finalTaxable = Math.max(0, taxableSum - overallDiscountAmount);
  
  // Re-adjust tax if overall discount applied
  let adjustedGst = totalGst;
  let adjustedCgst = cgstTotal;
  let adjustedSgst = sgstTotal;
  let adjustedIgst = igstTotal;

  if (overallDiscountPercent > 0 && taxableSum > 0) {
    const factor = finalTaxable / taxableSum;
    adjustedGst = Math.round((totalGst * factor) * 100) / 100;
    if (isInterState) {
      adjustedIgst = adjustedGst;
      adjustedCgst = 0;
      adjustedSgst = 0;
    } else {
      adjustedCgst = Math.round((adjustedGst / 2) * 100) / 100;
      adjustedSgst = Math.round((adjustedGst - adjustedCgst) * 100) / 100;
      adjustedIgst = 0;
    }
  }

  const rawGrandTotal = finalTaxable + adjustedGst;
  const roundedGrandTotal = Math.round(rawGrandTotal);
  const roundOff = Math.round((roundedGrandTotal - rawGrandTotal) * 100) / 100;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    itemDiscountTotal: Math.round(itemDiscountTotal * 100) / 100,
    overallDiscountAmount,
    totalDiscount: Math.round((itemDiscountTotal + overallDiscountAmount) * 100) / 100,
    taxableAmount: Math.round(finalTaxable * 100) / 100,
    cgstTotal: Math.round(adjustedCgst * 100) / 100,
    sgstTotal: Math.round(adjustedSgst * 100) / 100,
    igstTotal: Math.round(adjustedIgst * 100) / 100,
    totalGst: Math.round(adjustedGst * 100) / 100,
    roundOff,
    grandTotal: roundedGrandTotal,
  };
}
