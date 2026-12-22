"use client";

import { AlertTriangle, CalendarDays, Check, CircleCheck, Flag } from "lucide-react";
import { REGIONS, TEE_TIMES } from "@/lib/data";
import {
  findConflicts,
  formatLongDate,
  formatMoney,
  resolveCourses,
} from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Currency, Lang, RegionId, TeeTime } from "@/lib/types";

interface Props {
  lang: Lang;
  region: RegionId;
  currency: Currency;
  selectedCourseIds: string[];
  tee: TeeTime;
  startDate: string;
  nights: number;
  onToggleCourse: (id: string) => void;
  onSelectTee: (tee: TeeTime) => void;
}

export default function CoursesPanel({
  lang,
  region,
  currency,
  selectedCourseIds,
  tee,
  startDate,
  nights,
  onToggleCourse,
  onSelectTee,
}: Props) {
  const reg = REGIONS[region];
  const chosen = resolveCourses(reg, selectedCourseIds).map((c) => c.id);
  const conflicts = findConflicts(reg, selectedCourseIds, startDate, nights);

  return (
    <section className="animate-fade-up space-y-4" data-testid="panel-courses">
      <div className="card">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="card-title flex items-center gap-2" data-testid="courses-heading">
            <Flag size={18} strokeWidth={2.2} className="text-[color:var(--brass)]" />
            {t(lang, "cr_h")}
          </h2>
          <span className="badge-pill" data-testid="courses-selected-count">
            {t(lang, "cr_selected", { n: chosen.length })}
          </span>
        </div>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "cr_hint")}
        </p>

        <div className="flex flex-col gap-2.5">
          {reg.courses.map((c) => {
            const sel = chosen.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                className={`option-row ${sel ? "selected" : ""}`}
                onClick={() => onToggleCourse(c.id)}
                aria-pressed={sel}
                data-testid={`course-${c.id}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-bold leading-snug">{c.name[lang]}</div>
                  <div className="mt-0.5 text-[12.5px] leading-relaxed text-[color:var(--muted)]">
                    {c.meta[lang]}
                  </div>
                  {c.warn && (
                    <div className="mt-1 flex items-start gap-1 text-[12px] font-semibold leading-snug text-[color:var(--danger)]">
                      <AlertTriangle size={13} strokeWidth={2.4} className="mt-0.5 flex-none" />
                      <span>{c.warn[lang]}</span>
                    </div>
                  )}
                  <div className="mt-1.5 font-mono text-[14px] font-bold tabular-nums sm:hidden">
                    {formatMoney(c.feeUsd, currency)}{" "}
                    <span className="font-sans text-[11px] font-medium text-[color:var(--muted)]">
                      {t(lang, "cr_per_round")}
                    </span>
                  </div>
                </div>
                <div className="flex flex-none flex-col items-end gap-2">
                  <div className="check-dot" aria-hidden="true">
                    {sel && <Check size={13} strokeWidth={3.2} />}
                  </div>
                  <div className="hidden text-right sm:block">
                    <div className="font-mono text-[15px] font-bold tabular-nums">
                      {formatMoney(c.feeUsd, currency)}
                    </div>
                    <div className="text-[10.5px] text-[color:var(--muted)]">{t(lang, "cr_per_round")}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-[11.5px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "cr_fee_note")}
        </p>
      </div>

      <div className="card">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 className="card-title">{t(lang, "cr_tee_h")}</h3>
          <span className="badge-pill font-mono tabular-nums" data-testid="tee-badge">
            {tee}
          </span>
        </div>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "cr_tee_note")}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, "cr_tee_h")}>
          {TEE_TIMES.map((tm) => {
            const active = tm === tee;
            return (
              <button
                key={tm}
                type="button"
                className={`chip-btn font-mono tabular-nums ${active ? "active" : ""}`}
                onClick={() => onSelectTee(tm)}
                aria-pressed={active}
                data-testid={`tee-${tm.replace(":", "")}`}
              >
                {tm}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card" data-testid="closed-day-check">
        <h3 className="card-title mb-2 flex items-center gap-2">
          <CalendarDays size={18} strokeWidth={2.2} className="text-[color:var(--brass)]" />
          {t(lang, "cr_check_h")}
        </h3>
        {!startDate ? (
          <p className="notice-soft">{t(lang, "cr_check_need_date")}</p>
        ) : conflicts.length === 0 ? (
          <div className="alert-ok" data-testid="conflict-ok">
            <CircleCheck size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
            <div>
              <div>{t(lang, "cr_check_ok")}</div>
              <div className="mt-1 font-normal opacity-80">
                {t(lang, "cr_check_golf_days", { n: nights + 1 })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {conflicts.map((cf, i) => {
              const date = formatLongDate(cf.date, lang);
              const msg =
                cf.kind === "closed"
                  ? t(lang, "cr_check_conflict_closed", { course: cf.course.name[lang], date })
                  : t(lang, "cr_check_conflict_weekend", { course: cf.course.name[lang], date });
              return (
                <div className="alert-danger" key={`${cf.courseId}-${cf.dateIso}`} data-testid={`conflict-alert-${i}`}>
                  <AlertTriangle size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
                  <span>{msg}</span>
                </div>
              );
            })}
            <p className="text-[12px] leading-relaxed text-[color:var(--muted)]">
              {t(lang, "cr_check_hint")} {t(lang, "cr_check_golf_days", { n: nights + 1 })}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
