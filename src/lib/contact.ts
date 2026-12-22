// ---------------------------------------------------------------------------
// PH Golf Tour — single editable contact & deposit config
//
// This is the ONLY file the owner needs to edit to replace the placeholder
// contact links and deposit percentage. Every value can also be supplied as
// a Vercel / `.env.local` environment variable (see `.env.example`) — the
// environment variable wins over the placeholder default below.
//
//   NEXT_PUBLIC_INQUIRY_EMAIL      default  hello@your-domain.example
//   NEXT_PUBLIC_KAKAO_URL          default  https://open.kakao.com/o/REPLACE_ME
//   NEXT_PUBLIC_WHATSAPP_NUMBER    default  639000000000  (digits only, country code first)
//   NEXT_PUBLIC_MESSENGER_URL      default  https://m.me/REPLACE_ME
//   NEXT_PUBLIC_DEPOSIT_PERCENT    default  20            (1–100)
//
// NEVER commit real personal email addresses or phone numbers here — this
// repository is public. Fill them in only as Vercel environment variables.
// ---------------------------------------------------------------------------

export const CONTACT_PLACEHOLDERS = {
  email: "hello@your-domain.example",
  kakaoUrl: "https://open.kakao.com/o/REPLACE_ME",
  whatsappNumber: "639000000000",
  messengerUrl: "https://m.me/REPLACE_ME",
} as const;

export const DEFAULT_DEPOSIT_PERCENT = 20;

function readEnv(value: string | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  return v ? v : fallback;
}

const email = readEnv(process.env.NEXT_PUBLIC_INQUIRY_EMAIL, CONTACT_PLACEHOLDERS.email);
const kakaoUrl = readEnv(process.env.NEXT_PUBLIC_KAKAO_URL, CONTACT_PLACEHOLDERS.kakaoUrl);
const whatsappNumber =
  readEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, CONTACT_PLACEHOLDERS.whatsappNumber).replace(/[^\d]/g, "") ||
  CONTACT_PLACEHOLDERS.whatsappNumber;
const messengerUrl = readEnv(process.env.NEXT_PUBLIC_MESSENGER_URL, CONTACT_PLACEHOLDERS.messengerUrl);

function readDepositPercent(value: string | undefined): number {
  const n = Number((value ?? "").trim());
  if (!Number.isFinite(n) || n <= 0 || n > 100) return DEFAULT_DEPOSIT_PERCENT;
  return Math.round(n);
}

const depositPercent = readDepositPercent(process.env.NEXT_PUBLIC_DEPOSIT_PERCENT);

export interface ContactConfig {
  /** Inquiry inbox (mailto: recipient). */
  email: string;
  /** KakaoTalk Open Chat URL. */
  kakaoUrl: string;
  /** WhatsApp number in international digits (no + or spaces), used by https://wa.me/<number>. */
  whatsappNumber: string;
  /** Facebook Messenger m.me URL. */
  messengerUrl: string;
  /** Booking deposit percentage of the group estimate (default 20). */
  depositPercent: number;
}

export const CONTACT: ContactConfig = {
  email,
  kakaoUrl,
  whatsappNumber,
  messengerUrl,
  depositPercent,
};

const PLACEHOLDER_PATTERN = /(your-domain\.example|REPLACE_ME|^639000000000$)/i;

/** True for any of the shipped placeholder contact values. */
export function isPlaceholderValue(value: string): boolean {
  return !value || PLACEHOLDER_PATTERN.test(value.trim());
}

/** True while any contact channel still points at the shipped placeholder. */
export function hasPlaceholderContact(cfg: ContactConfig = CONTACT): boolean {
  return (
    isPlaceholderValue(cfg.email) ||
    isPlaceholderValue(cfg.kakaoUrl) ||
    isPlaceholderValue(cfg.whatsappNumber) ||
    isPlaceholderValue(cfg.messengerUrl)
  );
}

/** `mailto:` link with an encoded subject and body. */
export function mailtoHref(subject: string, body: string, to: string = CONTACT.email): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** `https://wa.me/<number>?text=<encoded message>` */
export function whatsappHref(text: string, number: string = CONTACT.whatsappNumber): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
