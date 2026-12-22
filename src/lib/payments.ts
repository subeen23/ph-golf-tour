// ---------------------------------------------------------------------------
// PH Golf Tour — multi-currency / multi-provider payment architecture
//
//   3 currencies · 10 payment methods
//
//   KRW ₩  ·  PortOne V2          → card_kr, kakaopay, naverpay, tosspay
//   PHP ₱  ·  PayMongo / Xendit   → gcash, maya, qrph
//   USD $  ·  Stripe / PayPal     → card_intl, paypal, apple_google_pay
//
// The static export (Capacitor APK / Vercel static) has no server behind it,
// so checkout runs in an explicitly-labelled SANDBOX mode: no real money
// moves and receipts are stored only in localStorage. The live-adapter
// structure below mirrors the K-Gifts PH payments module — once merchant KYB
// and live keys are approved, add /api/payments/* routes on Vercel and call
// `verifyWithProvider` from the server side (never trust a client amount).
//
// FX snapshot uses the app's planning rates (estimate.ts): $1 = ₩1,420 = ₱58.
// ---------------------------------------------------------------------------
import { FX } from "./estimate";
import type { Currency, PaymentMethodId, PaymentProviderId, PaymentTerm } from "./types";

export interface ProviderInfo {
  id: PaymentProviderId;
  name: string;
  region: "KR" | "PH" | "GLOBAL";
  currency: Currency;
  envKeys: string[];
}

export const PROVIDERS: Record<PaymentProviderId, ProviderInfo> = {
  portone: {
    id: "portone",
    name: "PortOne V2",
    region: "KR",
    currency: "KRW",
    envKeys: ["NEXT_PUBLIC_PORTONE_STORE_ID", "PORTONE_API_SECRET"],
  },
  paymongo: {
    id: "paymongo",
    name: "PayMongo",
    region: "PH",
    currency: "PHP",
    envKeys: ["NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY", "PAYMONGO_SECRET_KEY"],
  },
  xendit: {
    id: "xendit",
    name: "Xendit",
    region: "PH",
    currency: "PHP",
    envKeys: ["NEXT_PUBLIC_XENDIT_PUBLIC_KEY", "XENDIT_SECRET_KEY"],
  },
  stripe: {
    id: "stripe",
    name: "Stripe",
    region: "GLOBAL",
    currency: "USD",
    envKeys: ["NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", "STRIPE_SECRET_KEY"],
  },
  paypal: {
    id: "paypal",
    name: "PayPal",
    region: "GLOBAL",
    currency: "USD",
    envKeys: ["PAYPAL_CLIENT_ID", "PAYPAL_CLIENT_SECRET"],
  },
};

export interface PaymentMethodDef {
  id: PaymentMethodId;
  provider: PaymentProviderId;
  currency: Currency;
  region: "KR" | "PH" | "GLOBAL";
  /** i18n key for the method name (pay_method_<id>_name). */
  labelKey: string;
  /** i18n key for the provider · currency sub line (pay_method_<id>_sub). */
  subKey: string;
  badge: string;
  badgeBg: string;
  badgeFg: string;
  sandboxFlow: string;
}

