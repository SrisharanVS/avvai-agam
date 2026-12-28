/**
 * Normalizes a phone number into digits-only international format for wa.me links.
 * Defaults 10-digit numbers (and 0-prefixed 11-digit numbers) to India (+91).
 */
export function normalizeWhatsAppPhone(
  phone: string | null | undefined
): string | null {
  if (!phone) return null;

  let digits = phone.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    digits = `91${digits.slice(1)}`;
  } else if (digits.length === 10) {
    digits = `91${digits}`;
  }

  if (digits.length < 10 || digits.length > 15) {
    return null;
  }

  return digits;
}

export interface WhatsAppInvoiceParams {
  phone: string | null | undefined;
  customerName: string;
  invoiceNumber: string;
  totalAmount: number;
  shareUrl: string | undefined;
  brandName?: string;
}

export function buildInvoiceWhatsAppUrl({
  phone,
  customerName,
  invoiceNumber,
  totalAmount,
  shareUrl,
  brandName = process.env.NEXT_PUBLIC_BRAND_NAME || "Avvai Natural Foods",
}: WhatsAppInvoiceParams): string | null {
  const normalizedPhone = normalizeWhatsAppPhone(phone);
  if (!normalizedPhone || !shareUrl) return null;

  const lines = [
    `Hi ${customerName.trim() || "Customer"},`,
    "",
    `Thank you for your order with ${brandName}!`,
    "Here are your invoice details:",
    "",
    `Invoice No: ${invoiceNumber}`,
    `Total Amount: ₹${totalAmount.toFixed(2)}`,
    "",
    "View / Download Invoice PDF:",
    shareUrl,
  ];

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${normalizedPhone}?text=${text}`;
}
