import { Invoice, ShopSettings } from '../types';
import { formatCurrency, sanitizePhoneNumber } from './formatters';

export interface WhatsAppSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
  method: 'cloud_api' | 'web_link';
}

/**
 * Builds the official text message for textile invoices
 */
export function buildInvoiceWhatsAppMessage(invoice: Invoice, settings: ShopSettings): string {
  const shopName = settings.shopName.toUpperCase();
  const customerName = invoice.customerName || 'Valued Customer';
  const totalAmount = formatCurrency(invoice.grandTotal);
  
  return `🛍️ *${shopName}*
--------------------------------
Dear *${customerName}*,

Thank you for shopping with us!
Your Tax Invoice *#${invoice.invoiceNumber}* has been generated.

📅 *Date:* ${invoice.date} | ${invoice.time}
💰 *Total Amount:* ${totalAmount}
💳 *Payment Mode:* ${invoice.paymentMethod.toUpperCase()}
📦 *Items Count:* ${invoice.items.reduce((acc, i) => acc + i.qty, 0)} items

📍 *Shop Address:* ${settings.address}, ${settings.city}, ${settings.state}
📞 *Helpdesk:* ${settings.phone}
${settings.gstin ? `🏛️ *GSTIN:* ${settings.gstin}` : ''}

Thank you for your valuable business! Visit us again soon. ✨`;
}

/**
 * Generates direct click-to-chat WhatsApp link
 */
export function generateWhatsAppWebUrl(phone: string, text: string): string {
  const cleanPhone = sanitizePhoneNumber(phone);
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

/**
 * Sends bill via WhatsApp Business Cloud API if configured, otherwise falls back to Web link
 */
export async function sendWhatsAppInvoice(
  invoice: Invoice,
  settings: ShopSettings
): Promise<WhatsAppSendResult> {
  const phone = invoice.customerWhatsapp || invoice.customerPhone;
  if (!phone || phone.trim().length < 10) {
    return {
      success: false,
      error: 'Invalid customer phone or WhatsApp number.',
      method: 'web_link',
    };
  }

  const messageText = buildInvoiceWhatsAppMessage(invoice, settings);
  const cleanPhone = sanitizePhoneNumber(phone);

  // If WhatsApp Business API credentials are provided
  if (
    settings.whatsappEnabled &&
    settings.whatsappPhoneNumberId &&
    settings.whatsappAccessToken &&
    settings.whatsappPhoneNumberId.trim() !== '' &&
    settings.whatsappAccessToken.trim() !== ''
  ) {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v19.0/${settings.whatsappPhoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${settings.whatsappAccessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: cleanPhone,
            type: 'text',
            text: {
              preview_url: false,
              body: messageText,
            },
          }),
        }
      );

      const data = await response.json();
      if (response.ok && data.messages?.[0]?.id) {
        return {
          success: true,
          messageId: data.messages[0].id,
          method: 'cloud_api',
        };
      } else {
        const errMsg = data.error?.message || 'WhatsApp Cloud API rejected the request';
        return {
          success: false,
          error: errMsg,
          method: 'cloud_api',
        };
      }
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Network error connecting to WhatsApp Cloud API',
        method: 'cloud_api',
      };
    }
  }

  // Not configured with API credentials
  return {
    success: false,
    error: 'WhatsApp Business API is not configured. Use WhatsApp Web link to send directly.',
    method: 'web_link',
  };
}
