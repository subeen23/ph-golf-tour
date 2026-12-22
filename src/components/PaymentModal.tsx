"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CircleCheck, CreditCard, FlaskConical, Loader2, Lock, X } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { FX, formatDateTime, formatMoney, type Estimate } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import {
  CURRENCY_GROUP_KEY,
  CURRENCY_ORDER,
  CURRENCY_TAB_LABEL,
  computeCharge,
  defaultMethodForCurrency,
  formatFxSnapshot,
  isSandboxMode,
  makeProviderTx,
  methodsForCurrency,
  PAYMENT_METHOD_MAP,
  PROVIDERS,
} from "@/lib/payments";
import type {
  AppState,
  Currency,
  Lang,
  PaymentMethodId,
  PaymentRecord,
  PaymentTerm,
} from "@/lib/types";

interface Props {
  lang: Lang;
  state: AppState;
  est: Estimate;
  open: boolean;
  onClose: () => void;
  onCreatePayment: (input: Omit<PaymentRecord, "id" | "createdAt">) => PaymentRecord;
}

type Stage = "form" | "processing" | "success";

function ReceiptRow({
  label,
  children,
  testId,
}: {
  label: string;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="flex-none text-[color:var(--muted)]">{label}</dt>
      <dd className="min-w-0 break-words text-right font-semibold" data-testid={testId}>
        {children}
      </dd>
    </div>
  );
}

