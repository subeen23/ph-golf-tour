# ⛳ PH Golf Tour

A standalone, installable Philippines golf-tour planner for **Clark / Angeles**, **Tagaytay / Manila** and **Cebu** — built with Next.js 14, TypeScript and Tailwind CSS, packaged as a Capacitor 6 Android APK and an iOS/Android PWA. Fully bilingual (**English / 한국어**) and fully offline-capable: no backend, no live bookings.

**English** · [한국어](#한국어)

---

## English

### What it does

- **Region hub** — side-by-side comparison of all three regions with hero photos, vibe tags, nonstop flight time from ICN, best days, and a rough 3N4D starting budget per golfer.
- **Itinerary** — a ready-made 3N4D day-by-day plan (arrival, morning tee-off, lunch/recovery, sunset dinner, nightlife, departure) for each region; selected rounds and tee-off time are summarised on the same screen.
- **Golf & Tee-Off** — pick multiple courses per region, see published 2026 green-fee notes and closed-day warnings (Midlands → Monday, Highlands & Splendido → Tuesday, Cebu Country Club → weekdays only), choose a preferred tee-off slot (`06:30` / `07:00` / `07:30` / `08:00`) and adjust golfers (1–8).
- **Closed-day check** — enter a trip start date and the app checks every golf day of the trip against the selected courses' closed weekdays and weekday-only rules.
- **Flights & Hotel** — nonstop ICN flight options (Clark / Manila / Cebu), recent fare references, and a hotel tier picker (Luxury 5★, Comfort 4★, City 5★, Beach resort 5★) with transparent nightly room rates (twin share).
- **Food & Night** — curated restaurants, rooftop bars and nightlife spots per region with bookmarking; bookmarked picks flow into the inquiry summary.
- **Quote & Trip Estimator** — live per-golfer breakdown: flights, green fees & caddie per selected course, hotel (nights × room ÷ 2), private van transfers, and an adjustable dining & nightlife allowance. Converted live across **USD / KRW / PHP** (≈ $1 = ₩1,420 = ₱58).
- **Save & Share** — **Copy Inquiry Summary** produces a ready-to-send text for a travel agent or golf club in **English or 한국어**; **Save Trip Plan** stores a snapshot on-device with a local demo reference (`PGT-YYYYMMDD-XXXX`); saved plans can be copied, loaded back into the planner, or deleted. All clearly labelled as a local demo — nothing is sent and no booking is made.
- **Direct Inquiry** — a form inside the Quote tab (Name, Contact, Preferred reply language EN/한국어, optional note) with one-tap **Email** (`mailto:` pre-filled subject + full trip summary), **KakaoTalk Open Chat** (copies the summary and opens the link), **WhatsApp** (`https://wa.me/...?text=...`), **Messenger** (copies + opens), and **Save Inquiry Request (Demo)** which records a local `INQ-YYYYMMDD-XXXX` reference. A subtle badge marks the contact links as placeholders until the owner edits `src/lib/contact.ts` or sets Vercel env vars.
- **Deposit & Full Payment Checkout (Sandbox / Test mode)** — reachable from the Quote total box (**Pay Deposit / Book**): **20% Booking Deposit** (default, `NEXT_PUBLIC_DEPOSIT_PERCENT`) or **100% Full Estimate**, **3 currencies × 10 methods** — KRW ₩ via PortOne V2 (Card, KakaoPay, Naver Pay, Toss Pay), PHP ₱ via PayMongo/Xendit (GCash, Maya, QR Ph), USD $ via Stripe/PayPal (International card, PayPal, Apple/Google Pay). Shows an FX snapshot ($1 = ₩1,420 = ₱58), a clear **SANDBOX / TEST MODE — no real charge** banner, a simulated processing state and a `PAY-YYYYMMDD-XXXX` receipt saved locally; receipts and inquiry requests persist in the **Bookings / Payments (Demo)** card.
- **Clean Modern Booking design (v3)** — crisp white canvas (`#FFFFFF`), cool-gray surfaces (`#F3F5F7` / `#F8FAFC`), leaf-green brand/CTA/price highlight (`#16A34A`, hover `#15803D`, soft tint `#ECFDF5`) and slate ink (`#111827`). Sticky white top bar with green flag mark + **PH Golf Tour** wordmark and a rounded globe **EN | 한국어** pill; compact search pill bar (**Where to play? · Dates · Golfers**) that expands into region, date and golfer controls; pin-icon region filter pills; edge-to-edge rounded photo cards with guide rating, `3N4D · Flight + Hotel` meta line, heart save (persisted), bold green price and **Book Now** CTA; clean white bottom nav with leaf-green active tab. System dark mode (deep slate), mobile-first (390×844) + desktop layouts, EN/한국어 toggle persisted in `localStorage`, and full state persistence (region, golfers, nights, start date, tee-off, courses, hotel, bookmarks, saved regions, currency, dining budget, note, inquiry language, saved plans).
- **PWA & APK** — Pillow-generated emerald/brass app icons (192/512/1024, maskable 192/512, apple-touch-icon 180), `public/manifest.json`, Apple web-app metadata, `capacitor.config.ts` (`com.phgolftour.app`), and a GitHub Actions workflow template for debug APK builds.

### Contact links, deposit % and live payment keys (owner)

All owner-editable settings live in **one file: `src/lib/contact.ts`** — or set the matching `NEXT_PUBLIC_*` environment variables (Vercel → Project → Settings → Environment Variables, or `.env.local`). The environment variable wins. See **`.env.example`** for the full annotated list.

| Variable | Default placeholder | Purpose |
|---|---|---|
| `NEXT_PUBLIC_INQUIRY_EMAIL` | `hello@your-domain.example` | Inquiry inbox used by the **Email** button (`mailto:`) |
| `NEXT_PUBLIC_KAKAO_URL` | `https://open.kakao.com/o/REPLACE_ME` | KakaoTalk Open Chat link |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `639000000000` | WhatsApp number, international digits only (`wa.me/<number>`) |
| `NEXT_PUBLIC_MESSENGER_URL` | `https://m.me/REPLACE_ME` | Facebook Messenger link |
| `NEXT_PUBLIC_DEPOSIT_PERCENT` | `20` | Booking deposit % shown in the checkout modal |

> **Never commit real personal email addresses or phone numbers to this public repo** — put real contact links in Vercel environment variables (or edit `src/lib/contact.ts` locally before deploying your own copy). While any placeholder is still in use, the Direct Inquiry panel shows a “Demo contact info” badge.

**Live payment gateways later**: the app ships with the static export (no `/api` routes) so checkout completes in **Sandbox / Test mode** and receipts are stored only in `localStorage`. `src/lib/payments.ts` already contains the provider/method model (PortOne V2 for KRW, PayMongo/Xendit for PHP, Stripe/PayPal for USD) plus a `verifyWithProvider()` live-adapter skeleton and the `NEXT_PUBLIC_*` / secret env placeholders listed in `.env.example`. To go live: get merchant KYB approval, set the env keys in Vercel, add server routes (e.g. `/api/payments/create` + `/api/payments/complete`) that call `verifyWithProvider()` and re-check the amount/currency server-side, then flip `LIVE_CHECKOUT_ENABLED`.

### Data & estimates (important)

- All course fees, closed days, flight times, hotel notes and dining picks come from the verified 2026 guide in `../ph-golf-tour/index.html` and were copied into `src/lib/data.ts`. No prices were invented.
- Per-round course fees (`feeUsd`) are 2026 planning estimates derived from the published guide rates; what each fee includes is shown in each course's note.
- The flight figure is a round-trip planning estimate per region; the private-van allowance is a flat $75 per golfer; the dining & nightlife allowance defaults to $45 per person per night and is adjustable in Quote.
- FX rates are fixed planning rates (≈ $1 = ₩1,420 = ₱58). Everything is labelled an estimate — exact airfare, tee-off times and club approvals must be confirmed with the airline / club for live dates.
- The "3N4D from" headline on the region hub = round-trip flight + 2 rounds at the two most affordable courses + 3 nights at the lowest-priced hotel (twin share) + van + default dining allowance.

### Tech stack

Next.js 14.2 (App Router) · React 18 · TypeScript (strict) · Tailwind CSS 3.4 · lucide-react · Capacitor 6 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) · Pillow + numpy (icon generation only).

