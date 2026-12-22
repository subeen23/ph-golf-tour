"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { REGIONS } from "@/lib/data";
import { copyText } from "@/lib/clipboard";
import {
  clamp,
  computeEstimate,
  DINING_MAX,
  DINING_MIN,
  GOLFERS_MAX,
  GOLFERS_MIN,
  makeInquiryRef,
  makeRef,
  NIGHTS_MAX,
  NIGHTS_MIN,
  resolveCourses,
} from "@/lib/estimate";
import { t } from "@/lib/i18n";
import { makePaymentRef } from "@/lib/payments";
import { defaultState, loadState, makeSavedPlan, saveState } from "@/lib/storage";
import { buildSummary } from "@/lib/summary";
import type {
  AppState,
  Currency,
  InquiryChannel,
  InquiryDraft,
  InquiryRecord,
  Lang,
  PaymentRecord,
  RegionId,
  SavedPlan,
  TabId,
  TeeTime,
} from "@/lib/types";
import CoursesPanel from "./CoursesPanel";
import EstimatorCard from "./EstimatorCard";
import FoodPanel from "./FoodPanel";
import ItineraryPanel from "./ItineraryPanel";
import { BottomNav, FactsBar, RegionStrip, SectionNav } from "./nav";
import OverviewPanel from "./OverviewPanel";
import QuotePanel from "./QuotePanel";
import StayPanel from "./StayPanel";
import { Crest } from "./ui";

interface ToastState {
  kind: "ok" | "err";
  key: string;
  vars?: Record<string, string | number>;
}

