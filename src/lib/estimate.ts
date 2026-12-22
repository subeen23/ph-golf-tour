import type { Course, Currency, Hotel, Lang, Region } from "./types";

export const FX: Record<Currency, number> = { USD: 1, KRW: 1420, PHP: 58 };

export const SYMBOL: Record<Currency, string> = { USD: "$", KRW: "₩", PHP: "₱" };

/** Flat private-van transfer allowance per golfer (airport ↔ hotel ↔ courses). */
export const TRANSFER_USD = 75;

/** Default per-person, per-night dining & nightlife allowance (adjustable). */
export const DEFAULT_DINING_USD = 45;

export const GOLFERS_MIN = 1;
export const GOLFERS_MAX = 8;
export const NIGHTS_MIN = 2;
export const NIGHTS_MAX = 10;
export const DINING_MIN = 0;
export const DINING_MAX = 200;
export const DINING_STEP = 5;

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function formatMoney(usd: number, currency: Currency): string {
  const value = Math.round(usd * FX[currency]);
  return `${SYMBOL[currency]}${value.toLocaleString("en-US")}`;
}

export function resolveCourses(region: Region, courseIds: string[]): Course[] {
  const valid = region.courses.filter((c) => courseIds.includes(c.id));
  return valid.length ? valid : [region.courses[0]];
}

export function resolveHotel(region: Region, hotelId: string): Hotel {
  return region.hotels.find((h) => h.id === hotelId) ?? region.hotels[0];
}

export interface EstimateInput {
  golfers: number;
  nights: number;
  courseIds: string[];
  hotelId: string;
  diningPerNightUsd: number;
}

export interface Estimate {
  courses: Course[];
  hotel: Hotel;
  nights: number;
  golfers: number;
  flightsUsd: number;
  golfUsd: number;
  /** Per-golfer share of the hotel (twin share). */
  hotelUsd: number;
  transfersUsd: number;
  diningUsd: number;
  perPersonUsd: number;
  groupUsd: number;
  /** Room rate per night (for two sharing). */
  roomNightUsd: number;
  diningPerNightUsd: number;
}

export function computeEstimate(region: Region, input: EstimateInput): Estimate {
  const courses = resolveCourses(region, input.courseIds);
  const hotel = resolveHotel(region, input.hotelId);
  const flightsUsd = region.flightBaseUsd;
  const golfUsd = courses.reduce((sum, c) => sum + c.feeUsd, 0);
  const hotelUsd = (hotel.nightUsd * input.nights) / 2; // twin share
  const transfersUsd = TRANSFER_USD;
  const diningUsd = input.diningPerNightUsd * input.nights;
  const perPersonUsd = flightsUsd + golfUsd + hotelUsd + transfersUsd + diningUsd;
  return {
    courses,
    hotel,
    nights: input.nights,
    golfers: input.golfers,
    flightsUsd,
    golfUsd,
    hotelUsd,
    transfersUsd,
    diningUsd,
    perPersonUsd,
    groupUsd: perPersonUsd * input.golfers,
    roomNightUsd: hotel.nightUsd,
    diningPerNightUsd: input.diningPerNightUsd,
  };
}

/**
 * "3N4D from" headline budget used on the region hub: round-trip flight,
 * 2 rounds at the two most affordable courses, 3 nights at the lowest-priced
 * hotel (twin share), private van and the default dining allowance.
 */
export function startingBudgetUsd(region: Region, nights = 3): number {
  const cheapestCourses = [...region.courses].sort((a, b) => a.feeUsd - b.feeUsd).slice(0, 2);
  const cheapestHotel = [...region.hotels].sort((a, b) => a.nightUsd - b.nightUsd)[0];
  const golf = cheapestCourses.reduce((sum, c) => sum + c.feeUsd, 0);
  return (
    region.flightBaseUsd +
    golf +
    (cheapestHotel.nightUsd * nights) / 2 +
    TRANSFER_USD +
    DEFAULT_DINING_USD * nights
  );
}