export const PAYMENT_METHODS: PaymentMethodDef[] = [
  // ---- KRW ₩ · Korea (PortOne V2) ----
  {
    id: "card_kr",
    provider: "portone",
    currency: "KRW",
    region: "KR",
    labelKey: "pay_method_card_kr_name",
    subKey: "pay_method_card_kr_sub",
    badge: "CARD",
    badgeBg: "#D81B60",
    badgeFg: "#FFFFFF",
    sandboxFlow: "card",
  },
  {
    id: "kakaopay",
    provider: "portone",
    currency: "KRW",
    region: "KR",
    labelKey: "pay_method_kakaopay_name",
    subKey: "pay_method_kakaopay_sub",
    badge: "K",
    badgeBg: "#FEE500",
    badgeFg: "#3B1E1E",
    sandboxFlow: "kakaopay",
  },
  {
    id: "naverpay",
    provider: "portone",
    currency: "KRW",
    region: "KR",
    labelKey: "pay_method_naverpay_name",
    subKey: "pay_method_naverpay_sub",
    badge: "N",
    badgeBg: "#03C75A",
    badgeFg: "#FFFFFF",
    sandboxFlow: "naverpay",
  },
  {
    id: "tosspay",
    provider: "portone",
    currency: "KRW",
    region: "KR",
    labelKey: "pay_method_tosspay_name",
    subKey: "pay_method_tosspay_sub",
    badge: "T",
    badgeBg: "#3182F6",
    badgeFg: "#FFFFFF",
    sandboxFlow: "tosspay",
  },
  // ---- PHP ₱ · Philippines (PayMongo / Xendit) ----
  {
    id: "gcash",
    provider: "paymongo",
    currency: "PHP",
    region: "PH",
    labelKey: "pay_method_gcash_name",
    subKey: "pay_method_gcash_sub",
    badge: "G",
    badgeBg: "#007DFE",
    badgeFg: "#FFFFFF",
    sandboxFlow: "gcash",
  },
  {
    id: "maya",
    provider: "paymongo",
    currency: "PHP",
    region: "PH",
    labelKey: "pay_method_maya_name",
    subKey: "pay_method_maya_sub",
    badge: "M",
    badgeBg: "#00B14F",
    badgeFg: "#FFFFFF",
    sandboxFlow: "maya",
  },
  {
    id: "qrph",
    provider: "xendit",
    currency: "PHP",
    region: "PH",
    labelKey: "pay_method_qrph_name",
    subKey: "pay_method_qrph_sub",
    badge: "QR",
    badgeBg: "#1B3A8F",
    badgeFg: "#FFFFFF",
    sandboxFlow: "qrph",
  },
  // ---- USD $ · Global (Stripe / PayPal) ----
  {
    id: "card_intl",
    provider: "stripe",
    currency: "USD",
    region: "GLOBAL",
    labelKey: "pay_method_card_intl_name",
    subKey: "pay_method_card_intl_sub",
    badge: "VISA",
    badgeBg: "#1A1F71",
    badgeFg: "#FFFFFF",
    sandboxFlow: "card_intl",
  },
  {
    id: "paypal",
    provider: "paypal",
    currency: "USD",
    region: "GLOBAL",
    labelKey: "pay_method_paypal_name",
    subKey: "pay_method_paypal_sub",
    badge: "PP",
    badgeBg: "#003087",
    badgeFg: "#FFFFFF",
    sandboxFlow: "paypal",
  },
  {
    id: "apple_google_pay",
    provider: "stripe",
    currency: "USD",
    region: "GLOBAL",
    labelKey: "pay_method_apple_google_pay_name",
    subKey: "pay_method_apple_google_pay_sub",
    badge: "PAY",
    badgeBg: "#18181B",
    badgeFg: "#FFFFFF",
    sandboxFlow: "wallet",
  },
];

export const PAYMENT_METHOD_MAP: Record<PaymentMethodId, PaymentMethodDef> = PAYMENT_METHODS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<PaymentMethodId, PaymentMethodDef>
);

export const CURRENCY_ORDER: Currency[] = ["KRW", "PHP", "USD"];

export const CURRENCY_TAB_LABEL: Record<Currency, string> = {
  KRW: "₩ KRW",
  PHP: "₱ PHP",
  USD: "$ USD",
};

export const CURRENCY_GROUP_KEY: Record<Currency, string> = {
  KRW: "pay_group_KR",
  PHP: "pay_group_PH",
  USD: "pay_group_GLOBAL",
};

export function methodsForCurrency(currency: Currency): PaymentMethodDef[] {
  return PAYMENT_METHODS.filter((m) => m.currency === currency);
}

export function defaultMethodForCurrency(currency: Currency): PaymentMethodDef {
  return methodsForCurrency(currency)[0] ?? PAYMENT_METHODS[0];
}

export function isMethodAllowedForCurrency(method: PaymentMethodId, currency: Currency): boolean {
  return PAYMENT_METHOD_MAP[method]?.currency === currency;
}

// ---------------------------------------------------------------------------
// FX snapshot (planning rates from estimate.ts)
// ---------------------------------------------------------------------------
export interface FxSnapshot {
  USD: number;
  KRW: number;
  PHP: number;
}

export function fxSnapshot(): FxSnapshot {
  return { USD: FX.USD, KRW: FX.KRW, PHP: FX.PHP };
}

