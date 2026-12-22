"use client";

import { CalendarDays, Check, Compass, Heart, Plane, Star } from "lucide-react";
import { REGIONS, REGION_ORDER } from "@/lib/data";
import { formatMoney, startingBudgetUsd } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Currency, Lang, RegionId, TabId } from "@/lib/types";

interface Props {
  lang: Lang;
  activeRegion: RegionId;
  currency: Currency;
  savedRegions: RegionId[];
  onRegionSelect: (id: RegionId, scrollTop?: boolean) => void;
  onTab: (tab: TabId, scrollTop?: boolean) => void;
  onToggleSaveRegion: (id: RegionId) => void;
}

export default function OverviewPanel({
  lang,
  activeRegion,
  currency,
  savedRegions,
  onRegionSelect,
  onTab,
  onToggleSaveRegion,
}: Props) {
  return (
    <section className="animate-fade-up space-y-3 lg:space-y-4" data-testid="panel-overview">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color:var(--brand-soft)] text-[color:var(--fairway)] lg:h-10 lg:w-10">
          <Compass size={18} strokeWidth={2.2} />
        </span>
        <div className="min-w-0">
          <h2 className="card-title !text-[17px] lg:!text-[20px]" data-testid="overview-heading">
            {t(lang, "ov_h")}
          </h2>
          <p className="mt-0.5 hidden text-[13px] leading-relaxed text-[color:var(--muted)] sm:block">
            {t(lang, "ov_lead")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {REGION_ORDER.map((id) => {
          const reg = REGIONS[id];
          const isActive = id === activeRegion;
          const saved = savedRegions.includes(id);
          const fromUsd = startingBudgetUsd(reg);
          return (
            <article
              key={id}
              className={`group flex flex-col overflow-hidden rounded-3xl border bg-[color:var(--paper)] transition-shadow ${
                isActive
                  ? "border-[color:var(--fairway)] shadow-[0_0_0_1px_var(--fairway),0_14px_36px_rgba(22,163,74,0.16)]"
                  : "border-[color:var(--line)] shadow-[0_8px_28px_rgba(17,24,39,0.07)]"
              }`}
              data-testid={`hub-card-${id}`}
            >
              {/* Edge-to-edge photo with floating heart / selected badge */}
              <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden lg:aspect-[16/10]">
                <img
                  src={reg.img}
                  alt={reg.title[lang]}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  data-testid={`hub-img-${id}`}
                />
                {isActive && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#15803D] shadow-md">
                    <Check size={12} strokeWidth={3} />
                    {t(lang, "ov_selected")}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onToggleSaveRegion(id)}
                  aria-pressed={saved}
                  aria-label={
                    saved
                      ? t(lang, "ov_unsave_region", { name: reg.short[lang] })
                      : t(lang, "ov_save_region", { name: reg.short[lang] })
                  }
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#111827] shadow-md transition-transform hover:scale-105 active:scale-95"
                  data-testid={`hub-save-${id}`}
                >
                  <Heart
                    size={17}
                    strokeWidth={2.2}
                    className={saved ? "fill-[#EF4444] text-[#EF4444]" : ""}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-3.5 lg:p-[18px]">
                <h3
                  className="text-[16.5px] font-extrabold leading-snug tracking-tight lg:text-[18px]"
                  data-testid={`hub-title-${id}`}
                >
                  {reg.title[lang]}
                </h3>

                <div
                  className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] text-[color:var(--muted)] lg:mt-1 lg:text-[12.5px]"
                  data-testid={`hub-meta-${id}`}
                >
                  <span
                    className="inline-flex items-center gap-1 font-bold text-[color:var(--ink)]"
                    aria-label={t(lang, "ov_rating_aria", { rating: reg.rating.toFixed(1) })}
                  >
                    {reg.rating.toFixed(1)}
                    <Star
                      size={12}
                      strokeWidth={0}
                      className="fill-[var(--star)] text-[color:var(--star)]"
                      aria-hidden="true"
                    />
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t(lang, "ov_meta_pkg")}</span>
                </div>

                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[color:var(--muted)] lg:mt-2 lg:text-[13px]">
                  {reg.blurb[lang]}
                </p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {reg.tags.map((tag) => (
                    <span
                      key={tag.en}
                      className="inline-flex items-center rounded-full border border-[color:var(--line)] bg-[color:var(--sand)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[color:var(--ink)] lg:py-1 lg:text-[11px]"
                    >
                      {tag[lang]}
                    </span>
                  ))}
                </div>

                <p className="mt-2 hidden flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[color:var(--muted)] sm:flex">
                  <span className="inline-flex items-center gap-1">
                    <Plane size={12} strokeWidth={2.4} aria-hidden="true" />
                    {reg.flightShort[lang]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={12} strokeWidth={2.4} aria-hidden="true" />
                    {reg.bestDays[lang]}
                  </span>
                </p>

                <div className="mt-auto pt-2.5">
                  <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[color:var(--muted)]">
                    {t(lang, "ov_from_label")}
                  </div>
                  <div className="mt-0.5 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-1">
                        <span
                          className="text-[23px] font-extrabold leading-none tracking-tight text-[color:var(--fairway)] lg:text-[25px]"
                          data-testid={`hub-from-${id}`}
                        >
                          {formatMoney(fromUsd, currency)}
                        </span>
                        <span className="text-[12px] font-medium text-[color:var(--muted)]">
                          {t(lang, "ov_per_golfer_short")}
                        </span>
                      </div>
                      <div className="mt-1 text-[10.5px] leading-snug text-[color:var(--muted)]">
                        {t(lang, "ov_per_golfer")}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-primary flex-none !min-h-[42px] !rounded-xl px-4 text-[13.5px]"
                      onClick={() => {
                        onRegionSelect(id);
                        onTab("quote", true);
                      }}
                      data-testid={`hub-book-${id}`}
                    >
                      {t(lang, "ov_book_now")}
                    </button>
                  </div>
                </div>

                <p className="mt-2.5 text-[11.5px] leading-snug text-[color:var(--muted)]">
                  {t(lang, "ov_included", {
                    courses: reg.courses.length,
                    hotels: reg.hotels.length,
                    spots: reg.spots.length,
                  })}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="btn-secondary !min-h-[40px] !rounded-xl px-2 text-[12.5px]"
                    onClick={() => onRegionSelect(id, true)}
                    data-testid={`hub-explore-${id}`}
                  >
                    <Compass size={14} strokeWidth={2.2} aria-hidden="true" />
                    {t(lang, "ov_explore")}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary !min-h-[40px] !rounded-xl px-2 text-[12.5px]"
                    onClick={() => {
                      onRegionSelect(id);
                      onTab("itinerary", true);
                    }}
                    data-testid={`hub-itin-${id}`}
                  >
                    <CalendarDays size={14} strokeWidth={2.2} aria-hidden="true" />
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