/* -------------------------------------------------------------------------- */
/* Dates — all local-noon Date objects so time zones never shift a day.       */
/* -------------------------------------------------------------------------- */

const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EN_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const KO_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
  if (Number.isNaN(d.getTime()) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) {
    return null;
  }
  return d;
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
  copy.setDate(copy.getDate() + n);
  return copy;
}

export function weekdayLabel(d: Date, lang: Lang): string {
  const wd = d.getDay();
  return lang === "ko" ? KO_WEEKDAYS[wd] : EN_WEEKDAYS[wd];
}

export function formatLongDate(d: Date, lang: Lang): string {
  const wk = weekdayLabel(d, lang);
  if (lang === "ko") return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일(${wk})`;
  return `${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} (${wk})`;
}

/** e.g. "Jan 21–24, 2027 (Thu–Sun)" / "2027년 1월 21일(목) ~ 24일(일)" */
export function formatDateRange(start: Date, nights: number, lang: Lang): string {
  const end = addDays(start, nights);
  const w1 = weekdayLabel(start, lang);
  const w2 = weekdayLabel(end, lang);
  if (lang === "ko") {
    const a = `${start.getFullYear()}년 ${start.getMonth() + 1}월 ${start.getDate()}일(${w1})`;
    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
      return `${a} ~ ${end.getDate()}일(${w2})`;
    }
    if (start.getFullYear() === end.getFullYear()) {
      return `${a} ~ ${end.getMonth() + 1}월 ${end.getDate()}일(${w2})`;
    }
    return `${a} ~ ${end.getFullYear()}년 ${end.getMonth() + 1}월 ${end.getDate()}일(${w2})`;
  }
  const m1 = EN_MONTHS[start.getMonth()];
  const m2 = EN_MONTHS[end.getMonth()];
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
    return `${m1} ${start.getDate()}–${end.getDate()}, ${start.getFullYear()} (${w1}–${w2})`;
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${m1} ${start.getDate()} – ${m2} ${end.getDate()}, ${start.getFullYear()} (${w1}–${w2})`;
  }
  return `${m1} ${start.getDate()}, ${start.getFullYear()} – ${m2} ${end.getDate()}, ${end.getFullYear()} (${w1}–${w2})`;
}

export function formatDateTime(isoTimestamp: string, lang: Lang): string {
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  if (lang === "ko") {
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${hh}:${mm}`;
  }
  return `${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} ${hh}:${mm}`;
}

export interface Conflict {
  courseId: string;
  course: Course;
  date: Date;
  dateIso: string;
  kind: "closed" | "weekend";
}

/**
 * Checks the golf days of the trip (Day 2 → final day; arrival day is a
 * travel/check-in day in every region) against each selected course's closed
 * days and weekday-only guest rules.
 */
export function findConflicts(
  region: Region,
  courseIds: string[],
  startIso: string,
  nights: number
): Conflict[] {
  const start = parseIsoDate(startIso);
  if (!start) return [];
  const courses = resolveCourses(region, courseIds);
  const golfDays: Date[] = [];
  for (let i = 1; i <= nights; i++) golfDays.push(addDays(start, i));
  const out: Conflict[] = [];
  for (const course of courses) {
    for (const d of golfDays) {
      const wd = d.getDay();
      if (course.closedDays?.includes(wd)) {
        out.push({ courseId: course.id, course, date: d, dateIso: toIsoDate(d), kind: "closed" });
      } else if (course.weekdayOnly && (wd === 0 || wd === 6)) {
        out.push({ courseId: course.id, course, date: d, dateIso: toIsoDate(d), kind: "weekend" });
      }
    }
  }
  return out;
}

/** Local demo reference, e.g. PGT-20261220-4K7Q. */
export function makeRef(now: Date = new Date()): string {
  return makeDatedRef("PGT", now);
}

/** Local demo inquiry reference, e.g. INQ-20261223-8HTR. */
export function makeInquiryRef(now: Date = new Date()): string {
  return makeDatedRef("INQ", now);
}

function makeDatedRef(prefix: string, now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return `${prefix}-${y}${m}${d}-${suffix}`;
}
