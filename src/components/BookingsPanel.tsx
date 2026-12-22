"use client";

import { MessageSquare, Receipt, Trash2 } from "lucide-react";
import { REGIONS } from "@/lib/data";
import { formatDateTime, formatMoney } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import { PAYMENT_METHOD_MAP, PROVIDERS } from "@/lib/payments";
import type { InquiryRecord, Lang, PaymentRecord } from "@/lib/types";

interface Props {
  lang: Lang;
  payments: PaymentRecord[];
  inquiries: InquiryRecord[];
  onDeletePayment: (id: string) => void;
  onDeleteInquiry: (id: string) => void;
}

const CHANNEL_KEY: Record<InquiryRecord["channel"], string> = {
  email: "bk_channel_email",
  kakao: "bk_channel_kakao",
  whatsapp: "bk_channel_whatsapp",
  messenger: "bk_channel_messenger",
  demo: "bk_channel_demo",
};

export default function BookingsPanel({ lang, payments, inquiries, onDeletePayment, onDeleteInquiry }: Props) {
  const total = payments.length + inquiries.length;

  return (
    <div className="card" data-testid="bookings-payments">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="card-title flex items-center gap-2 text-[16px] lg:text-[17px]">
          <Receipt size={17} strokeWidth={2.2} className="text-[color:var(--brass)]" />
          {t(lang, "bk_h")}
        </h3>
        {total > 0 && (
          <span className="badge-pill" data-testid="bookings-count">
            {t(lang, "bk_count", { n: total })}
          </span>
        )}
      </div>

      {total === 0 ? (
        <div
          className="rounded-2xl border border-dashed border-[color:var(--line)] bg-[color:var(--linen)] px-4 py-8 text-center"
          data-testid="bookings-empty"
        >
          <Receipt size={22} strokeWidth={2} className="mx-auto mb-2 text-[color:var(--brass)]" />
          <div className="text-[14px] font-bold">{t(lang, "bk_empty_title")}</div>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-[color:var(--muted)]">
            {t(lang, "bk_empty_body")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.length > 0 && (
            <div>
              <div className="mb-2 text-[12px] font-bold text-[color:var(--muted)]">
                {t(lang, "bk_payments_h")}
              </div>
              <ul className="flex flex-col gap-2.5" data-testid="payment-list">
                {payments.map((p) => {
                  const def = PAYMENT_METHOD_MAP[p.method];
                  const region = REGIONS[p.region];
                  return (
                    <li
                      key={p.id}
                      className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--linen)] p-3.5"
                      data-testid={`payment-item-${p.id}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[13.5px] font-bold">{p.id}</span>
                            <span className="badge-pill">
                              {p.term === "deposit"
                                ? t(lang, "bk_pay_term", { p: p.percent })
                                : t(lang, "bk_pay_full")}
                            </span>
                            <span className="badge-pill !border-[color:var(--brass)] !bg-[color:var(--brass-soft)] !text-[color:var(--ink)]">
                              {t(lang, "bk_sandbox")}
                            </span>
                            <span className="badge-pill">{region.title[lang]}</span>
                          </div>
                          <div className="mt-1 text-[13px] font-bold">
                            {formatMoney(p.amountUsd, p.currency)} · {t(lang, def.labelKey)}
                          </div>
                          <div className="mt-0.5 text-[12px] text-[color:var(--muted)]">
                            {PROVIDERS[p.provider].name} · {t(lang, "qt_saved_when", { when: formatDateTime(p.createdAt, lang) })}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-secondary !min-h-[34px] px-2.5 py-1.5 text-[12px] !text-[color:var(--danger)]"
                          onClick={() => onDeletePayment(p.id)}
                          aria-label={t(lang, "bk_aria_delete_payment", { ref: p.id })}
                          data-testid={`payment-delete-${p.id}`}
                        >
                          <Trash2 size={13} strokeWidth={2.4} />
                          {t(lang, "qt_delete_btn")}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {inquiries.length > 0 && (
            <div>
              <div className="mb-2 text-[12px] font-bold text-[color:var(--muted)]">
                {t(lang, "bk_inquiries_h")}
              </div>
              <ul className="flex flex-col gap-2.5" data-testid="inquiry-list">
                {inquiries.map((q) => {
                  const region = REGIONS[q.region];
                  return (
                    <li
                      key={q.id}
                      className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--linen)] p-3.5"
                      data-testid={`inquiry-item-${q.id}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[13.5px] font-bold">{q.id}</span>
                            <span className="badge-pill">{t(lang, CHANNEL_KEY[q.channel])}</span>
                            <span className="badge-pill">{region.title[lang]}</span>
                          </div>
                          <div className="mt-1 text-[13px] font-bold">
                            {q.name.trim() || "-"}
                          </div>
                          <div className="mt-0.5 text-[12px] text-[color:var(--muted)]">
                            {t(lang, "bk_contact_line", { contact: q.contact.trim() || "-" })} ·{" "}
                            {t(lang, "bk_reply_lang", { lang: t(lang, q.replyLang === "ko" ? "summary_lang_ko" : "summary_lang_en") })}
                          </div>
                          <div className="mt-0.5 text-[12px] text-[color:var(--muted)]">
                            {t(lang, "qt_saved_when", { when: formatDateTime(q.createdAt, lang) })}
                          </div>
                          {q.note.trim() && (
                            <div className="mt-1.5 text-[12px] italic text-[color:var(--muted)]">{q.note.trim()}</div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn-secondary !min-h-[34px] px-2.5 py-1.5 text-[12px] !text-[color:var(--danger)]"
                          onClick={() => onDeleteInquiry(q.id)}
                          aria-label={t(lang, "bk_aria_delete_inquiry", { ref: q.id })}
                          data-testid={`inquiry-delete-${q.id}`}
                        >
                          <Trash2 size={13} strokeWidth={2.4} />
                          {t(lang, "qt_delete_btn")}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-[color:var(--muted)]">
        <MessageSquare size={13} strokeWidth={2.4} className="mt-0.5 flex-none" />
        {t(lang, "qt_demo_note")}
      </p>
    </div>
  );
}