### Quick start

```bash
npm install
npm run dev           # http://localhost:3000
npm run typecheck     # tsc --noEmit
npm run build         # regular Next.js build (Vercel)
npm run build:static  # NEXT_EXPORT=1 → static out/ for Capacitor / static hosts
```

Optional: regenerate icons with `python3 scripts/generate_assets.py` (requires Pillow and numpy).

### Project structure

```
ph-golf-tour-web/
├── .env.example                 # contact links, deposit %, live PG key placeholders
├── capacitor.config.ts          # appId com.phgolftour.app · appName PH Golf Tour · webDir out
├── next.config.js               # NEXT_EXPORT=1 → output: 'export', trailingSlash
├── docs/
│   ├── build-apk.yml.example    # GitHub Actions workflow to build the debug APK
│   └── install-guide.md         # EN + KR install guide (Vercel, iOS PWA, Android APK)
├── public/
│   ├── manifest.json            # PWA manifest (standalone, #16A34A / #FFFFFF)
│   ├── icon-192.png · icon-512.png · icon-1024.png · icon-64.png
│   ├── icon-maskable-192.png · icon-maskable-512.png
│   ├── apple-touch-icon.png     # 180×180 opaque
│   ├── icons/                   # mirror of the PWA icons (/icons/…)
│   └── images/                  # clark.jpg · tagaytay.webp · cebu.jpg
├── scripts/
│   ├── build-static.mjs         # static export + output verification
│   └── generate_assets.py       # procedural Pillow icon generator
├── src/
│   ├── app/                     # layout.tsx (metadata/viewport), page.tsx, globals.css, icon.png
│   ├── components/              # App, nav, Overview/Itinerary/Courses/Stay/Food/Quote panels, QuotePanel (Direct Inquiry + Bookings / Payments), InquiryPanel, PaymentModal, BookingsPanel, EstimatorCard, ui
│   └── lib/                     # data.ts (bilingual content), contact.ts, payments.ts, i18n.ts, estimate.ts, summary.ts, storage.ts, clipboard.ts, types.ts
└── tests/e2e.mjs                # Playwright verification (403 checks, EN + KO, mobile + desktop + dark)
```