export default function PaymentModal({ lang, state, est, open, onClose, onCreatePayment }: Props) {
  const [currency, setCurrency] = useState<Currency>(state.currency);
  const [term, setTerm] = useState<PaymentTerm>("deposit");
  const [methodId, setMethodId] = useState<PaymentMethodId>(defaultMethodForCurrency(state.currency).id);
  const [stage, setStage] = useState<Stage>("form");
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  // Reset the checkout whenever the modal opens.
  useEffect(() => {
    if (!open) return;
    setCurrency(state.currency);
    setTerm("deposit");
    setMethodId(defaultMethodForCurrency(state.currency).id);
    setStage("form");
    setReceipt(null);
    busyRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stage !== "processing") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, stage, onClose]);

  const depositPercent = CONTACT.depositPercent;
  const charge = useMemo(
    () => computeCharge(est.groupUsd, currency, term, depositPercent),
    [est.groupUsd, currency, term, depositPercent]
  );

  if (!open || typeof document === "undefined") return null;

  const methodDef = PAYMENT_METHOD_MAP[methodId];
  const methods = methodsForCurrency(currency);
  const sandbox = isSandboxMode(methodDef.provider);
  const amountLabel = formatMoney(charge.amountUsd, currency);
  const fxLine = formatFxSnapshot();

  const selectCurrency = (c: Currency) => {
    setCurrency(c);
    setMethodId(defaultMethodForCurrency(c).id);
  };

  const handlePay = () => {
    if (busyRef.current || stage !== "form") return;
    busyRef.current = true;
    setStage("processing");
    timerRef.current = window.setTimeout(() => {
      const def = PAYMENT_METHOD_MAP[methodId];
      const record = onCreatePayment({
        region: state.region,
        golfers: state.golfers,
        nights: state.nights,
        currency,
        method: def.id,
        provider: def.provider,
        term,
        percent: charge.percent,
        amount: charge.amount,
        amountUsd: charge.amountUsd,
        groupTotalUsd: est.groupUsd,
        fxKrwPerUsd: FX.KRW,
        fxPhpPerUsd: FX.PHP,
        mode: "sandbox",
        providerTxId: makeProviderTx(def.provider),
      });
      setReceipt(record);
      setStage("success");
      busyRef.current = false;
      timerRef.current = null;
    }, 850);
  };

  const receiptMethod = receipt ? PAYMENT_METHOD_MAP[receipt.method] : null;

  // Portal to <body> so the backdrop sits above the fixed bottom navigation
  // (the page's <main> creates its own stacking context at z-10).
  return createPortal(
    <div
      className="modal-backdrop animate-fade-up"
      role="presentation"
      onClick={() => {
        if (stage !== "processing") onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t(lang, "pay_modal_title")}
        data-testid="payment-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-grip" />
        <div className="flex items-start justify-between gap-3 px-4 pb-2 pt-2.5 lg:px-5">
          <div className="min-w-0">
            <h2 className="font-display text-[18px] font-bold leading-tight lg:text-[20px]">
              {t(lang, "pay_modal_title")}
            </h2>
            <p className="mt-0.5 text-[12px] leading-snug text-[color:var(--muted)]">
              {t(lang, "pay_modal_sub")}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn flex-none"
            onClick={onClose}
            disabled={stage === "processing"}
            aria-label={t(lang, "pay_close")}
            data-testid="pay-close"
          >
            <X size={18} strokeWidth={2.4} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-1 lg:px-5">
          {sandbox && (
            <div
              className="flex items-start gap-2 rounded-2xl border border-[color:var(--brass)] bg-[color:var(--brass-soft)] px-3 py-2.5 text-[color:var(--ink)]"
              data-testid="pay-sandbox-banner"
            >
              <FlaskConical size={16} strokeWidth={2.4} className="mt-0.5 flex-none text-[color:var(--brass)]" />
              <div className="min-w-0 text-[11.5px] leading-relaxed">
                <div className="text-[12px] font-bold tracking-wide">{t(lang, "pay_sandbox_banner")}</div>
                <div className="text-[color:var(--muted)]">{t(lang, "pay_sandbox_sub")}</div>
              </div>
            </div>
          )}

          {stage === "form" && (
            <>
              {/* Amount due */}
              <div className="mt-3 rounded-2xl border border-[color:var(--line)] bg-[color:var(--linen)] p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[color:var(--muted)]">
                  {t(lang, "pay_due_label")}
                </div>
                <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-2">
                  <div
                    className="font-mono text-[28px] font-extrabold leading-tight tabular-nums"
                    data-testid="pay-amount"
                  >
                    {amountLabel}
                  </div>
                  {currency !== "USD" && (
                    <div
                      className="font-mono text-[12.5px] tabular-nums text-[color:var(--muted)]"
                      data-testid="pay-amount-usd"
                    >
                      ≈ {formatMoney(charge.amountUsd, "USD")}
                    </div>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px] text-[color:var(--muted)]">
                  <span>
                    {t(lang, "pay_group_total_label", { n: state.golfers })}:{" "}
                    <strong className="font-mono tabular-nums text-[color:var(--ink)]">
                      {formatMoney(est.groupUsd, currency)}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Lock size={12} strokeWidth={2.4} />
                    {t(lang, "pay_submit_hint")}
                  </span>
                </div>
                <div className="mt-2 text-[11.5px] text-[color:var(--muted)]" data-testid="pay-fx">
                  {t(lang, "pay_fx_label", { fx: fxLine })}
                </div>
              </div>

              {/* Deposit (default) vs full estimate */}
              <div className="mt-3">
                <div className="mb-1.5 text-[12px] font-semibold text-[color:var(--muted)]">
                  {t(lang, "pay_term_h")}
                </div>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label={t(lang, "pay_term_h")}>
                  <button
                    type="button"
                    className={`term-btn ${term === "deposit" ? "active" : ""}`}
                    onClick={() => setTerm("deposit")}
                    aria-pressed={term === "deposit"}
                    data-testid="pay-term-deposit"
                  >
                    <span className="text-[13px] font-bold leading-tight">
                      {t(lang, "pay_term_deposit", { p: depositPercent })}
                    </span>
                    <span className="mt-0.5 block font-mono text-[12px] font-bold tabular-nums">
                      {formatMoney((est.groupUsd * depositPercent) / 100, currency)}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] leading-snug text-[color:var(--muted)]">
                      {t(lang, "pay_term_deposit_sub")}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`term-btn ${term === "full" ? "active" : ""}`}
                    onClick={() => setTerm("full")}
                    aria-pressed={term === "full"}
                    data-testid="pay-term-full"
                  >
                    <span className="text-[13px] font-bold leading-tight">{t(lang, "pay_term_full")}</span>
                    <span className="mt-0.5 block font-mono text-[12px] font-bold tabular-nums">
                      {formatMoney(est.groupUsd, currency)}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] leading-snug text-[color:var(--muted)]">
                      {t(lang, "pay_term_full_sub")}
                    </span>
                  </button>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[color:var(--muted)]">
                  {t(lang, "pay_percent_note", { p: depositPercent })}
                </p>
              </div>

              {/* Currency */}
              <div className="mt-3">
                <div className="mb-1.5 text-[12px] font-semibold text-[color:var(--muted)]">
                  {t(lang, "pay_currency_h")}
                </div>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t(lang, "pay_currency_h")}>
                  {CURRENCY_ORDER.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`seg-btn ${currency === c ? "active" : ""}`}
                      onClick={() => selectCurrency(c)}
                      aria-pressed={currency === c}
                      data-testid={`pay-currency-${c}`}
                    >
                      {CURRENCY_TAB_LABEL[c]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Methods for the selected currency */}
              <div className="mt-3">
                <div className="mb-1.5 text-[12px] font-semibold leading-snug text-[color:var(--muted)]">
                  {t(lang, "pay_methods_h")} · {t(lang, CURRENCY_GROUP_KEY[currency])} ·{" "}
                  {t(lang, "pay_methods_count", { n: methods.length })}
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`method-btn ${methodId === m.id ? "active" : ""}`}
                      onClick={() => setMethodId(m.id)}
                      aria-pressed={methodId === m.id}
                      data-testid={`pay-method-${m.id}`}
                    >
                      <span
                        className="method-badge"
                        style={{ backgroundColor: m.badgeBg, color: m.badgeFg }}
                        aria-hidden="true"
                      >
                        {m.badge}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-bold">{t(lang, m.labelKey)}</span>
                        <span className="block truncate text-[11px] text-[color:var(--muted)]">
                          {t(lang, m.subKey)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn-primary mt-4 w-full"
                onClick={handlePay}
                data-testid="pay-submit"
              >
                <CreditCard size={17} strokeWidth={2.4} />
                {t(lang, "pay_submit", { amount: amountLabel })}
              </button>
              <p className="mt-2 text-center text-[11.5px] leading-relaxed text-[color:var(--muted)]">
                {t(lang, "pay_terms_note")}
              </p>
            </>
          )}

          {stage === "processing" && (
            <div
              className="flex flex-col items-center justify-center gap-3 py-14 text-center"
              role="status"
              aria-live="polite"
              data-testid="pay-processing"
            >
              <Loader2 size={32} className="animate-spin text-[color:var(--brass)]" strokeWidth={2.4} />
              <div className="text-[14.5px] font-bold">{t(lang, "pay_processing")}</div>
              <div className="text-[12.5px] text-[color:var(--muted)]">
                {t(lang, methodDef.labelKey)} · {amountLabel}
              </div>
            </div>
          )}

          {stage === "success" && receipt && receiptMethod && (
            <div data-testid="pay-receipt">
              <div className="mt-3 flex flex-col items-center gap-1.5 rounded-2xl border border-[color:var(--line)] bg-[color:var(--ok-soft)] px-4 py-5 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--ok)] text-white">
                  <CircleCheck size={26} strokeWidth={2.4} />
                </span>
                <div className="font-display text-[18px] font-bold">{t(lang, "pay_receipt_h")}</div>
                <div className="font-mono text-[16px] font-extrabold tracking-wide" data-testid="pay-receipt-ref">
                  {receipt.id}
                </div>
              </div>

              <dl className="mt-3 divide-y divide-[color:var(--line)] rounded-2xl border border-[color:var(--line)] bg-[color:var(--linen)] px-3.5 text-[12.5px]">
                <ReceiptRow label={t(lang, "pay_receipt_method")} testId="pay-receipt-method">
                  {t(lang, receiptMethod.labelKey)}
                </ReceiptRow>
                <ReceiptRow label={t(lang, "pay_receipt_provider")}>
                  {PROVIDERS[receipt.provider].name}
                </ReceiptRow>
                <ReceiptRow label={t(lang, "pay_receipt_term")}>
                  {receipt.term === "deposit"
                    ? t(lang, "pay_term_deposit", { p: receipt.percent })
                    : t(lang, "pay_term_full")}
                </ReceiptRow>
                <ReceiptRow label={t(lang, "pay_receipt_amount")} testId="pay-receipt-amount">
                  <span className="font-mono tabular-nums">
                    {formatMoney(receipt.amountUsd, receipt.currency)}
                  </span>
                </ReceiptRow>
                <ReceiptRow label={t(lang, "pay_receipt_fx")}>
                  <span className="font-mono tabular-nums">
                    $1 = ₩{receipt.fxKrwPerUsd.toLocaleString("en-US")} = ₱
                    {receipt.fxPhpPerUsd.toLocaleString("en-US")}
                  </span>
                </ReceiptRow>
                <ReceiptRow label={t(lang, "pay_receipt_when")}>
                  {formatDateTime(receipt.createdAt, lang)}
                </ReceiptRow>
                <ReceiptRow label={t(lang, "pay_receipt_tx")}>
                  <span className="font-mono text-[11px] break-all">{receipt.providerTxId}</span>
                </ReceiptRow>
              </dl>

              <p className="notice-soft mt-3">{t(lang, "pay_receipt_note")}</p>

              <button
                type="button"
                className="btn-primary mt-3 w-full"
                onClick={onClose}
                data-testid="pay-done"
              >
                {t(lang, "pay_done")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
