import { HOTEL_TIERS, REGIONS } from "./data";
import {
  computeEstimate,
  findConflicts,
  formatDateRange,
  formatLongDate,
  formatMoney,
  parseIsoDate,
  resolveCourses,
} from "./estimate";
import type { Lang, PlanSnapshot } from "./types";

/**
 * Builds the shareable inquiry text (EN or KO) for travel agents / golf clubs.
 * Every line is fully localized; amounts use the snapshot's selected currency.
 */
export function buildSummary(lang: Lang, s: PlanSnapshot, ref?: string): string {
  const ko = lang === "ko";
  const region = REGIONS[s.region];
  const est = computeEstimate(region, {
    golfers: s.golfers,
    nights: s.nights,
    courseIds: s.selectedCourses[s.region] ?? [],
    hotelId: s.hotel[s.region] ?? "",
    diningPerNightUsd: s.diningPerNightUsd,
  });
  const fmt = (usd: number) => formatMoney(usd, s.currency);
  const usdNote = (usd: number) =>
    s.currency === "USD" ? "" : ko ? ` (약 ${formatMoney(usd, "USD")})` : ` (≈ ${formatMoney(usd, "USD")})`;

  const start = parseIsoDate(s.startDate);
  const favIds = s.favorites[s.region] ?? [];
  const favs = region.spots.filter((sp) => favIds.includes(sp.id));
  const conflicts = findConflicts(region, s.selectedCourses[s.region] ?? [], s.startDate, s.nights);
  const lines: string[] = [];

  lines.push(ko ? "PH GOLF TOUR — 여행 문의서" : "PH GOLF TOUR — TRIP INQUIRY");
  if (ref) lines.push(ko ? `문의 번호: ${ref}` : `Ref: ${ref}`);
  lines.push(ko ? `지역: ${region.title.ko}` : `Region: ${region.title.en}`);

  const tripBits = ko
    ? [
        start ? formatDateRange(start, s.nights, "ko") : "날짜 협의 가능",
        `${s.nights}박`,
        `${s.golfers}명`,
        `티오프 ${s.tee}`,
      ]
    : [
        start ? formatDateRange(start, s.nights, "en") : "dates flexible",
        `${s.nights} night(s)`,
        `${s.golfers} golfer(s)`,
        `tee-off ${s.tee}`,
      ];
  lines.push(ko ? `일정: ${tripBits.join(" · ")}` : `Trip: ${tripBits.join(" · ")}`);
  lines.push("");

  lines.push(ko ? "골프장 (라운드 예상가):" : "Courses (per-round est.):");
  est.courses.forEach((c, i) => {
    const name = ko ? c.name.ko : c.name.en;
    const warn = c.warn ? (ko ? c.warn.ko : c.warn.en) : "";
    const extra = warn ? (ko ? ` · ${warn}` : ` · ${warn}`) : "";
    lines.push(`  ${i + 1}. ${name} — ${fmt(c.feeUsd)}${extra}`);
  });

  if (conflicts.length) {
    const golfDays = ko ? `${s.nights + 1}일차` : `Day ${s.nights + 1}`;
    for (const cf of conflicts) {
      const name = ko ? cf.course.name.ko : cf.course.name.en;
      const date = formatLongDate(cf.date, lang);
      if (cf.kind === "closed") {
        lines.push(
          ko
            ? `  ⚠ 휴장일 알림: ${name} — ${date} 휴장 (2일차~${golfDays} 기준)`
            : `  ⚠ Closed-day alert: ${name} is closed on ${date} (Day 2–${golfDays})`
        );
      } else {
        lines.push(
          ko
            ? `  ⚠ 평일 전용: ${name} — ${date}은(는) 주말 (2일차~${golfDays} 기준)`
            : `  ⚠ Weekday-only: ${name} — ${date} falls on a weekend (Day 2–${golfDays})`
        );
      }
    }
  } else if (start) {
    lines.push(ko ? "  ✓ 휴장일 겹침 없음" : "  ✓ No closed-day conflicts");
  }
  lines.push("");

  const tier = HOTEL_TIERS[est.hotel.tier];
  lines.push(
    ko
      ? `호텔: ${est.hotel.name.ko} (${tier.ko}) — 1박 객실 ${fmt(est.roomNightUsd)} (2인 1실)`
      : `Hotel: ${est.hotel.name.en} (${tier.en}) — ${fmt(est.roomNightUsd)}/night room (twin share)`
  );

  lines.push(ko ? "저장한 맛집·나이트라이프:" : "Bookmarked dining & nightlife:");
  if (favs.length) {
    for (const sp of favs) {
      lines.push(ko ? `  • ${sp.name} (${sp.type.ko})` : `  • ${sp.name} (${sp.type.en})`);
    }
  } else {
    lines.push(ko ? "  (저장한 곳 없음)" : "  (none bookmarked)");
  }
  lines.push("");

  lines.push(
    ko
      ? `1인 예상 견적 (${s.currency}): ${fmt(est.perPersonUsd)}${usdNote(est.perPersonUsd)}`
      : `Estimate per golfer (${s.currency}): ${fmt(est.perPersonUsd)}${usdNote(est.perPersonUsd)}`
  );
  lines.push(ko ? `  · 항공 — 왕복 예상: ${fmt(est.flightsUsd)}` : `  · Flights — round-trip est.: ${fmt(est.flightsUsd)}`);
  lines.push(
    ko
      ? `  · 그린피 & 캐디 (${est.courses.length}라운드): ${fmt(est.golfUsd)}`
      : `  · Green fees & caddie (${est.courses.length} round(s)): ${fmt(est.golfUsd)}`
  );
  lines.push(
    ko
      ? `  · 호텔 — ${s.nights}박 2인 1실: ${fmt(est.hotelUsd)}`
      : `  · Hotel — ${s.nights} night(s) twin share: ${fmt(est.hotelUsd)}`
  );
  lines.push(ko ? `  · 전용 밴 이동: ${fmt(est.transfersUsd)}` : `  · Private van transfers: ${fmt(est.transfersUsd)}`);
  lines.push(
    ko
      ? `  · 식사·나이트라이프 예산 (${s.nights}박 × 1박 ${fmt(est.diningPerNightUsd)}): ${fmt(est.diningUsd)}`
      : `  · Dining & nightlife allowance (${s.nights} nights × ${fmt(est.diningPerNightUsd)}/night): ${fmt(est.diningUsd)}`
  );
  lines.push("");
  lines.push(
    ko
      ? `전체 합계 (${s.golfers}명): ${fmt(est.groupUsd)}${usdNote(est.groupUsd)}`
      : `Group total (${s.golfers} golfers): ${fmt(est.groupUsd)}${usdNote(est.groupUsd)}`
  );

  const note = s.note.trim();
  if (note) {
    lines.push("");
    lines.push(ko ? `메모: ${note}` : `Note: ${note}`);
  }
  lines.push("");
  lines.push(
    ko
      ? "2026년 공개 가이드 요금 기준 예상 견적입니다 (약 $1 = ₩1,420 = ₱58). 항공 운임·티오프·골프장 승인은 예약 시 확정됩니다."
      : "Rates are 2026 planning estimates (≈ $1 = ₩1,420 = ₱58). Airfare, tee-off times and club approvals are confirmed on booking."
  );
  return lines.join("\n");
}

