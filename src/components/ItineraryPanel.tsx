"use client";

import { AlertTriangle, ChevronRight, Clock, Flag } from "lucide-react";
import { REGIONS } from "@/lib/data";
import { formatMoney, resolveCourses } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Currency, Lang, RegionId, TabId, TeeTime } from "@/lib/types";

interface Props {
  lang: Lang;
  region: RegionId;
  nights: number;
  golfers: number;
  tee: TeeTime;
  currency: Currency;
  selectedCourseIds: string[];
  onTab: (tab: TabId, scrollTop?: boolean) => void;
}

export default function ItineraryPanel({
  lang,
  region,
  nights,
  golfers,
  tee,
  currency,
  selectedCourseIds,
  onTab,
}: Props) {
  const reg = REGIONS[region];
  const courses = resolveCourses(reg, selectedCourseIds);

  return (
    <section className="animate-fade-up space-y-4" data-testid="panel-itinerary">
      <div className="card">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="card-title" data-testid="itinerary-heading">
            {t(lang, "itin_h")}
          </h2>
          <span className="badge-pill font-mono tabular-nums" data-testid="itinerary-badge">
            {nights}N{nights + 1}D
          </span>
        </div>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "itin_sub")}
        </p>

        {nights !== 3 && (
          <p className="notice-soft mb-3">{t(lang, "itin_standard_note", { n: nights })}</p>
        )}

        <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--linen)] px-3 py-1.5 text-[12.5px] font-semibold">
          <Clock size={14} strokeWidth={2.2} className="text-[color:var(--brass)]" />
          {t(lang, "itin_tee_line", { tee, golfers })}
        </div>

        <div className="flex flex-col gap-3">
          {reg.itinerary.map((d, i) => (
            <div className="day-item" key={i} data-testid={`itinerary-day-${i + 1}`}>
              <div className="day-tag font-mono">{d.d[lang]}</div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-bold leading-snug">{d.t[lang]}</div>
                <div className="mt-0.5 text-[13px] leading-relaxed text-[color:var(--muted)]">
                  {d.x[lang]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 flex items-center justify-between gap-2 text-[15px] font-bold">
          <span className="flex items-center gap-2">
            <Flag size={16} strokeWidth={2.2} className="text-[color:var(--brass)]" />
            {t(lang, "itin_my_courses")}
          </span>
          <span className="badge-pill font-mono">{courses.length}</span>
        </h3>
        <ul className="space-y-2">
          {courses.map((c) => (
            <li
              key={c.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[color:var(--line)] bg-[color:var(--linen)] px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold">{c.name[lang]}</div>
                {c.warn && (
                  <div className="mt-1 flex items-start gap-1 text-[11.5px] font-semibold leading-snug text-[color:var(--danger)]">
                    <AlertTriangle size={12} strokeWidth={2.4} className="mt-0.5 flex-none" />
                    <span>{c.warn[lang]}</span>
                  </div>
                )}
              </div>
              <div className="flex-none text-right">
                <div className="font-mono text-[14px] font-bold tabular-nums">
                  {formatMoney(c.feeUsd, currency)}
                </div>
                <div className="text-[10.5px] text-[color:var(--muted)]">{t(lang, "cr_per_round")}</div>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn-secondary mt-3 w-full text-[13px] sm:w-auto"
          onClick={() => onTab("courses", true)}
        >
          {t(lang, "nav_courses")}
          <ChevronRight size={15} strokeWidth={2.4} />
        </button>
      </div>
    </section>
  );
}
