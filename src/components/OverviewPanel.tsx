"use client";

import { CalendarDays, Check, Compass, Flag, Plane } from "lucide-react";
import { REGIONS, REGION_ORDER } from "@/lib/data";
import { formatMoney, startingBudgetUsd } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Currency, Lang, RegionId, TabId } from "@/lib/types";

interface Props {
  lang: Lang;
  activeRegion: RegionId;
  currency: Currency;
  onRegionSelect: (id: RegionId, scrollTop?: boolean) => void;
  onTab: (tab: TabId, scrollTop?: boolean) => void;
}

export default function OverviewPanel({
  lang,
  activeRegion,
  currency,
  onRegionSelect,
  onTab,
}: Props) {
  return (
    <section className="animate-fade-up space-y-4" data-testid="panel-overview">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[color:var(--brass-soft)] text-[color:var(--brass)]">
          <Compass size={20} strokeWidth={2.2} />
        </span>
        <div>
          <h2 className="card-title" data-testid="overview-heading">
            {t(lang, "ov_h")}
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
            {t(lang, "ov_lead")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REGION_ORDER.map((id) => {
          const reg = REGIONS[id];
          const isActive = id === activeRegion;
          const fromUsd = startingBudgetUsd(reg);
          return (
            <article
              key={id}
              className={`card flex flex-col overflow-hidden !p-0 transition-shadow ${
                isActive ? "ring-2 ring-[color:var(--brass)] ring-offset-2 ring-offset-[color:var(--linen)]" : ""
              }`}
              data-testid={`hub-card-${id}`}
            >
              <div className="relative h-40 flex-none">
                <img
                  src={reg.img}
                  alt={reg.title[lang]}
                  className="h-full w-full object-cover"
                  data-testid={`hub-img-${id}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071912]/80 via-[#071912]/20 to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3
                      className="font-display text-[21px] font-bold leading-tight text-white drop-shadow-sm"
                      data-testid={`hub-title-${id}`}
                    >
                      {reg.title[lang]}
                    </h3>
                    <p className="text-[12px] text-white/85">{reg.shortSub[lang]}</p>
                  </div>
                  {isActive && (
                    <span className="inline-flex flex-none items-center gap-1 rounded-full bg-[color:var(--brass)] px-2.5 py-1 text-[11px] font-bold text-[#16201A]">
                      <Check size={12} strokeWidth={3} />
                      {t(lang, "ov_selected")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="text-[13px] leading-relaxed text-[color:var(--muted)]">{reg.blurb[lang]}</p>

                <div className="flex flex-wrap gap-1.5">
                  {reg.tags.map((tag) => (
                    <span key={tag.en} className="tag">
                      {tag[lang]}
                    </span>
                  ))}
                </div>

                <dl className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[color:var(--line)] bg-[color:var(--linen)] px-3 py-2">
                    <dt className="flex items-center gap-1 text-[10.5px] font-semibold text-[color:var(--muted)]">
                      <Plane size={11} strokeWidth={2.4} />
                      {t(lang, "ov_flight")}
                    </dt>
                    <dd className="mt-0.5 text-[12.5px] font-bold leading-snug">{reg.flightShort[lang]}</dd>
                  </div>
                  <div className="rounded-xl border border-[color:var(--line)] bg-[color:var(--linen)] px-3 py-2">
                    <dt className="flex items-center gap-1 text-[10.5px] font-semibold text-[color:var(--muted)]">
                      <CalendarDays size={11} strokeWidth={2.4} />
                      {t(lang, "ov_best")}
                    </dt>
                    <dd className="mt-0.5 text-[12.5px] font-bold leading-snug">{reg.bestDays[lang]}</dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-[color:var(--fairway)] px-3.5 py-3 text-[#F8F4EA]">
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wide text-white/70">
                      {t(lang, "ov_from_label")}
                    </div>
                    <div
                      className="font-mono text-[22px] font-bold leading-tight tabular-nums"
                      data-testid={`hub-from-${id}`}
                    >
                      {formatMoney(fromUsd, currency)}
                    </div>
                    <div className="text-[10.5px] leading-tight text-white/70">{t(lang, "ov_per_golfer")}</div>
                  </div>
                  <Flag size={24} className="flex-none text-[color:var(--brass-bright)]" strokeWidth={2} />
                </div>

                <p className="text-[12px] leading-snug text-[color:var(--muted)]">
                  {t(lang, "ov_included", {
                    courses: reg.courses.length,
                    hotels: reg.hotels.length,
                    spots: reg.spots.length,
                  })}
                </p>

                <div className="mt-auto grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <button
                    type="button"
                    className={isActive ? "btn-primary text-[13px]" : "btn-soft text-[13px]"}
                    onClick={() => onRegionSelect(id, true)}
                    data-testid={`hub-explore-${id}`}
                  >
                    {t(lang, "ov_explore")}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary text-[13px]"
                    onClick={() => {
                      onRegionSelect(id);
                      onTab("itinerary", true);
                    }}
                    data-testid={`hub-itin-${id}`}
                  >
                    <CalendarDays size={15} strokeWidth={2.2} />
                    {t(lang, "ov_view_itin")}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="notice-soft">
        <strong className="font-bold text-[color:var(--ink)]">{t(lang, "ov_how_title")}</strong>
        <br />
        {t(lang, "ov_how_body")}
      </div>
    </section>
  );
}