### Verification

- `npx tsc --noEmit` — clean.
- `npm run build` — production build succeeds (static-prerendered page).
- `npm run build:static` — exports `out/` and verifies `index.html`, `404.html`, `manifest.json`, all icons and the three course photos.
- `tests/e2e.mjs` — Playwright run against the built `out/` at 390×844 (mobile), 1280×800 (desktop) and dark mode: no console errors / broken images, EN↔한국어 toggle with bilingual checks on every screen, region switching, course/tee selection, closed-day warnings, hotel picker, bookmarks, USD/KRW/PHP conversion, Korean summary, copy/save/load/delete flows, Direct Inquiry (pre-filled mailto/WhatsApp links, Kakao/Messenger copy + placeholder open, demo `INQ-` reference), Payment Modal (deposit/full toggle, 3 currencies / 10 methods, sandbox payment → `PAY-` receipt, persistence after reload), localStorage persistence and PWA asset checks.
- Preview screenshots are saved under `/workspace/downloads/ph-golf-*.png` — including `ph-golf-inquiry-preview.png` and `ph-golf-payment-preview.png` (plus `-ko` versions).

### Android APK & iOS PWA

- See [`docs/install-guide.md`](./docs/install-guide.md) for the full **English + 한국어** guide.
- **APK**: push this folder to a new GitHub repo, then paste [`docs/build-apk.yml.example`](./docs/build-apk.yml.example) into `.github/workflows/build-apk.yml` in the GitHub web UI (the GitHub App token cannot push workflow files). The workflow uploads the artifact `ph-golf-tour-debug-apk`; run it from the Actions tab. This sandbox has no JDK/Android SDK, so the APK itself was not built here.
- **iOS PWA**: deploy to Vercel, open the URL in iPhone Safari → Share → Add to Home Screen. Optional contact/deposit settings are Vercel environment variables (see above); with none set the app runs with placeholder contact links and sandbox checkout.
- **Open items**: confirm live flights, hotel rates, tee-off times and club approvals for real dates; a public APK needs the GitHub push + Actions run above.

---

## 한국어

### 주요 기능

