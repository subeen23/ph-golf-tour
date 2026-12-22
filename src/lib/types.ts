export type Lang = "en" | "ko";
export type RegionId = "clark" | "tagaytay" | "cebu";
export type Currency = "USD" | "KRW" | "PHP";
export type TabId = "overview" | "itinerary" | "courses" | "stay" | "food" | "quote";
export type TeeTime = "06:30" | "07:00" | "07:30" | "08:00";

export interface Localized {
  en: string;
  ko: string;
}

export type HotelTier = "luxury5" | "comfort4" | "city5" | "resort5";
export type SpotKind = "dining" | "nightlife";

/* ---------- Inquiry & payments (sandbox) ---------- */
export type InquiryChannel = "email" | "kakao" | "whatsapp" | "messenger" | "demo";
export type PaymentProviderId = "portone" | "paymongo" | "xendit" | "stripe" | "paypal";
export type PaymentMethodId =
  | "card_kr"
  | "kakaopay"
  | "naverpay"
  | "tosspay"
  | "gcash"
  | "maya"
  | "qrph"
  | "card_intl"
  | "paypal"
  | "apple_google_pay";
export type PaymentTerm = "deposit" | "full";
export type PaymentMode = "sandbox" | "live";

export interface InquiryDraft {
  name: string;
  contact: string;
  replyLang: Lang;
  note: string;
}

export interface InquiryRecord {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  replyLang: Lang;
  note: string;
  channel: InquiryChannel;
  region: RegionId;
  golfers: number;
  nights: number;
  currency: Currency;
  summary: string;
}

export interface PaymentRecord {
  id: string;
  createdAt: string;
  region: RegionId;
  golfers: number;
  nights: number;
  currency: Currency;
  method: PaymentMethodId;
  provider: PaymentProviderId;
  term: PaymentTerm;
  percent: number;
  /** Charge in the payment currency (major units). */
  amount: number;
  /** USD-equivalent of the charge. */
  amountUsd: number;
  groupTotalUsd: number;
  fxKrwPerUsd: number;
  fxPhpPerUsd: number;
  mode: PaymentMode;
  providerTxId: string;
}

export interface Course {
  id: string;
  feeUsd: number;
  name: Localized;
  meta: Localized;
  /** Static closed-day / booking warning from the 2026 guide. */
  warn?: Localized;
  /** Weekdays the course is closed (0 = Sunday … 6 = Saturday). */
  closedDays?: number[];
  /** Guest rounds only accepted on weekdays (Sat/Sun excluded). */
  weekdayOnly?: boolean;
}

export interface Hotel {
  id: string;
  nightUsd: number;
  tier: HotelTier;
  name: Localized;
  meta: Localized;
}

export interface Spot {
  id: string;
  kind: SpotKind;
  type: Localized;
  name: string;
  desc: Localized;
}

export interface FlightOption {
  tag: Localized;
  text: Localized;
}

export interface ItineraryDay {
  d: Localized;
  t: Localized;
  x: Localized;
}

export interface Region {
  id: RegionId;
  img: string;
  flightBaseUsd: number;
  /** Editorial guide score (0–5) shown on the booking cards. */
  rating: number;
  title: Localized;
  /** Short label for the region strip. */
  short: Localized;
  shortSub: Localized;
  sub: Localized;
  blurb: Localized;
  tags: Localized[];
  flightShort: Localized;
  bestDays: Localized;
  flights: FlightOption[];
  itinerary: ItineraryDay[];
  courses: Course[];
  hotels: Hotel[];
  spots: Spot[];
}

export interface PlanSnapshot {
  region: RegionId;
  golfers: number;
  nights: number;
  currency: Currency;
  tee: TeeTime;
  startDate: string;
  selectedCourses: Record<RegionId, string[]>;
  hotel: Record<RegionId, string>;
  favorites: Record<RegionId, string[]>;
  diningPerNightUsd: number;
  note: string;
}

export interface SavedPlan extends PlanSnapshot {
  id: string;
  createdAt: string;
  savedLang: Lang;
}

export interface AppState extends PlanSnapshot {
  lang: Lang;
  tab: TabId;
  summaryLang: Lang;
  /** Regions the user hearted on the trip cards (device-local). */
  savedRegions: RegionId[];
  savedPlans: SavedPlan[];
  /** Set after a save/copy so the UI can confirm the demo action. */
  lastRef: string | null;
  /** Direct-inquiry form draft + saved demo records (localStorage only). */
  inquiryDraft: InquiryDraft;
  inquiries: InquiryRecord[];
  payments: PaymentRecord[];
}
