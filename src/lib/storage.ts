import { DEFAULT_SELECTIONS, REGIONS, REGION_ORDER, TEE_TIMES, TAB_ORDER } from "./data";
import {
  clamp,
  DINING_MAX,
  DINING_MIN,
  DINING_STEP,
  GOLFERS_MAX,
  GOLFERS_MIN,
  NIGHTS_MAX,
  NIGHTS_MIN,
  parseIsoDate,
} from "./estimate";
import type {
  AppState,
  Currency,
  Lang,
  PlanSnapshot,
  RegionId,
  SavedPlan,
  TabId,
  TeeTime,
} from "./types";

export const STORAGE_KEY = "pgt.v1.state";
const MAX_SAVED_PLANS = 20;

export function defaultState(): AppState {
  const selectedCourses = {} as Record<RegionId, string[]>;
  const hotel = {} as Record<RegionId, string>;
  const favorites = {} as Record<RegionId, string[]>;
  for (const id of REGION_ORDER) {
    selectedCourses[id] = [...DEFAULT_SELECTIONS[id].courses];
    hotel[id] = DEFAULT_SELECTIONS[id].hotel;
    favorites[id] = [];
  }
  return {
    lang: "en",
    tab: "overview",
    summaryLang: "en",
    region: "tagaytay",
    golfers: 4,
    nights: 3,
    currency: "USD",
    tee: "07:30",
    startDate: "",
    selectedCourses,
    hotel,
    favorites,
    diningPerNightUsd: 45,
    note: "",
    savedPlans: [],
    lastRef: null,
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function asLang(v: unknown, fallback: Lang): Lang {
  return v === "en" || v === "ko" ? v : fallback;
}

function asRegion(v: unknown, fallback: RegionId): RegionId {
  return v === "clark" || v === "tagaytay" || v === "cebu" ? v : fallback;
}

function asTab(v: unknown, fallback: TabId): TabId {
  return typeof v === "string" && (TAB_ORDER as string[]).includes(v) ? (v as TabId) : fallback;
}

function asCurrency(v: unknown, fallback: Currency): Currency {
  return v === "USD" || v === "KRW" || v === "PHP" ? v : fallback;
}

function asTee(v: unknown, fallback: TeeTime): TeeTime {
  return typeof v === "string" && (TEE_TIMES as string[]).includes(v) ? (v as TeeTime) : fallback;
}

function asNum(v: unknown, fallback: number, min: number, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return clamp(n, min, max);
}

function asStartDate(v: unknown): string {
  if (typeof v !== "string" || !v) return "";
  const d = parseIsoDate(v);
  return d ? v : "";
}

function sanitizeCourses(regionId: RegionId, v: unknown, fallback: string[]): string[] {
  const region = REGIONS[regionId];
  if (!Array.isArray(v)) return fallback;
  const valid = v.filter(
    (x): x is string => typeof x === "string" && region.courses.some((c) => c.id === x)
  );
  const unique = Array.from(new Set(valid));
  return unique.length ? unique : fallback;
}

function sanitizeHotel(regionId: RegionId, v: unknown, fallback: string): string {
  const region = REGIONS[regionId];
  return typeof v === "string" && region.hotels.some((h) => h.id === v) ? v : fallback;
}

function sanitizeFavorites(regionId: RegionId, v: unknown): string[] {
  const region = REGIONS[regionId];
  if (!Array.isArray(v)) return [];
  return Array.from(
    new Set(v.filter((x): x is string => typeof x === "string" && region.spots.some((s) => s.id === x)))
  );
}

function sanitizeSnapshot(raw: Record<string, unknown>): PlanSnapshot {
  const base = defaultState();
  const region = asRegion(raw.region, base.region);
  const selectedCourses = {} as Record<RegionId, string[]>;
  const hotel = {} as Record<RegionId, string>;
  const favorites = {} as Record<RegionId, string[]>;
  const rawCourses = isRecord(raw.selectedCourses) ? raw.selectedCourses : {};
  const rawHotel = isRecord(raw.hotel) ? raw.hotel : {};
  const rawFavs = isRecord(raw.favorites) ? raw.favorites : {};
  for (const id of REGION_ORDER) {
    selectedCourses[id] = sanitizeCourses(id, rawCourses[id], base.selectedCourses[id]);
    hotel[id] = sanitizeHotel(id, rawHotel[id], base.hotel[id]);
    favorites[id] = sanitizeFavorites(id, rawFavs[id]);
  }
  const diningRaw = asNum(raw.diningPerNightUsd, base.diningPerNightUsd, DINING_MIN, DINING_MAX);
  return {
    region,
    golfers: Math.round(asNum(raw.golfers, base.golfers, GOLFERS_MIN, GOLFERS_MAX)),
    nights: Math.round(asNum(raw.nights, base.nights, NIGHTS_MIN, NIGHTS_MAX)),
    currency: asCurrency(raw.currency, base.currency),
    tee: asTee(raw.tee, base.tee),
    startDate: asStartDate(raw.startDate),
    selectedCourses,
    hotel,
    favorites,
    diningPerNightUsd: Math.round(diningRaw / DINING_STEP) * DINING_STEP,
    note: typeof raw.note === "string" ? raw.note.slice(0, 280) : "",
  };
}

function sanitizeSavedPlan(raw: unknown): SavedPlan | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === "string" ? raw.id : "";
  const createdAt = typeof raw.createdAt === "string" ? raw.createdAt : "";
  if (!id || !createdAt) return null;
  const snap = sanitizeSnapshot(raw);
  return {
    ...snap,
    id,
    createdAt,
    savedLang: asLang(raw.savedLang, "en"),
  };
}

export function loadState(): AppState {
  const base = defaultState();
  if (typeof window === "undefined") return base;
  let raw: unknown = null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) raw = JSON.parse(stored);
  } catch {
    return base;
  }
  if (!isRecord(raw)) return base;

  const snap = sanitizeSnapshot(raw);
  const savedPlans = Array.isArray(raw.savedPlans)
    ? raw.savedPlans
        .map(sanitizeSavedPlan)
        .filter((p): p is SavedPlan => p !== null)
        .slice(0, MAX_SAVED_PLANS)
    : [];

  return {
    ...snap,
    lang: asLang(raw.lang, base.lang),
    tab: asTab(raw.tab, base.tab),
    summaryLang: asLang(raw.summaryLang, base.summaryLang),
    savedPlans,
    lastRef: typeof raw.lastRef === "string" ? raw.lastRef : null,
  };
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed: AppState = {
      ...state,
      savedPlans: state.savedPlans.slice(0, MAX_SAVED_PLANS),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage full or blocked — the app stays fully usable in memory.
  }
}

export function makeSavedPlan(state: AppState, id: string): SavedPlan {
  const { lang, tab, summaryLang, savedPlans, lastRef, ...snapshot } = state;
  void lang;
  void tab;
  void summaryLang;
  void savedPlans;
  void lastRef;
  return {
    ...snapshot,
    id,
    createdAt: new Date().toISOString(),
    savedLang: state.lang,
  };
}