- **지역 허브** — 클라크/앙헬레스 · 따가이따이/마닐라 · 세부 3개 지역을 사진, 분위기 태그, 인천 직항 비행시간, 추천 요일, 3박 4일 최소 예상 예산과 함께 나란히 비교합니다.
- **일정표** — 지역별 3박 4일 일자별 일정(도착, 오전 티오프, 점심·휴식, 선셋 디너, 나이트라이프, 귀국)과 선택한 라운드·티오프 시간을 한 화면에 정리합니다.
- **골프장 · 티오프** — 지역별 골프장을 여러 곳 선택하고 2026 공개 그린피 안내와 휴장일 경고(미드랜드 월요일, 하이랜드·스플렌디도 화요일, 세부 컨트리 클럽 평일 전용)를 확인합니다. 희망 티오프 시간(`06:30` / `07:00` / `07:30` / `08:00`)과 인원(1~8명)을 조정합니다.
- **휴장일 확인** — 여행 시작일을 입력하면 골프 일정(2일차~최종일)과 선택한 골프장의 휴장 요일·평일 전용 조건이 겹치는지 자동으로 확인합니다.
- **항공 · 호텔** — 인천 직항 스케줄(클라크/마닐라/세부)과 최근 운임 참고, 호텔 등급 선택(럭셔리 5성, 컴포트 4성, 시티 5성, 비치 리조트 5성)과 2인 1실 기준 1박 객실 요금을 투명하게 보여줍니다.
- **맛집 · 밤문화** — 지역별 레스토랑·루프탑·나이트라이프를 저장(북마크)할 수 있고, 저장한 곳은 문의 요약에 자동으로 담깁니다.
- **견적 & 예상 계산** — 항공, 선택한 골프장별 그린피·캐디, 호텔(숙박 × 객실료 ÷ 2), 전용 밴 이동, 조정 가능한 식사·나이트라이프 예산까지 1인 기준으로 실시간 계산하며 **USD / KRW / PHP**로 즉시 변환합니다(약 $1 = ₩1,420 = ₱58).
- **저장 & 공유** — **문의 요약 복사**로 여행사·골프장에 바로 보낼 문의서를 **English 또는 한국어**로 복사하고, **여행 계획 저장**으로 로컬 데모 번호(`PGT-YYYYMMDD-XXXX`)와 함께 기기에 스냅샷을 보관합니다. 저장한 계획은 복사·불러오기·삭제가 가능하며, 모두 로컬 데모임을 명확히 표시합니다(어디에도 전송·예약되지 않음).
- **직접 문의** — 견적 탭 안의 문의 폼(이름, 연락처, 희망 회신 언어 EN/한국어, 추가 메모)에서 한 번에 **이메일**(미리 채워진 제목·전체 여행 요약 `mailto:`), **카카오톡 오픈채팅**(요약 복사 후 링크 열기), **왓츠앱**(`https://wa.me/...?text=...`), **메신저**(복사 후 열기)로 보내고, **문의 요청 저장 (데모)**으로 로컬 `INQ-YYYYMMDD-XXXX` 번호를 기록합니다. 실제 연락처를 입력하기 전까지 데모 연락처 배지가 표시됩니다.
- **예약금 · 전액 결제 (샌드박스 / 테스트 모드)** — 견적 탭 합계 박스의 **예약금 결제** 버튼으로 열립니다: **20% 예약금**(기본, `NEXT_PUBLIC_DEPOSIT_PERCENT`) 또는 **100% 전액 결제**, **3개 통화 × 10개 결제 수단** — KRW ₩ PortOne V2(신용/체크카드, 카카오페이, 네이버페이, 토스페이), PHP ₱ PayMongo/Xendit(GCash, Maya, QR Ph), USD $ Stripe/PayPal(해외 카드, PayPal, Apple/Google Pay). 환율 스냅샷($1 = ₩1,420 = ₱58), **샌드박스 · 테스트 모드 — 실제 청구 없음** 배너, 처리 중 상태, 로컬에 저장되는 `PAY-YYYYMMDD-XXXX` 영수증을 보여주며, 영수증과 문의 요청은 **예약 · 결제 내역 (데모)** 카드에 유지됩니다.
- **디자인 (Clean Modern Booking v3)** — 크리스프 화이트 캔버스(`#FFFFFF`), 쿨그레이 보조 서피스(`#F3F5F7` / `#F8FAFC`), 잎사귀 그린 브랜드·CTA·가격 강조색(`#16A34A`, 호버 `#15803D`, 소프트 틴트 `#ECFDF5`), 슬레이트 잉크(`#111827`). 화이트 스티키 상단 바(그린 깃발 마크 + **PH Golf Tour** 워드마크, 지구본 **EN | 한국어** 토글), 지역·날짜·인원을 펼쳐 설정하는 검색 필 바(**어디로 갈까요? · 날짜 · 인원**), 핀 아이콘 지역 필터, 가이드 평점·`3박 4일 · 항공 + 호텔` 메타·하트 저장(유지)·굵은 그린 가격·**예약하기** CTA가 있는 엣지투엣지 포토 카드, 활성 탭이 잎사귀 그린인 화이트 하단 내비게이션. 시스템 다크 모드(딥 슬레이트), 모바일 우선(390×844)·데스크톱 레이아웃, `localStorage`에 유지되는 EN/한국어 토글과 전체 상태(지역, 인원, 숙박, 시작일, 티오프, 골프장, 호텔, 저장한 맛집, 저장한 지역, 통화, 식사 예산, 메모, 문의서 언어, 저장한 계획).
- **PWA & APK** — Pillow로 생성한 에메랄드/브라스 아이콘(192/512/1024, 마스커블 192/512, apple-touch-icon 180), `public/manifest.json`, Apple 웹앱 메타데이터, `capacitor.config.ts`(`com.phgolftour.app`), GitHub Actions 디버그 APK 워크플로 템플릿.

