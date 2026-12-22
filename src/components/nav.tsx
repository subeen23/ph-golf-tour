"use client";

import { useState } from "react";
import {
  CalendarDays,
  Compass,
  Flag,
  Globe,
  MapPin,
  Plane,
  ReceiptText,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";
import { REGIONS, REGION_ORDER, TAB_ORDER } from "@/lib/data";
import { formatDateRange, GOLFERS_MAX, GOLFERS_MIN, parseIsoDate } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Lang, Region, RegionId, TabId, TeeTime } from "@/lib/types";
import { Crest, Stepper } from "./ui";

const TAB_ICONS: Record<TabId, LucideIcon> = {
  overview: Compass,
  itinerary: CalendarDays,
  courses: Flag,
  stay: Plane,
  food: UtensilsCrossed,
  quote: ReceiptText,
};

export function tabLabel(lang: Lang, tab: TabId): string {
  return t(lang, `nav_${tab}`);
}

/* -------------------------------------------------------------------------- */
/* Sticky white top bar — green flag mark + wordmark, EN | 한국어 pill toggle      */
/* -------------------------------------------------------------------------- */
export function TopBar({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  return (
    <header className="topbar sticky top-0 z-40" data-testid="topbar">
      <div className="mx-auto flex h-[56px] w-full max-w-6xl items-center justify-between gap-3 px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <Crest size={32} className="flex-none" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[16.5px] font-extrabold tracking-tight text-[color:var(--ink)]">
              PH Golf Tour
            </div>
            <div className="truncate text-[10px] font-medium text-[color:var(--muted)] lg:text-[10.5px]">
              {t(lang, "brand_tag")}
            </div>
          </div>
        </div>

        <div
          className="inline-flex flex-none items-center gap-0.5 rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] p-1 shadow-sm"
          role="group"
          aria-label={t(lang, "lang_aria")}
          data-testid="lang-toggle"
        >
          <Globe
            size={14}
            strokeWidth={2.2}
            className="ml-1.5 mr-0.5 flex-none text-[color:var(--muted)]"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => onLang("en")}
            aria-pressed={lang === "en"}
            className={`min-h-[32px] rounded-full px-3 text-[12.5px] font-bold transition-colors ${
              lang === "en"
                ? "bg-[color:var(--brand-soft)] text-[color:var(--brand-ink)]"
                : "text-[color:var(--muted)] hover:text-[color:var(--ink)]"
            }`}
            data-testid="lang-en"
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLang("ko")}
            aria-pressed={lang === "ko"}
            className={`min-h-[32px] rounded-full px-3 text-[12.5px] font-bold transition-colors ${
              lang === "ko"
                ? "bg-[color:var(--brand-soft)] text-[color:var(--brand-ink)]"
                : "text-[color:var(--muted)] hover:text-[color:var(--ink)]"
            }`}
            data-testid="lang-ko"
          >
            한국어
          </button>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/* Compact search pill bar — expands into region / date / golfers controls      */
/* -------------------------------------------------------------------------- */
export function QuickSearch({
  lang,
  region,
  golfers,
  nights,
  startDate,
  onRegion,
  onGolfers,
  onDate,
  onSubmit,
}: {
  lang: Lang;
  region: RegionId;
  golfers: number;
  nights: number;
  startDate: string;
  onRegion: (id: RegionId) => void;
  onGolfers: (delta: number) => void;
  onDate: (iso: string) => void;
  onSubmit: () => void;
}) {
  const [open, setOpen] = useState(false);
  const start = parseIsoDate(startDate);

  const handleSubmit = () => {
    setOpen(false);
    onSubmit();
  };

  return (
    <div data-testid="quick-search">
      <button
        type="button"
        className="qs-bar"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="qs-panel"
        aria-label={t(lang, "qs_aria")}
        data-testid="qs-toggle"
      >
        <Search size={18} strokeWidth={2.3} className="flex-none text-[color:var(--muted)]" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-left text-[13.5px] font-medium text-[color:var(--muted)]">
          {t(lang, "qs_placeholder")}
        </span>
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--sand)] text-[color:var(--ink)]">
          <SlidersHorizontal size={15} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </button>

      {open && (
        <div id="qs-panel" className="qs-panel animate-fade-up" data-testid="qs-panel">
          <p className="text-[11.5px] leading-relaxed text-[color:var(--muted)]">{t(lang, "qs_hint")}</p>

          <div className="mt-3">
            <div className="text-[12px] font-semibold text-[color:var(--muted)]">{t(lang, "qs_where")}</div>
            <div
              className="mt-1.5 flex flex-wrap gap-2"
              role="group"
              aria-label={t(lang, "qs_where")}
            >
              {REGION_ORDER.map((id) => {
                const r = REGIONS[id];
                const active = id === region;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`chip-btn !min-h-[38px] !px-3.5 text-[13px] ${active ? "active" : ""}`}
                    onClick={() => onRegion(id)}
                    aria-pressed={active}
                    data-testid={`qs-region-${id}`}
                  >
                    <MapPin size={13} strokeWidth={2.4} className="mr-1 inline" aria-hidden="true" />
                    {r.short[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="qs-date-input"
                className="block text-[12px] font-semibold text-[color:var(--muted)]"
              >
                {t(lang, "qs_when")}
              </label>
              <input
                id="qs-date-input"
                type="date"
                className="field mt-1.5"
                value={startDate}
                onChange={(e) => onDate(e.target.value)}
                data-testid="qs-date"
              />
              <p className="mt-1 text-[11.5px] leading-snug text-[color:var(--muted)]" data-testid="qs-date-note">
                {start ? formatDateRange(start, nights, lang) : t(lang, "qs_any_date")}
              </p>
            </div>

            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-[color:var(--muted)]">{t(lang, "qs_golfers")}</div>
              <div className="mt-1.5">
                <Stepper
                  label=""
                  value={String(golfers)}
                  minusAria={t(lang, "aria_dec", { label: t(lang, "qs_golfers") })}
                  plusAria={t(lang, "aria_inc", { label: t(lang, "qs_golfers") })}
                  onMinus={() => onGolfers(-1)}
                  onPlus={() => onGolfers(1)}
                  canMinus={golfers > GOLFERS_MIN}
                  canPlus={golfers < GOLFERS_MAX}
                  testId="qs-golfers"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={handleSubmit}
              data-testid="qs-submit"
            >
              <Search size={16} strokeWidth={2.4} />
              {t(lang, "qs_search")}
            </button>
            <button
              type="button"
              className="btn-secondary flex-none !px-3.5"
              onClick={() => setOpen(false)}
              aria-label={t(lang, "qs_collapse")}
              data-testid="qs-close"
            >
              <X size={17} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Region filter pills with pin icons                                          */
/* -------------------------------------------------------------------------- */
export function RegionStrip({
  lang,
  region,
  onSelect,
}: {
  lang: Lang;
  region: RegionId;
  onSelect: (id: RegionId) => void;
}) {
  return (
    <div
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
      role="group"
      aria-label={lang === "ko" ? "지역" : "Region"}
      data-testid="region-strip"
    >
      {REGION_ORDER.map((id) => {
        const r: Region = REGIONS[id];
        const active = id === region;
        return (
          <button
            key={id}
            type="button"
            className={`region-pill ${active ? "active" : ""}`}
            onClick={() => onSelect(id)}
            aria-pressed={active}
            aria-label={t(lang, "aria_region_pick", { name: r.short[lang] })}
            data-testid={`region-tab-${id}`}
          >
            <MapPin size={14} strokeWidth={2.4} aria-hidden="true" />
            <span>{r.short[lang]}</span>
          </button>
        );
      })}
    </div>
  );
}

export function FactsBar({ lang, region, tee }: { lang: Lang; region: RegionId; tee: TeeTime }) {
  const r = REGIONS[region];
  const facts = [
    { k: t(lang, "f_flight"), v: r.flightShort[lang] },
    { k: t(lang, "f_best"), v: r.bestDays[lang] },
    { k: t(lang, "f_tee"), v: tee },
  ];
  return (
    <div className="mt-2.5 grid grid-cols-3 gap-2" data-testid="facts-bar">
      {facts.map((f) => (
        <div
          key={f.k}
          className="min-w-0 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-2)] px-2.5 py-1.5 lg:rounded-2xl lg:px-3 lg:py-2"
        >
          <span className="block text-[9.5px] leading-tight text-[color:var(--muted)] lg:text-[10.5px]">{f.k}</span>
          <span
            className={`mt-0.5 block text-[11.5px] font-bold leading-snug lg:text-[12px] ${
              f.k === t(lang, "f_tee") ? "font-mono tabular-nums" : ""
            }`}
          >
            {f.v}
          </span>
        </div>
      ))}
    </div>
  );
}

export function SectionNav({
  lang,
  tab,
  onSelect,
}: {
  lang: Lang;
  tab: TabId;
  onSelect: (tab: TabId) => void;
}) {
  return (
    <div className="section-nav hidden lg:block">
      <nav
        className="no-scrollbar flex gap-2 overflow-x-auto py-3"
        aria-label={t(lang, "nav_aria")}
        data-testid="section-nav"
      >
        {TAB_ORDER.map((id) => {
          const Icon = TAB_ICONS[id];
          const active = id === tab;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-[40px] flex-none items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors ${
                active
                  ? "border-[color:var(--fairway)] bg-[color:var(--brand-soft)] text-[color:var(--brand-ink)]"
                  : "border-[color:var(--line)] bg-[color:var(--paper)] text-[color:var(--ink)] hover:border-[color:var(--line-strong)]"
              }`}
              data-testid={`nav-${id}`}
            >
              <Icon size={16} strokeWidth={2.2} />
              {t(lang, `nav_${id}`)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export function BottomNav({
  lang,
  tab,
  onSelect,
}: {
  lang: Lang;
  tab: TabId;
  onSelect: (tab: TabId) => void;
}) {
  return (
    <nav
      className="bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 lg:hidden"
      aria-label={t(lang, "nav_aria")}
      data-testid="bottom-nav"
    >
      {TAB_ORDER.map((id) => {
        const Icon = TAB_ICONS[id];
        const active = id === tab;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className={`bottom-tab ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
            data-testid={`bottomnav-${id}`}
          >
            <span className="tab-ico">
              <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
            </span>
            <span>{t(lang, `navshort_${id}`)}</span>
          </button>
        );
      })}
    </nav>
  );
}
