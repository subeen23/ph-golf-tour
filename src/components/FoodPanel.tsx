"use client";

import { Bookmark, BookmarkCheck, UtensilsCrossed } from "lucide-react";
import { REGIONS } from "@/lib/data";
import { t } from "@/lib/i18n";
import type { Lang, RegionId } from "@/lib/types";

interface Props {
  lang: Lang;
  region: RegionId;
  favoriteIds: string[];
  onToggleFavorite: (spotId: string) => void;
}

export default function FoodPanel({ lang, region, favoriteIds, onToggleFavorite }: Props) {
  const reg = REGIONS[region];
  const favCount = reg.spots.filter((s) => favoriteIds.includes(s.id)).length;

  return (
    <section className="animate-fade-up space-y-4" data-testid="panel-food">
      <div className="card">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="card-title flex items-center gap-2" data-testid="food-heading">
            <UtensilsCrossed size={18} strokeWidth={2.2} className="text-[color:var(--brass)]" />
            {t(lang, "fd_h")}
          </h2>
          {favCount > 0 && (
            <span className="badge-pill" data-testid="food-fav-count">
              {t(lang, "fd_count", { n: favCount })}
            </span>
          )}
        </div>
        <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">{t(lang, "fd_hint")}</p>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {reg.spots.map((sp) => {
            const fav = favoriteIds.includes(sp.id);
            return (
              <article key={sp.id} className="spot-item" data-testid={`spot-${sp.id}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="pt-1 text-[11px] font-bold uppercase tracking-wide text-[color:var(--brass)]">
                    {sp.type[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(sp.id)}
                    aria-pressed={fav}
                    aria-label={`${fav ? t(lang, "fd_bookmarked") : t(lang, "fd_bookmark")}: ${sp.name}`}
                    className={`inline-flex flex-none items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11.5px] font-bold transition-colors ${
                      fav
                        ? "border-[color:var(--brass)] bg-[color:var(--brass-soft)] text-[color:var(--ink)]"
                        : "border-[color:var(--line)] bg-[color:var(--paper)] text-[color:var(--muted)]"
                    }`}
                    data-testid={`fav-${sp.id}`}
                  >
                    {fav ? (
                      <BookmarkCheck size={13} strokeWidth={2.4} />
                    ) : (
                      <Bookmark size={13} strokeWidth={2.4} />
                    )}
                    {fav ? t(lang, "fd_bookmarked") : t(lang, "fd_bookmark")}
                  </button>
                </div>
                <h3 className="text-[14.5px] font-bold leading-snug">{sp.name}</h3>
                <p className="text-[12.5px] leading-relaxed text-[color:var(--muted)]">{sp.desc[lang]}</p>
              </article>
            );
          })}
        </div>
      </div>

      <p className="notice-soft">{t(lang, "fd_allowance_note")}</p>
    </section>
  );
}