### 연락처 · 예약금 비율 · 실제 결제 키 설정 (관리자)

관리자가 바꿀 설정은 **`src/lib/contact.ts` 한 파일**에 모여 있으며, 같은 이름의 `NEXT_PUBLIC_*` 환경변수(Vercel → Project → Settings → Environment Variables 또는 `.env.local`)로도 지정할 수 있습니다(환경변수가 우선). 전체 목록은 **`.env.example`** 참고.

| 환경변수 | 기본 플레이스홀더 | 용도 |
|---|---|---|
| `NEXT_PUBLIC_INQUIRY_EMAIL` | `hello@your-domain.example` | **이메일** 버튼의 문의 수신함(`mailto:`) |
| `NEXT_PUBLIC_KAKAO_URL` | `https://open.kakao.com/o/REPLACE_ME` | 카카오톡 오픈채팅 링크 |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `639000000000` | 왓츠앱 번호(국가번호 포함 숫자만, `wa.me/<number>`) |
| `NEXT_PUBLIC_MESSENGER_URL` | `https://m.me/REPLACE_ME` | 페이스북 메신저 링크 |
| `NEXT_PUBLIC_DEPOSIT_PERCENT` | `20` | 결제 모달의 예약금 비율(%) |

> **이 공개 저장소에 실제 개인 이메일·전화번호를 절대 커밋하지 마세요** — 실제 연락처는 Vercel 환경변수로 넣거나, 본인 배포용으로 복사한 뒤 `src/lib/contact.ts`에서만 바꾸세요. 플레이스홀더가 남아 있는 동안 직접 문의 패널에 “데모 연락처” 배지가 표시됩니다.

**나중에 실제 결제 게이트웨이 연결**: 현재 빌드는 정적 export(`/api` 라우트 없음)라 결제가 **샌드박스 / 테스트 모드**로 완료되고 영수증은 `localStorage`에만 저장됩니다. `src/lib/payments.ts`에 통화·수단 모델(PortOne V2, PayMongo/Xendit, Stripe/PayPal)과 `verifyWithProvider()` 실서버 어댑터 뼈대, `.env.example`의 공개/비밀 키 플레이스홀더가 준비되어 있습니다. 실결제 전환 순서: 가맹점 KYB 승인 → Vercel 환경변수에 키 등록 → 서버 라우트(`/api/payments/create`, `/api/payments/complete` 등)에서 `verifyWithProvider()` 호출 및 금액·통화 서버 검증 → `LIVE_CHECKOUT_ENABLED` 활성화.

### 데이터와 견적 기준 (중요)