/** Convenience for tests: names of the resolved courses for a snapshot region. */
export function snapshotCourseNames(s: PlanSnapshot): string[] {
  const region = REGIONS[s.region];
  return resolveCourses(region, s.selectedCourses[s.region] ?? []).map((c) => c.name.en);
}

export interface InquiryContact {
  name: string;
  contact: string;
  replyLang: Lang;
  note: string;
}

/**
 * Builds the pre-filled Direct Inquiry subject + body: the sender's contact
 * block followed by the full trip summary / cost breakdown in EN or 한국어.
 */
export function buildInquiryMessage(
  lang: Lang,
  s: PlanSnapshot,
  info: InquiryContact,
  ref?: string
): { subject: string; body: string } {
  const ko = lang === "ko";
  const region = REGIONS[s.region];
  const start = parseIsoDate(s.startDate);
  const trip = start
    ? formatDateRange(start, s.nights, lang)
    : ko
      ? "날짜 협의 가능"
      : "dates flexible";

  const header: string[] = [];
  header.push(ko ? "PH GOLF TOUR — 직접 문의" : "PH GOLF TOUR — DIRECT INQUIRY");
  if (ref) header.push(ko ? `문의 번호: ${ref}` : `Ref: ${ref}`);
  header.push(ko ? `이름: ${info.name.trim() || "-"}` : `Name: ${info.name.trim() || "-"}`);
  header.push(ko ? `연락처: ${info.contact.trim() || "-"}` : `Contact: ${info.contact.trim() || "-"}`);
  header.push(
    ko
      ? `희망 회신 언어: ${info.replyLang === "ko" ? "한국어" : "English"}`
      : `Preferred reply language: ${info.replyLang === "ko" ? "한국어" : "English"}`
  );
  if (info.note.trim()) {
    header.push(ko ? `문의 메모: ${info.note.trim()}` : `Inquiry note: ${info.note.trim()}`);
  }
  header.push("");

  const subject = ko
    ? `PH Golf Tour 문의 — ${region.title.ko} · ${trip} · ${s.golfers}명`
    : `PH Golf Tour inquiry — ${region.title.en} · ${trip} · ${s.golfers} golfer(s)`;
  return { subject, body: [...header, buildSummary(lang, s)].join("\n") };
}
