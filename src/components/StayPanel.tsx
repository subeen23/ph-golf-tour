"use client";

import { Check, Hotel as HotelIcon, Plane } from "lucide-react";
import { HOTEL_TIERS, REGIONS } from "@/lib/data";
import { formatMoney, resolveHotel } from "@/lib/estimate";
import { t } from "@/lib/i18n";
import type { Currency, Lang, RegionId } from "@/lib/types";

interface Props {
  lang: Lang;
  region: RegionId;
  currency: Currency;
  nights: number;
  hotelId: string;
  onSelectHotel: (id: string) => void;
}

export default function StayPanel({ lang, region, currency, nights, hotelId, onSelectHotel }: Props) {
  const reg = REGIONS[region];
  const selected = resolveHotel(reg, hotelId);

  return (
    <section className="animate-fade-up space-y-4" data-testid="panel-stay">
      <div className="card">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 className="card-title flex items-center gap-2" data-testid="flights-heading">
            <Plane size={18} strokeWidth={2.2} className="text-[color:var(--brass)]" />
            {t(lang, "st_flights_h")}
          </h2>
          <span className="badge-pill">{reg.flightShort[lang]}</span>
        </div>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "st_flights_sub")}
        </p>
        <div className="flex flex-col gap-2.5">
          {reg.flights.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--linen)] px-3.5 py-3"
              data-testid={`flight-${i}`}
            >
              <span className="tag mb-1.5">{f.tag[lang]}</span>
              <div className="text-[13px] leading-relaxed">{f.text[lang]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="card-title flex items-center gap-2" data-testid="hotels-heading">
            <HotelIcon size={18} strokeWidth={2.2} className="text-[color:var(--brass)]" />
            {t(lang, "st_hotel_h")}
          </h2>
          <span className="badge-pill font-mono tabular-nums">
            {t(lang, "unit_nights", { n: nights })}
          </span>
        </div>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">
          {t(lang, "st_hotel_sub")}
        </p>

        <div className="flex flex-col gap-2.5" role="group" aria-label={t(lang, "st_hotel_h")}>
          {reg.hotels.map((h) => {
            const sel = h.id === selected.id;
            return (
              <button
                key={h.id}
                type="button"
                className={`option-row ${sel ? "selected" : ""}`}
                onClick={() => onSelectHotel(h.id)}
                aria-pressed={sel}
                data-testid={`hotel-${h.id}`}
              >
                <div className="min-w-0 flex-1">
                  <span className="tag mb-1.5 border-[color:var(--brass)] bg-[color:var(--brass-soft)]">
                    {HOTEL_TIERS[h.tier][lang]}
                  </span>
                  <div className="text-[14.5px] font-bold leading-snug">{h.name[lang]}</div>
                  <div className="mt-0.5 text-[12.5px] leading-relaxed text-[color:var(--muted)]">
                    {h.meta[lang]}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[color:var(--muted)]">
                    {t(lang, "st_per_person_night", { price: formatMoney(h.nightUsd / 2, currency) })}
                  </div>
                </div>
                <div className="flex flex-none flex-col items-end gap-2">
                  <div className="check-dot" aria-hidden="true">
                    {sel && <Check size={13} strokeWidth={3.2} />}
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[15px] font-bold tabular-nums">
                      {formatMoney(h.nightUsd, currency)}
                    </div>
                    <div className="max-w-[110px] text-[10.5px] leading-tight text-[color:var(--muted)]">
                      {t(lang, "st_per_night")}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
