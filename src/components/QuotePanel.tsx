"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  CalendarDays,
  Check,
  CircleCheck,
  Copy,
  CreditCard,
  Flag,
  Hotel as HotelIcon,
  Map,
  MessageCircle,
  Plane,
  RotateCcw,
  Save,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { REGIONS, HOTEL_TIERS } from "@/lib/data";
import {
  computeEstimate,
  DINING_MAX,
  DINING_MIN,
  DINING_STEP,
  findConflicts,
  formatDateRange,
  formatDateTime,
  formatLongDate,
  formatMoney,
  GOLFERS_MAX,
  GOLFERS_MIN,
  NIGHTS_MAX,
  NIGHTS_MIN,
  parseIsoDate,
  type Estimate,
} from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type {
  AppState,
  Currency,
  InquiryChannel,
  InquiryDraft,
  Lang,
  PaymentRecord,
  SavedPlan,
} from "@/lib/types";
import BookingsPanel from "./BookingsPanel";
import InquiryPanel from "./InquiryPanel";
import PaymentModal from "./PaymentModal";
import { Stepper } from "./ui";

interface Props {
  lang: Lang;
  state: AppState;
  est: Estimate;
  summaryText: string;
  onGolfers: (delta: number) => void;
  onNights: (delta: number) => void;
  onDining: (delta: number) => void;
  onCurrency: (c: Currency) => void;
  onStartDate: (iso: string) => void;
  onNote: (value: string) => void;
  onSummaryLang: (l: Lang) => void;
  onCopySummary: () => void;
  onSavePlan: () => void;
  onCopySaved: (plan: SavedPlan) => void;
  onLoadPlan: (plan: SavedPlan) => void;
  onDeletePlan: (id: string) => void;
  onInquiryDraft: (patch: Partial<InquiryDraft>) => void;
  onCreateInquiry: (input: { channel: InquiryChannel; draft: InquiryDraft }) => string;
  onDeleteInquiry: (id: string) => void;
  onCreatePayment: (input: Omit<PaymentRecord, "id" | "createdAt">) => PaymentRecord;
  onDeletePayment: (id: string) => void;
}

const CURRENCIES: { id: Currency; label: string }[] = [
  { id: "USD", label: "USD $" },
  { id: "KRW", label: "KRW ₩" },
  { id: "PHP", label: "PHP ₱" },
];