/** Converts a USD amount to the major unit of `currency` (rounded like formatMoney). */
export function convertUsd(usd: number, currency: Currency): number {
  return Math.round(usd * FX[currency]);
}

/** Formats the planning FX snapshot, e.g. "$1 = ₩1,420 = ₱58". */
export function formatFxSnapshot(): string {
  return `$1 = ₩${FX.KRW.toLocaleString("en-US")} = ₱${FX.PHP.toLocaleString("en-US")}`;
}

export function formatMoneyIn(amount: number, currency: Currency): string {
  const symbol = currency === "USD" ? "$" : currency === "KRW" ? "₩" : "₱";
  return `${symbol}${Math.round(amount).toLocaleString("en-US")}`;
}

// ---------------------------------------------------------------------------
// Sandbox / live detection + live-adapter structure
//
// The shipped build is a static export (out/) with no API routes, so the
// checkout modal always completes on-device in sandbox mode. LIVE_CHECKOUT_ENABLED
// stays false until a server adapter (e.g. /api/payments/create + /complete on
// Vercel Functions) is deployed; when it is, flip it per provider using the
// NEXT_PUBLIC_* publishable keys below.
// ---------------------------------------------------------------------------
function envHas(key: string): boolean {
  const env = typeof process !== "undefined" ? process.env : ({} as Record<string, string | undefined>);
  const v = (env[key] ?? "").trim();
  if (!v) return false;
  if (v.startsWith("your_")) return false;
  if (v.includes("REPLACE_ME") || v.includes("your-domain.example")) return false;
  return true;
}

export const LIVE_CHECKOUT_ENABLED = false;

/** True when live checkout cannot charge (no live keys, or no server adapter deployed). */
export function hasLiveKeys(provider: PaymentProviderId): boolean {
  switch (provider) {
    case "portone":
      return envHas("NEXT_PUBLIC_PORTONE_STORE_ID") && envHas("PORTONE_API_SECRET");
    case "paymongo":
      return envHas("NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY") && envHas("PAYMONGO_SECRET_KEY");
    case "xendit":
      return envHas("NEXT_PUBLIC_XENDIT_PUBLIC_KEY") && envHas("XENDIT_SECRET_KEY");
    case "stripe":
      return envHas("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY") && envHas("STRIPE_SECRET_KEY");
    case "paypal":
      return envHas("PAYPAL_CLIENT_ID") && envHas("PAYPAL_CLIENT_SECRET");
  }
}

export function isSandboxMode(provider?: PaymentProviderId): boolean {
  if (!LIVE_CHECKOUT_ENABLED) return true;
  if (!provider) return !Object.keys(PROVIDERS).some((p) => hasLiveKeys(p as PaymentProviderId));
  return !hasLiveKeys(provider);
}

export interface LiveVerifyResult {
  status: "paid" | "failed";
  providerTxId: string;
}

/**
 * Live-adapter skeleton — call this from a server route only (never the client).
 * Returns null when live keys are not configured (caller should use sandbox).
 *
 * Each branch is a thin, replaceable adapter: fill in the provider call when
 * merchant KYB & live keys are approved. Never trust the client amount — the
 * caller re-checks amountMinor/currency against the stored payment session.
 */
