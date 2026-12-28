import crypto from "crypto";
import type { NextRequest } from "next/server";

const TOKEN_LENGTH = 32;

function getShareSecret(): string {
  const baseSecret =
    process.env.INVOICE_SHARE_SECRET ||
    process.env.JWT_SECRET ||
    "fallback-secret-change-me";
  return `avvai-invoice-share:${baseSecret}`;
}

export function signInvoiceShareToken(invoiceId: string): string {
  return crypto
    .createHmac("sha256", getShareSecret())
    .update(`invoice:${invoiceId}`)
    .digest("base64url")
    .slice(0, TOKEN_LENGTH);
}

export function verifyInvoiceShareToken(
  invoiceId: string,
  token: string | null | undefined
): boolean {
  if (!invoiceId || !token || token.length !== TOKEN_LENGTH) {
    return false;
  }

  const expected = signInvoiceShareToken(invoiceId);
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

export function getRequestBaseUrl(request: NextRequest): string {
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    request.nextUrl.host;
  const protoHeader = request.headers.get("x-forwarded-proto");
  const proto = protoHeader
    ? protoHeader.split(",")[0].trim()
    : request.nextUrl.protocol.replace(":", "");

  if (host) {
    return `${proto}://${host}`.replace(/\/+$/, "");
  }

  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");

  return request.nextUrl.origin.replace(/\/+$/, "");
}

export function buildPublicInvoicePdfUrl(
  baseUrl: string,
  invoiceId: string
): string {
  const token = signInvoiceShareToken(invoiceId);
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return `${cleanBase}/api/invoices/public/${encodeURIComponent(invoiceId)}/download?token=${encodeURIComponent(token)}`;
}