export default function App() {
  const [state, setState] = useState<AppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Load persisted state after mount (avoids SSR hydration mismatches).
  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  // Persist + keep <html lang> in sync with the language toggle.
  useEffect(() => {
    document.documentElement.lang = state.lang;
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  // Auto-dismiss toasts.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const patch = useCallback((p: Partial<AppState>) => {
    setState((s) => ({ ...s, ...p }));
  }, []);

  const lang = state.lang;
  const region = REGIONS[state.region];

  const scrollTop = () => {
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Switching the app language also switches the inquiry/copy language so the
  // saved summary always follows EN / 한국어 in one tap (it can still be
  // overridden afterwards from the “Inquiry language” toggle in Quote).
  const setLang = (l: Lang) => patch({ lang: l, summaryLang: l });
  const setRegion = (r: RegionId) => patch({ region: r });
  const setTab = (tab: TabId, doScroll = false) => {
    patch({ tab });
    if (doScroll) scrollTop();
  };

  const changeGolfers = (delta: number) =>
    setState((s) => ({ ...s, golfers: clamp(s.golfers + delta, GOLFERS_MIN, GOLFERS_MAX) }));
  const changeNights = (delta: number) =>
    setState((s) => ({ ...s, nights: clamp(s.nights + delta, NIGHTS_MIN, NIGHTS_MAX) }));
  const changeDining = (delta: number) =>
    setState((s) => ({
      ...s,
      diningPerNightUsd: clamp(s.diningPerNightUsd + delta, DINING_MIN, DINING_MAX),
    }));

  const toggleCourse = (courseId: string) => {
    setState((s) => {
      const reg = REGIONS[s.region];
      const current = resolveCourses(reg, s.selectedCourses[s.region] ?? []).map((c) => c.id);
      let next: string[];
      if (current.includes(courseId)) {
        if (current.length <= 1) return s; // keep at least one round
        next = current.filter((id) => id !== courseId);
      } else {
        next = [...current, courseId];
      }
      return { ...s, selectedCourses: { ...s.selectedCourses, [s.region]: next } };
    });
  };

  const selectTee = (tee: TeeTime) => patch({ tee });

  const selectHotel = (hotelId: string) =>
    setState((s) => ({ ...s, hotel: { ...s.hotel, [s.region]: hotelId } }));

  const toggleFavorite = (spotId: string) =>
    setState((s) => {
      const cur = s.favorites[s.region] ?? [];
      const next = cur.includes(spotId) ? cur.filter((id) => id !== spotId) : [...cur, spotId];
      return { ...s, favorites: { ...s.favorites, [s.region]: next } };
    });

  const est = computeEstimate(region, {
    golfers: state.golfers,
    nights: state.nights,
    courseIds: state.selectedCourses[state.region] ?? [],
    hotelId: state.hotel[state.region] ?? "",
    diningPerNightUsd: state.diningPerNightUsd,
  });

  const summaryText = useMemo(
    () => buildSummary(state.summaryLang, state),
    [state]
  );

  const handleCopySummary = async () => {
    const ok = await copyText(summaryText);
    setToast(ok ? { kind: "ok", key: "qt_copied" } : { kind: "err", key: "qt_copy_fail" });
  };

  const handleSavePlan = () => {
    const id = makeRef();
    const plan = makeSavedPlan(state, id);
    setState((s) => ({
      ...s,
      savedPlans: [plan, ...s.savedPlans].slice(0, 20),
      lastRef: id,
    }));
    setToast({ kind: "ok", key: "qt_saved_msg", vars: { ref: id } });
  };

  const handleCopySaved = async (plan: SavedPlan) => {
    const text = buildSummary(state.summaryLang, plan, plan.id);
    const ok = await copyText(text);
    setToast(ok ? { kind: "ok", key: "qt_copied" } : { kind: "err", key: "qt_copy_fail" });
  };

  const handleLoadPlan = (plan: SavedPlan) => {
    setState((s) => ({
      ...s,
      region: plan.region,
      golfers: plan.golfers,
      nights: plan.nights,
      currency: plan.currency,
      tee: plan.tee,
      startDate: plan.startDate,
      selectedCourses: plan.selectedCourses,
      hotel: plan.hotel,
      favorites: plan.favorites,
      diningPerNightUsd: plan.diningPerNightUsd,
      note: plan.note,
    }));
    setToast({ kind: "ok", key: "qt_loaded_msg", vars: { ref: plan.id } });
  };

  const handleDeletePlan = (id: string) => {
    setState((s) => ({
      ...s,
      savedPlans: s.savedPlans.filter((p) => p.id !== id),
      lastRef: s.lastRef === id ? null : s.lastRef,
    }));
  };

  const handleInquiryDraft = (p: Partial<InquiryDraft>) =>
    setState((s) => ({ ...s, inquiryDraft: { ...s.inquiryDraft, ...p } }));

  const handleCreateInquiry = ({ channel, draft }: { channel: InquiryChannel; draft: InquiryDraft }): string => {
    const id = makeInquiryRef();
    const record: InquiryRecord = {
      id,
      createdAt: new Date().toISOString(),
      name: draft.name.trim().slice(0, 80),
      contact: draft.contact.trim().slice(0, 120),
      replyLang: draft.replyLang,
      note: draft.note.trim().slice(0, 280),
      channel,
      region: state.region,
      golfers: state.golfers,
      nights: state.nights,
      currency: state.currency,
      summary: buildSummary(state.summaryLang, state),
    };
    setState((s) => ({ ...s, inquiries: [record, ...s.inquiries].slice(0, 20) }));
    return id;
  };

  const handleDeleteInquiry = (id: string) =>
    setState((s) => ({ ...s, inquiries: s.inquiries.filter((r) => r.id !== id) }));

  const handleCreatePayment = (input: Omit<PaymentRecord, "id" | "createdAt">): PaymentRecord => {
    const record: PaymentRecord = { ...input, id: makePaymentRef(), createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, payments: [record, ...s.payments].slice(0, 20) }));
    return record;
  };

  const handleDeletePayment = (id: string) =>
    setState((s) => ({ ...s, payments: s.payments.filter((r) => r.id !== id) }));

  const showSidebar = state.tab !== "overview" && state.tab !== "quote";

  return (
    <div
      className="min-h-screen pb-[calc(70px+env(safe-area-inset-bottom))] lg:pb-0"
      data-lang={state.lang}
      data-region={state.region}
      data-tab={state.tab}
    >
      {/* ---------- Hero ---------- */}
      <header className="relative overflow-hidden bg-[color:var(--fairway)] text-[#F8F4EA]">
        <img
          src={region.img}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
          data-testid="hero-img"
        />
        <div className="hero-shade absolute inset-0" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-5 px-4 pb-14 pt-[max(14px,env(safe-area-inset-top))] lg:gap-7 lg:px-8 lg:pb-16 lg:pt-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Crest size={34} />
              <div className="leading-tight">
                <div className="text-[13.5px] font-bold tracking-[0.14em]">PH GOLF TOUR</div>
                <div className="text-[10.5px] text-white/70 lg:text-[11px]">
                  {t(lang, "brand_tag")}
                </div>
              </div>
            </div>

            <div
              className="inline-flex rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur"
              role="group"
              aria-label={t(lang, "lang_aria")}
              data-testid="lang-toggle"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`min-h-[36px] rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                  lang === "en" ? "bg-[#F8F4EA] text-[#123B2A]" : "text-white/85"
                }`}
                data-testid="lang-en"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("ko")}
                aria-pressed={lang === "ko"}
                className={`min-h-[36px] rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                  lang === "ko" ? "bg-[#F8F4EA] text-[#123B2A]" : "text-white/85"
                }`}
                data-testid="lang-ko"
              >
                한국어
              </button>
            </div>
          </div>

          <div className="max-w-2xl">
            <div className="mb-1 text-[10.5px] font-semibold tracking-[0.16em] text-[color:var(--brass-bright)]">
              {t(lang, "hero_eyebrow")}
            </div>
            <h1
              className="font-display text-[28px] font-bold leading-tight lg:text-[38px]"
              data-testid="hero-title"
            >
              {region.title[lang]}
            </h1>
            <p
              className="mt-1 text-[13.5px] leading-relaxed text-[#F8F4EA]/85 lg:text-[15px]"
              data-testid="hero-sub"
            >
              {region.sub[lang]}
            </p>
          </div>
        </div>
      </header>

      {/* ---------- Main ---------- */}
      <main className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-4 lg:px-8">
        <RegionStrip lang={lang} region={state.region} onSelect={setRegion} />
        <FactsBar lang={lang} region={state.region} tee={state.tee} />
        <SectionNav lang={lang} tab={state.tab} onSelect={(tab) => setTab(tab, true)} />

        <div
          className={`mt-1 grid grid-cols-1 gap-4 lg:gap-6 ${
            showSidebar ? "lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start" : ""
          }`}
        >
          <div className="min-w-0" key={`${state.tab}-${state.region}`}>
            {state.tab === "overview" && (
              <OverviewPanel
                lang={lang}
                activeRegion={state.region}
                currency={state.currency}
                onRegionSelect={(id, top) => {
                  setRegion(id);
                  if (top) scrollTop();
                }}
                onTab={(tab, top) => {
                  setTab(tab);
                  if (top) scrollTop();
                }}
              />
            )}
            {state.tab === "itinerary" && (
              <ItineraryPanel
                lang={lang}
                region={state.region}
                nights={state.nights}
                golfers={state.golfers}
                tee={state.tee}
                currency={state.currency}
                selectedCourseIds={state.selectedCourses[state.region] ?? []}
                onTab={(tab, top) => {
                  setTab(tab);
                  if (top) scrollTop();
                }}
              />
            )}
            {state.tab === "courses" && (
              <CoursesPanel
                lang={lang}
                region={state.region}
                currency={state.currency}
                selectedCourseIds={state.selectedCourses[state.region] ?? []}
                tee={state.tee}
                startDate={state.startDate}
                nights={state.nights}
                onToggleCourse={toggleCourse}
                onSelectTee={selectTee}
              />
            )}
            {state.tab === "stay" && (
              <StayPanel
                lang={lang}
                region={state.region}
                currency={state.currency}
                nights={state.nights}
                hotelId={state.hotel[state.region] ?? ""}
                onSelectHotel={selectHotel}
              />
            )}
            {state.tab === "food" && (
              <FoodPanel
                lang={lang}
                region={state.region}
                favoriteIds={state.favorites[state.region] ?? []}
                onToggleFavorite={toggleFavorite}
              />
            )}
            {state.tab === "quote" && (
              <QuotePanel
                lang={lang}
                state={state}
                est={est}
                summaryText={summaryText}
                onGolfers={changeGolfers}
                onNights={changeNights}
                onDining={changeDining}
                onCurrency={(c: Currency) => patch({ currency: c })}
                onStartDate={(iso: string) => patch({ startDate: iso })}
                onNote={(value: string) => patch({ note: value.slice(0, 280) })}
                onSummaryLang={(l: Lang) => patch({ summaryLang: l })}
                onCopySummary={handleCopySummary}
                onSavePlan={handleSavePlan}
                onCopySaved={handleCopySaved}
                onLoadPlan={handleLoadPlan}
                onDeletePlan={handleDeletePlan}
                onInquiryDraft={handleInquiryDraft}
                onCreateInquiry={handleCreateInquiry}
                onDeleteInquiry={handleDeleteInquiry}
                onCreatePayment={handleCreatePayment}
                onDeletePayment={handleDeletePayment}
              />
            )}
          </div>

          {showSidebar && (
            <div className="hidden lg:sticky lg:top-[70px] lg:block">
              <EstimatorCard
                lang={lang}
                golfers={state.golfers}
                nights={state.nights}
                currency={state.currency}
                est={est}
                onGolfers={changeGolfers}
                onNights={changeNights}
                onCurrency={(c) => patch({ currency: c })}
                onOpenQuote={() => setTab("quote", true)}
              />
            </div>
          )}
        </div>

        <footer className="mt-10 border-t border-[color:var(--line)] py-6 text-center text-[11.5px] leading-relaxed text-[color:var(--muted)]">
          <p>{t(lang, "footer_line")}</p>
          <p className="mt-1">{t(lang, "footer_offline")}</p>
        </footer>
      </main>

      {/* ---------- Toast ---------- */}
      {toast && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-[86px] z-50 flex justify-center px-4 lg:bottom-6"
          role="status"
          aria-live="polite"
          data-testid="toast"
        >
          <div
            className={`${
              toast.kind === "ok" ? "alert-ok" : "alert-danger"
            } max-w-md shadow-lift`}
          >
            {t(lang, toast.key, toast.vars)}
          </div>
        </div>
      )}

      {/* ---------- Mobile bottom nav ---------- */}
      <BottomNav lang={lang} tab={state.tab} onSelect={(tab) => setTab(tab, true)} />
    </div>
  );
}