export async function verifyWithProvider(
  provider: PaymentProviderId,
  paymentId: string,
  expected: { amountMinor: number; currency: Currency }
): Promise<LiveVerifyResult | null> {
  if (!hasLiveKeys(provider)) return null;
  const env = typeof process !== "undefined" ? process.env : ({} as Record<string, string | undefined>);

  switch (provider) {
    case "portone": {
      // PortOne V2: GET https://api.portone.io/payments/{paymentId}
      const res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
        headers: {
          Authorization: `PortOne ${env.PORTONE_API_SECRET ?? ""}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("portone_verify_failed");
      const data = (await res.json()) as { id?: string; status?: string; amount?: { total?: number }; currency?: string };
      const paid =
        data.status === "PAID" &&
        data.amount?.total === expected.amountMinor &&
        data.currency === expected.currency;
      return { status: paid ? "paid" : "failed", providerTxId: data.id ?? paymentId };
    }
    case "paymongo": {
      // PayMongo: GET https://api.paymongo.com/v1/payments/{id} with Basic auth
      const auth = btoa(`${env.PAYMONGO_SECRET_KEY ?? ""}:`);
      const res = await fetch(`https://api.paymongo.com/v1/payments/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: `Basic ${auth}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("paymongo_verify_failed");
      const data = (await res.json()) as {
        data?: { id?: string; attributes?: { status?: string; amount?: number; currency?: string } };
      };
      const attrs = data.data?.attributes;
      const paid =
        attrs?.status === "paid" && attrs?.amount === expected.amountMinor && attrs?.currency === expected.currency;
      return { status: paid ? "paid" : "failed", providerTxId: data.data?.id ?? paymentId };
    }
    case "xendit": {
      // Xendit: GET https://api.xendit.co/v2/invoices/{id} with Basic auth
      const auth = btoa(`${env.XENDIT_SECRET_KEY ?? ""}:`);
      const res = await fetch(`https://api.xendit.co/v2/invoices/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: `Basic ${auth}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("xendit_verify_failed");
      const data = (await res.json()) as { id?: string; status?: string; amount?: number; currency?: string };
      const paid = (data.status === "PAID" || data.status === "SETTLED") && data.amount === expected.amountMinor;
      return { status: paid ? "paid" : "failed", providerTxId: data.id ?? paymentId };
    }
    case "stripe": {
      // Stripe: GET https://api.stripe.com/v1/payment_intents/{id}
      const res = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentId)}`, {
        headers: {
          Authorization: `Bearer ${env.STRIPE_SECRET_KEY ?? ""}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("stripe_verify_failed");
      const data = (await res.json()) as { id?: string; status?: string; amount_received?: number; currency?: string };
      const paid =
        data.status === "succeeded" &&
        data.amount_received === expected.amountMinor &&
        data.currency?.toLowerCase() === expected.currency.toLowerCase();
      return { status: paid ? "paid" : "failed", providerTxId: data.id ?? paymentId };
    }
    case "paypal": {
      // PayPal: OAuth token then GET /v2/checkout/orders/{id}
      const tokenRes = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`${env.PAYPAL_CLIENT_ID ?? ""}:${env.PAYPAL_CLIENT_SECRET ?? ""}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
        cache: "no-store",
      });
      if (!tokenRes.ok) throw new Error("paypal_token_failed");
      const { access_token } = (await tokenRes.json()) as { access_token: string };
      const res = await fetch(`https://api-m.paypal.com/v2/checkout/orders/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: `Bearer ${access_token}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("paypal_verify_failed");
      const data = (await res.json()) as { id?: string; status?: string };
      return { status: data.status === "COMPLETED" ? "paid" : "failed", providerTxId: data.id ?? paymentId };
    }
  }
}

// ---------------------------------------------------------------------------
// Reference IDs + charge calculation
// ---------------------------------------------------------------------------
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomSuffix(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += REF_ALPHABET.charAt(Math.floor(Math.random() * REF_ALPHABET.length));
  }
  return out;
}

function dateStamp(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/** Local sandbox receipt reference, e.g. PAY-20261223-7KQ2. */
export function makePaymentRef(now: Date = new Date()): string {
  return `PAY-${dateStamp(now)}-${randomSuffix(4)}`;
}

/** Sandbox test transaction id, e.g. SANDBOX-PORTONE-9F2A7C1D. */
export function makeProviderTx(provider: PaymentProviderId): string {
  let hex = "";
  for (let i = 0; i < 8; i++) hex += "0123456789ABCDEF".charAt(Math.floor(Math.random() * 16));
  return `SANDBOX-${provider.toUpperCase()}-${hex}`;
}

export interface ChargeBreakdown {
  term: PaymentTerm;
  percent: number;
  groupTotalUsd: number;
  amountUsd: number;
  amount: number;
  currency: Currency;
}

/** Deposit (percent of group estimate) or full (100%) charge in `currency`. */
export function computeCharge(
  groupTotalUsd: number,
  currency: Currency,
  term: PaymentTerm,
  depositPercent: number = 20
): ChargeBreakdown {
  const percent = term === "deposit" ? Math.min(100, Math.max(1, Math.round(depositPercent))) : 100;
  const amountUsd = (groupTotalUsd * percent) / 100;
  const amount = convertUsd(amountUsd, currency);
  return { term, percent, groupTotalUsd, amountUsd, amount, currency };
}
