/**
 * Currency formatter with Indian Rupee symbol (₹)
 */
export function formatCurrency(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format currency without decimal if whole number
 */
export function formatCompactCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format Date to readable Indian format (e.g. 30 Aug 2026)
 */
export function formatDate(dateString: string | undefined): string {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

/**
 * Format Time
 */
export function formatTime(timeString?: string): string {
  if (!timeString) {
    const now = new Date();
    return now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
  return timeString;
}

/**
 * Generate standardized invoice number
 */
export function generateInvoiceNumber(prefix: string, sequenceNumber: number): string {
  const padded = String(sequenceNumber).padStart(6, '0');
  return `${prefix}${padded}`;
}

/**
 * Clean phone number for WhatsApp
 */
export function sanitizePhoneNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, '');
  // If 10 digit, add 91 country code for India
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  return cleaned;
}
