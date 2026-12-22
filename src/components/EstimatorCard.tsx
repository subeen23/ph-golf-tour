"use client";

import { Calculator, ChevronRight } from "lucide-react";
import {
  formatMoney,
  GOLFERS_MAX,
  GOLFERS_MIN,
  NIGHTS_MAX,
  NIGHTS_MIN,
  type Estimate,
} from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Currency, Lang } from "@/lib/types";
import { Stepper } from "./ui";

interface Props {
  lang: Lang;
  golfers: number;
  nights: number;
  currency: Currency;
  est: Estimate;
  onGolfers: (delta: number) => void;
  onNights: (delta: number) => void;
  onCurrency: (currency: Currency) => void;
  onOpenQuote?: () => void;
}

const CURRENCIES: { id: Currency; label: string }[] = [
  { id: "USD", label: "USD $" },
  { id: "KRW", label: "KRW ₩" },
  { id: "PHP", label: "PHP ₱" },
];

export default function EstimatorCard({
  lang,
  golfers,
  nights,
  currency,
  est,
  onGolfers,
  onNights,
  onCurrency,
  onOpenQuote,
}: Props) {
  return (
    <aside className="card" data-testid="estimator-sidebar">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[16px] font-bold">
          <Calculator size={17} strokeWidth={2.2} className="text-[color:var(--brass)]" />
          {t(lang, "qt_calc_title")}
        </h2>
        <span className="badge-pill font-mono tabular-nums">
          {nights}N{nights + 1}D · {golfers}P
        </span>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2.5">
        <Stepper
          label={t(lang, "qt_lbl_golfers")}
          value={String(golfers)}
          minusAria={t(lang, "aria_dec", { label: t(lang, "qt_lbl_golfers") })}
          plusAria={t(lang, "aria_inc", { label: t(lang, "qt_lbl_golfers") })}
          onMinus={() => onGolfers(-1)}
          onPlus={() => onGolfers(1)}
          canMinus={golfers > GOLFERS_MIN}
          canPlus={golfers < GOLFERS_MAX}
          testId="sb-golfers"
        />
        <Stepper
          label={t(lang, "qt_lbl_nights")}
          value={String(nights)}
          minusAria={t(lang, "aria_dec", { label: t(lang, "qt_lbl_nights") })}
          plusAria={t(lang, "aria_inc", { label: t(lang, "qt_lbl_nights") })}
          onMinus={() => onNights(-1)}
          onPlus={() => onNights(1)}
          canMinus={nights > NIGHTS_MIN}
          canPlus={nights < NIGHTS_MAX}
          testId="sb-nights"
        />
      </div>

      <div className="mb-3 grid grid-cols-3 gap-1.5" role="group" aria-label={t(lang, "qt_lbl_curr")}>
        {CURRENCIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`seg-btn ${currency === c.id ? "active" : ""}`}
            onClick={() => onCurrency(c.id)}
            aria-pressed={currency === c.id}
            data-testid={`sb-currency-${c.id}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="total-box mb-3">
        <div className="text-[12px] opacity-85">{t(lang, "sb_per")}</div>
        <div className="font-mono text-[26px] font-extrabold leading-tight tabular-nums" data-testid="sidebar-per-total">
          {formatMoney(est.perPersonUsd, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-[12.5px]">
          <span className="opacity-85">{t(lang, "sb_group")}</span>
          <strong className="font-mono tabular-nums" data-testid="sidebar-group-total">
            {formatMoney(est.groupUsd, currency)}
          </strong>
        </div>
      </div>

      {onOpenQuote && (
        <button type="button" className="btn-primary w-full" onClick={onOpenQuote} data-testid="open-quote">
          {t(lang, "qt_sidebar_cta")}
          <ChevronRight size={16} strokeWidth={2.6} />
        </button>
      )}

      <p className="mt-2.5 text-[11.5px] leading-relaxed text-[color:var(--muted)]">
        {t(lang, "qt_disclaimer_short")}
      </p>
    </aside>
  );
}