export default function QuotePanel({
  lang,
  state,
  est,
  summaryText,
  onGolfers,
  onNights,
  onDining,
  onCurrency,
  onStartDate,
  onNote,
  onSummaryLang,
  onCopySummary,
  onSavePlan,
  onCopySaved,
  onLoadPlan,
  onDeletePlan,
  onInquiryDraft,
  onCreateInquiry,
  onDeleteInquiry,
  onCreatePayment,
  onDeletePayment,
}: Props) {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const region = REGIONS[state.region];
  const currency = state.currency;
  const fmt = (usd: number) => formatMoney(usd, currency);
  const start = parseIsoDate(state.startDate);
  const conflicts = findConflicts(
    region,
    state.selectedCourses[state.region] ?? [],
    state.startDate,
    state.nights
  );
  const lastSaved = state.lastRef
    ? state.savedPlans.find((p) => p.id === state.lastRef) ?? null
    : null;

  return (
    <section className="animate-fade-up space-y-4" data-testid="panel-quote">
      <div>
        <h2 className="card-title flex items-center gap-2" data-testid="quote-heading">
          <span className="text-[color:var(--brass)]">
            <CircleCheck size={20} strokeWidth={2.2} />
          </span>
          {t(lang, "qt_h")}
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[color:var(--muted)]">{t(lang, "qt_sub")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* ---------- Plan details ---------- */}
        <div className="card" data-testid="quote-inputs">
          <h3 className="card-title mb-3 text-[16px] lg:text-[17px]">{t(lang, "qt_inputs_h")}</h3>

          <div className="mb-3 grid grid-cols-2 gap-2.5">
            <Stepper
              label={t(lang, "qt_lbl_golfers")}
              value={String(state.golfers)}
              minusAria={t(lang, "aria_dec", { label: t(lang, "qt_lbl_golfers") })}
              plusAria={t(lang, "aria_inc", { label: t(lang, "qt_lbl_golfers") })}
              onMinus={() => onGolfers(-1)}
              onPlus={() => onGolfers(1)}
              canMinus={state.golfers > GOLFERS_MIN}
              canPlus={state.golfers < GOLFERS_MAX}
              testId="qt-golfers"
            />
            <Stepper
              label={t(lang, "qt_lbl_nights")}
              value={String(state.nights)}
              minusAria={t(lang, "aria_dec", { label: t(lang, "qt_lbl_nights") })}
              plusAria={t(lang, "aria_inc", { label: t(lang, "qt_lbl_nights") })}
              onMinus={() => onNights(-1)}
              onPlus={() => onNights(1)}
              canMinus={state.nights > NIGHTS_MIN}
              canPlus={state.nights < NIGHTS_MAX}
              testId="qt-nights"
            />
          </div>

          <div className="mb-3">
            <label
              htmlFor="qt-date"
              className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-[color:var(--muted)]"
            >
              <CalendarDays size={13} strokeWidth={2.4} />
              {t(lang, "qt_lbl_date")}
            </label>
            <div className="flex gap-2">
              <input
                id="qt-date"
                type="date"
                className="field min-w-0 flex-1"
                value={state.startDate}
                onChange={(e) => onStartDate(e.target.value)}
                data-testid="qt-date"
              />
              {state.startDate && (
                <button
                  type="button"
                  className="btn-secondary flex-none px-3 text-[12.5px]"
                  onClick={() => onStartDate("")}
                  aria-label={t(lang, "aria_clear_date")}
                  data-testid="qt-date-clear"
                >
                  {t(lang, "qt_date_clear")}
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[color:var(--muted)]">
              {start
                ? t(lang, "qt_date_range", { range: formatDateRange(start, state.nights, lang) })
                : t(lang, "qt_date_none")}
            </p>
          </div>

          <div className="mb-3">
            <div className="mb-1.5 text-[12px] font-semibold text-[color:var(--muted)]">
              {t(lang, "qt_lbl_curr")}
            </div>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t(lang, "qt_lbl_curr")}>
              {CURRENCIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`seg-btn ${currency === c.id ? "active" : ""}`}
                  onClick={() => onCurrency(c.id)}
                  aria-pressed={currency === c.id}
                  data-testid={`qt-currency-${c.id}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[color:var(--muted)]">
                {t(lang, "qt_lbl_dining")}
              </span>
              <span className="font-mono text-[12px] font-bold tabular-nums">
                {fmt(state.diningPerNightUsd)}
              </span>
            </div>
            <Stepper
              label=""
              value={`${fmt(state.diningPerNightUsd)} / ${lang === "ko" ? "1박" : "night"}`}
              minusAria={t(lang, "aria_dec", { label: t(lang, "qt_lbl_dining") })}
              plusAria={t(lang, "aria_inc", { label: t(lang, "qt_lbl_dining") })}
              onMinus={() => onDining(-DINING_STEP)}
              onPlus={() => onDining(DINING_STEP)}
              canMinus={state.diningPerNightUsd > DINING_MIN}
              canPlus={state.diningPerNightUsd < DINING_MAX}
              testId="qt-dining"
            />
          </div>

          <div className="mb-3">
            <label
              htmlFor="qt-note"
              className="mb-1.5 block text-[12px] font-semibold text-[color:var(--muted)]"
            >
              {t(lang, "qt_lbl_note")}
            </label>
            <input
              id="qt-note"
              type="text"
              className="field"
              value={state.note}
              onChange={(e) => onNote(e.target.value)}
              placeholder={t(lang, "qt_note_ph")}
              maxLength={280}
              data-testid="qt-note"
            />
          </div>

          <div>
            <div className="mb-1.5 text-[12px] font-semibold text-[color:var(--muted)]">
              {t(lang, "qt_lbl_summary_lang")}
            </div>
            <div
              className="grid grid-cols-2 gap-1.5"
              role="group"
              aria-label={t(lang, "qt_lbl_summary_lang")}
            >
              <button
                type="button"
                className={`seg-btn ${state.summaryLang === "en" ? "active" : ""}`}
                onClick={() => onSummaryLang("en")}
                aria-pressed={state.summaryLang === "en"}
                data-testid="qt-summarylang-en"
              >
                {t(lang, "summary_lang_en")}
              </button>
              <button
                type="button"
                className={`seg-btn ${state.summaryLang === "ko" ? "active" : ""}`}
                onClick={() => onSummaryLang("ko")}
                aria-pressed={state.summaryLang === "ko"}
                data-testid="qt-summarylang-ko"
              >
                {t(lang, "summary_lang_ko")}
              </button>
            </div>
          </div>
        </div>

        {/* ---------- Cost breakdown ---------- */}
        <div className="card" data-testid="qt-breakdown">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="card-title text-[16px] lg:text-[17px]">{t(lang, "qt_break_h")}</h3>
            <span className="badge-pill">{region.title[lang]}</span>
          </div>

          <ul className="divide-y divide-[color:var(--line)]">
            <li className="flex items-start gap-3 py-2.5" data-testid="line-flights">
              <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--brass-soft)] text-[color:var(--brass)]">
                <Plane size={15} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold">{t(lang, "qt_line_flights")}</div>
                <div className="text-[11.5px] text-[color:var(--muted)]">{region.flightShort[lang]}</div>
              </div>
              <div className="flex-none font-mono text-[14px] font-bold tabular-nums">
                {fmt(est.flightsUsd)}
              </div>
            </li>

            <li className="flex items-start gap-3 py-2.5" data-testid="line-golf">
              <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--brass-soft)] text-[color:var(--brass)]">
                <Flag size={15} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13.5px] font-bold">{t(lang, "qt_line_golf")}</span>
                  <span className="font-mono text-[14px] font-bold tabular-nums">{fmt(est.golfUsd)}</span>
                </div>
                <div className="text-[11.5px] text-[color:var(--muted)]">
                  {t(lang, "qt_line_golf_sub", { n: est.courses.length })}
                </div>
                <ul className="mt-1.5 space-y-1">
                  {est.courses.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-baseline justify-between gap-2 text-[12px] text-[color:var(--muted)]"
                    >
                      <span className="min-w-0">{c.name[lang]}</span>
                      <span className="flex-none font-mono tabular-nums">{fmt(c.feeUsd)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li className="flex items-start gap-3 py-2.5" data-testid="line-hotel">
              <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--brass-soft)] text-[color:var(--brass)]">
                <HotelIcon size={15} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold">{t(lang, "qt_line_hotel")}</div>
                <div className="text-[11.5px] leading-snug text-[color:var(--muted)]">
                  {t(lang, "qt_line_hotel_sub", {
                    hotel: `${est.hotel.name[lang]} (${HOTEL_TIERS[est.hotel.tier][lang]})`,
                    nights: state.nights,
                    price: fmt(est.roomNightUsd),
                  })}
                </div>
              </div>
              <div className="flex-none font-mono text-[14px] font-bold tabular-nums">
                {fmt(est.hotelUsd)}
              </div>
            </li>

            <li className="flex items-start gap-3 py-2.5" data-testid="line-transfer">
              <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--brass-soft)] text-[color:var(--brass)]">
                <Map size={15} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold">{t(lang, "qt_line_transfer")}</div>
                <div className="text-[11.5px] text-[color:var(--muted)]">
                  {t(lang, "qt_line_transfer_sub")}
                </div>
              </div>
              <div className="flex-none font-mono text-[14px] font-bold tabular-nums">
                {fmt(est.transfersUsd)}
              </div>
            </li>

            <li className="flex items-start gap-3 py-2.5" data-testid="line-dining">
              <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--brass-soft)] text-[color:var(--brass)]">
                <UtensilsCrossed size={15} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold">{t(lang, "qt_line_dining")}</div>
                <div className="text-[11.5px] text-[color:var(--muted)]">
                  {t(lang, "qt_line_dining_sub", {
                    nights: state.nights,
                    price: fmt(est.diningPerNightUsd),
                  })}
                </div>
              </div>
              <div className="flex-none font-mono text-[14px] font-bold tabular-nums">
                {fmt(est.diningUsd)}
              </div>
            </li>
          </ul>

          <div className="total-box mt-3" data-testid="qt-total-box">
            <div className="text-[12px] opacity-85">{t(lang, "qt_total_per")}</div>
            <div
              className="font-mono text-[28px] font-extrabold leading-tight tabular-nums"
              data-testid="qt-per-total"
            >
              {fmt(est.perPersonUsd)}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[13px]">
              <span className="opacity-85">{t(lang, "qt_total_group_n", { n: state.golfers })}</span>
              <strong className="font-mono text-[15px] tabular-nums" data-testid="qt-group-total">
                {fmt(est.groupUsd)}
              </strong>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => setPaymentOpen(true)}
                data-testid="qt-pay-cta"
              >
                <CreditCard size={16} strokeWidth={2.4} />
                {t(lang, "qt_pay_cta")}
              </button>
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => {
                  const el = document.getElementById("direct-inquiry");
                  el?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                data-testid="qt-inquiry-cta"
              >
                <MessageCircle size={16} strokeWidth={2.4} />
                {t(lang, "qt_inquiry_cta")}
              </button>
            </div>
            <div className="mt-1.5 text-[11px] opacity-80">{t(lang, "qt_pay_note")}</div>
          </div>

          {start && (
            <div className="mt-3 space-y-2">
              <div className="text-[12px] font-bold text-[color:var(--muted)]">
                {t(lang, "qt_conflicts_title")}
              </div>
              {conflicts.length === 0 ? (
                <div className="alert-ok" data-testid="qt-conflict-ok">
                  <CircleCheck size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
                  <span>{t(lang, "qt_no_conflicts")}</span>
                </div>
              ) : (
                conflicts.map((cf) => {
                  const date = formatLongDate(cf.date, lang);
                  const msg =
                    cf.kind === "closed"
                      ? t(lang, "cr_check_conflict_closed", { course: cf.course.name[lang], date })
                      : t(lang, "cr_check_conflict_weekend", { course: cf.course.name[lang], date });
                  return (
                    <div
                      key={`${cf.courseId}-${cf.dateIso}`}
                      className="alert-danger"
                      data-testid="qt-conflict-alert"
                    >
                      <AlertTriangle size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
                      <span>{msg}</span>
                    </div>
                  );
                })
              )}
            </div>
          )}

          <p className="mt-3 text-[11.5px] leading-relaxed text-[color:var(--muted)]">
            {t(lang, "qt_disclaimer")}
          </p>
        </div>
      </div>

      {/* ---------- Save & share ---------- */}
      <div className="card" data-testid="quote-share">
        <h3 className="card-title mb-1 text-[16px] lg:text-[17px]">{t(lang, "qt_save_h")}</h3>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "qt_save_sub")}
        </p>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button type="button" className="btn-primary" onClick={onCopySummary} data-testid="qt-copy">
                <Copy size={16} strokeWidth={2.4} />
                {t(lang, "qt_copy_btn")}
              </button>
              <button type="button" className="btn-secondary" onClick={onSavePlan} data-testid="qt-save">
                <Save size={16} strokeWidth={2.4} />
                {t(lang, "qt_save_btn")}
              </button>
            </div>

            {lastSaved && (
              <div className="alert-ok" data-testid="save-confirmation" role="status">
                <CircleCheck size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
                <span>{t(lang, "qt_saved_msg", { ref: lastSaved.id })}</span>
              </div>
            )}

            <p className="notice-soft">{t(lang, "qt_demo_note")}</p>
          </div>

          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[color:var(--muted)]">
                {t(lang, "qt_preview_h")}
              </span>
              <span className="badge-pill">
                {state.summaryLang === "ko" ? t(lang, "summary_lang_ko") : t(lang, "summary_lang_en")}
              </span>
            </div>
            <pre
              className="preview-box"
              tabIndex={0}
              aria-label={t(lang, "qt_preview_h")}
              data-testid="summary-preview"
            >
              {summaryText}
            </pre>
          </div>
        </div>
      </div>

      {/* ---------- Direct inquiry ---------- */}
      <InquiryPanel
        lang={lang}
        state={state}
        onDraft={onInquiryDraft}
        onCreateInquiry={onCreateInquiry}
      />

      {/* ---------- Saved plans ---------- */}
      <div className="card" data-testid="saved-plans">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="card-title flex items-center gap-2 text-[16px] lg:text-[17px]">
            <Bookmark size={17} strokeWidth={2.2} className="text-[color:var(--brass)]" />
            {t(lang, "qt_saved_h")}
          </h3>
          {state.savedPlans.length > 0 && (
            <span className="badge-pill" data-testid="saved-count">
              {t(lang, "qt_saved_count", { n: state.savedPlans.length })}
            </span>
          )}
        </div>

        {state.savedPlans.length === 0 ? (
          <div
            className="rounded-2xl border border-dashed border-[color:var(--line)] bg-[color:var(--linen)] px-4 py-8 text-center"
            data-testid="saved-empty"
          >
            <Bookmark size={22} strokeWidth={2} className="mx-auto mb-2 text-[color:var(--brass)]" />
            <div className="text-[14px] font-bold">{t(lang, "qt_saved_empty_title")}</div>
            <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-[color:var(--muted)]">
              {t(lang, "qt_saved_empty_body")}
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5" data-testid="saved-list">
            {state.savedPlans.map((plan) => {
              const pRegion = REGIONS[plan.region];
              const pEst = computeEstimate(pRegion, {
                golfers: plan.golfers,
                nights: plan.nights,
                courseIds: plan.selectedCourses[plan.region] ?? [],
                hotelId: plan.hotel[plan.region] ?? "",
                diningPerNightUsd: plan.diningPerNightUsd,
              });
              return (
                <li
                  key={plan.id}
                  className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--linen)] p-3.5"
                  data-testid={`saved-item-${plan.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[13.5px] font-bold">{plan.id}</span>
                        <span className="badge-pill">{pRegion.title[lang]}</span>
                        <span className="badge-pill font-mono tabular-nums">
                          {plan.nights}N{plan.nights + 1}D · {plan.golfers}P
                        </span>
                      </div>
                      <div className="mt-1 text-[12px] text-[color:var(--muted)]">
                        {t(lang, "qt_saved_when", { when: formatDateTime(plan.createdAt, lang) })}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        className="btn-secondary !min-h-[36px] px-2.5 py-1.5 text-[12px]"
                        onClick={() => onCopySaved(plan)}
                        aria-label={t(lang, "aria_copy_plan", { ref: plan.id })}
                        data-testid={`saved-copy-${plan.id}`}
                      >
                        <Copy size={13} strokeWidth={2.4} />
                        {t(lang, "qt_copy_short")}
                      </button>
                      <button
                        type="button"
                        className="btn-soft !min-h-[36px] px-2.5 py-1.5 text-[12px]"
                        onClick={() => onLoadPlan(plan)}
                        aria-label={t(lang, "aria_load_plan", { ref: plan.id })}
                        data-testid={`saved-load-${plan.id}`}
                      >
                        <RotateCcw size={13} strokeWidth={2.4} />
                        {t(lang, "qt_load_btn")}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary !min-h-[36px] px-2.5 py-1.5 text-[12px] !text-[color:var(--danger)]"
                        onClick={() => onDeletePlan(plan.id)}
                        aria-label={t(lang, "aria_delete_plan", { ref: plan.id })}
                        data-testid={`saved-delete-${plan.id}`}
                      >
                        <Trash2 size={13} strokeWidth={2.4} />
                        {t(lang, "qt_delete_btn")}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 text-[13px] font-bold">
                    {t(lang, "qt_total_line", {
                      per: formatMoney(pEst.perPersonUsd, plan.currency),
                      group: formatMoney(pEst.groupUsd, plan.currency),
                    })}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[color:var(--muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Flag size={12} strokeWidth={2.4} />
                      {pEst.courses.map((c) => c.name[lang]).join(" · ")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HotelIcon size={12} strokeWidth={2.4} />
                      {pEst.hotel.name[lang]}
                    </span>
                    {plan.tee && (
                      <span className="font-mono tabular-nums">
                        <Check size={11} strokeWidth={3} className="mr-0.5 inline" />
                        {plan.tee}
                      </span>
                    )}
                  </div>

                  {plan.note.trim() && (
                    <div className="mt-1.5 text-[12px] italic text-[color:var(--muted)]">
                      {plan.note.trim()}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* ---------- Bookings / Payments (Demo) ---------- */}
      <BookingsPanel
        lang={lang}
        payments={state.payments}
        inquiries={state.inquiries}
        onDeletePayment={onDeletePayment}
        onDeleteInquiry={onDeleteInquiry}
      />

      <PaymentModal
        lang={lang}
        state={state}
        est={est}
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        onCreatePayment={onCreatePayment}
      />
    </section>
  );
}
