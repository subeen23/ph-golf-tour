"use client";

import {
  CalendarDays,
  Compass,
  Flag,
  Plane,
  ReceiptText,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { REGIONS, REGION_ORDER, TAB_ORDER } from "@/lib/data";
import { t } from "@/lib/i18n";
import type { Lang, Region, RegionId, TabId, TeeTime } from "@/lib/types";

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
    <div className="grid grid-cols-3 gap-2" role="group" aria-label={lang === "ko" ? "지역" : "Region"} data-testid="region-strip">
      {REGION_ORDER.map((id) => {
        const r: Region = REGIONS[id];
        const active = id === region;
        return (
          <button
            key={id}
            type="button"
            className={`region-tab ${active ? "active" : ""}`}
            onClick={() => onSelect(id)}
            aria-pressed={active}
            aria-label={t(lang, "aria_region_pick", { name: r.short[lang] })}
            data-testid={`region-tab-${id}`}
          >
            <span className="text-[13px] font-bold leading-tight lg:text-[14px]">{r.short[lang]}</span>
            <span className="text-[10.5px] leading-tight opacity-75 lg:text-[11px]">{r.shortSub[lang]}</span>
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
    <div className="mt-3 grid grid-cols-3 gap-2" data-testid="facts-bar">
      {facts.map((f) => (
        <div
          key={f.k}
          className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--sand)] px-3 py-2.5"
        >
          <span className="block text-[10.5px] leading-tight text-[color:var(--muted)]">{f.k}</span>
          <span
            className={`mt-0.5 block text-[12.5px] font-bold leading-snug ${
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
        className="no-scrollbar flex gap-1.5 overflow-x-auto py-3"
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
              className={`inline-flex min-h-[42px] flex-none items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors ${
                active
                  ? "border-[color:var(--fairway)] bg-[color:var(--fairway)] text-[#F8F4EA]"
                  : "border-[color:var(--line)] bg-[color:var(--paper)] text-[color:var(--ink)] hover:border-[color:var(--brass)]"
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
              <Icon size={18} strokeWidth={2.2} />
            </span>
            <span>{t(lang, `navshort_${id}`)}</span>
          </button>
        );
      })}
    </nav>
  );
}