- 모든 골프장 요금·휴장일·항공 시간·호텔 정보·맛집 목록은 `../ph-golf-tour/index.html`의 검증된 2026 가이드 내용을 `src/lib/data.ts`로 옮긴 것이며, 임의의 가격을 만들어 넣지 않았습니다.
- 골프장 라운드 예상가(`feeUsd`)는 공개 가이드 요금을 기준으로 한 2026 플래닝 추정치이며, 포함 항목은 각 골프장 안내 문구에 표시됩니다.
- 항공 요금은 지역별 왕복 기준 예상치, 전용 밴은 1인 $75 정액, 식사·나이트라이프 예산은 기본 1인 1박 $45이며 견적 탭에서 조정할 수 있습니다.
- 환율은 고정 플래닝 환율(약 $1 = ₩1,420 = ₱58)입니다. 모든 금액은 예상치이며, 정확한 항공 운임·티오프·골프장 승인은 실제 날짜로 확인해야 합니다.
- 지역 허브의 "3박 4일 최소 예상" = 왕복 항공 + 최저가 골프장 2곳 2라운드 + 최저가 호텔 3박(2인 1실) + 전용 밴 + 기본 식사 예산.

### 기술 스택

Next.js 14.2 (App Router) · React 18 · TypeScript(strict) · Tailwind CSS 3.4 · lucide-react · Capacitor 6 · Pillow + numpy(아이콘 생성 전용).

### 빠른 시작

```bash
npm install
npm run dev           # http://localhost:3000
npm run typecheck     # tsc --noEmit
npm run build         # 일반 Next.js 빌드 (Vercel)
npm run build:static  # NEXT_EXPORT=1 → Capacitor/정적 호스팅용 out/ 생성
```

필요 시 `python3 scripts/generate_assets.py`로 아이콘을 다시 생성할 수 있습니다(Pillow, numpy 필요).

### 검증

- `npx tsc --noEmit` 통과.
- `npm run build` 프로덕션 빌드 성공.
- `npm run build:static` → `out/` 생성 후 `index.html`, `404.html`, `manifest.json`, 아이콘, 골프장 사진 3장까지 자동 확인.
- `tests/e2e.mjs` — 빌드된 `out/`을 대상으로 모바일 390×844, 데스크톱 1280×800, 다크 모드에서 Playwright 검증: 콘솔 오류·깨진 이미지 없음, 모든 화면의 EN↔한국어 전환, 지역 전환, 골프장·티오프 선택, 휴장일 경고, 호텔 선택, 북마크, USD/KRW/PHP 변환, 한국어 문의 요약, 복사·저장·불러오기·삭제, 직접 문의(미리 채워진 mailto/왓츠앱 링크, 카카오/메신저 복사+임시 링크 열기, 데모 `INQ-` 번호), 결제 모달(예약금/전액 전환, 3개 통화 10개 수단, 샌드박스 결제 → `PAY-` 영수증, 새로고침 후 유지), localStorage 유지, PWA 에셋 확인.
- 미리보기 스크린샷은 `/workspace/downloads/ph-golf-*.png`에 저장됩니다 — `ph-golf-inquiry-preview.png`, `ph-golf-payment-preview.png` 및 `-ko` 버전 포함.

### Android APK · iOS PWA

- 전체 **English + 한국어** 안내는 [`docs/install-guide.md`](./docs/install-guide.md)를 참고하세요.
- **APK**: 이 폴더를 새 GitHub 저장소에 push한 뒤, GitHub 웹 화면에서 [`docs/build-apk.yml.example`](./docs/build-apk.yml.example)을 `.github/workflows/build-apk.yml`로 붙여넣습니다(GitHub 앱 토큰은 워크플로 파일을 push할 수 없음). Actions 탭에서 실행하면 `ph-golf-tour-debug-apk` 아티팩트로 APK가 업로드됩니다. 이 샌드박스에는 JDK/Android SDK가 없어 APK 자체는 여기서 빌드하지 않았습니다.
- **iOS PWA**: Vercel에 배포 후 iPhone Safari에서 열고 공유 → 홈 화면에 추가. 연락처·예약금 설정은 선택 사항인 Vercel 환경변수(위 참고)이며, 설정하지 않으면 플레이스홀더 연락처와 샌드박스 결제로 동작합니다.
- **남은 작업**: 실제 날짜 기준 항공·호텔·티오프·골프장 승인 확인, 공개 APK는 위 GitHub push + Actions 실행이 필요합니다.
