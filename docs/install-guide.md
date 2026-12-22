# 📱 PH Golf Tour — Install Guide / 설치 가이드

**English** · [한국어](#한국어)

PH Golf Tour runs in three ways — all with the same 100% offline-capable app:

| Way | Device | How it runs |
|---|---|---|
| **Web (Vercel)** | PC · mobile browser | Static Next.js site |
| **Android APK (Capacitor 6)** | Android 7+ | Bundled static build inside a native WebView |
| **iOS / Android PWA** | iPhone · iPad · Android (browser) | "Add to Home Screen" — standalone, full-screen |

---

## English

### 1. Android APK — build with GitHub Actions (recommended)

GitHub Actions runs the static export → Capacitor sync → Gradle build and uploads the finished `app-debug.apk` as an **Actions Artifact**.

#### 1) Push the code
Push the `ph-golf-tour-web/` folder to the `main` branch of a new GitHub repository of your choice.

#### 2) Paste the workflow file
The GitHub App token does not have the `workflows` permission, so `.github/workflows/*.yml` cannot be pushed for you. Add it in the GitHub web UI:

1. Repository page → **Add file** → **Create new file**
2. Enter the filename `.github/workflows/build-apk.yml`
3. **Copy the entire contents of [`docs/build-apk.yml.example`](./build-apk.yml.example) and paste it in**
4. Click **Commit changes**

#### 3) Run the workflow
- Pushing to `main` runs it automatically (path filter: `src/**`, `public/**`, `capacitor.config.ts`, `next.config.js`, `package.json`, `package-lock.json`, `scripts/build-static.mjs`, `scripts/generate_assets.py`).
- Manual run: repository **Actions** tab → **Build Android APK (Capacitor)** → **Run workflow** button.
- Duration: about 3–6 minutes (the first run may take a little longer while Gradle downloads dependencies).

#### 4) Download the APK
1. Click the finished workflow run
2. In the **Artifacts** section at the bottom of the page, click `ph-golf-tour-debug-apk` → download the zip
3. Unzip it — `app-debug.apk` is inside

#### 5) Install on an Android phone
1. Send `app-debug.apk` to the Android phone (KakaoTalk "Send to me", Google Drive, USB, etc.)
2. Open the phone's **Files** app and tap `app-debug.apk`
3. The first time, Android asks to "Install unknown apps" → **Allow from this source** → tap again
4. **Install** → when it finishes, **PH Golf Tour** (emerald & brass golf-flag icon) appears on the home screen / app list
5. Open it: the region hub, itineraries, courses, hotels, dining, the USD/KRW/PHP estimate, saved trip plans and copy/share all work without a network connection. Everything is stored only on the device (`localStorage`).

> ⚠️ `app-debug.apk` is a **debug-signed** build for testing and side-loading. To publish on Google Play you need a separate release keystore signature and an App Bundle (AAB) build.

#### Build the APK locally (optional)
Requirements: Node 20, Java 17 (JDK), Android SDK (`ANDROID_HOME` set).

```bash
cd ph-golf-tour-web
npm install
npm run build:static     # NEXT_EXPORT=1 static build → out/
npx cap add android      # first time only (creates android/)
npx cap sync android     # copies out/ into the Android project
cd android
chmod +x gradlew
./gradlew assembleDebug
```

Result: `android/app/build/outputs/apk/debug/app-debug.apk`

#### Optional — your contact links & deposit %
Out of the box the Direct Inquiry buttons point at **placeholders** (`hello@your-domain.example`, `https://open.kakao.com/o/REPLACE_ME`, `https://wa.me/639000000000`, `https://m.me/REPLACE_ME`) and show a small “Demo contact info” badge. To use your real links:

- **Vercel env vars (recommended — keeps private details out of the public repo)**: Project → Settings → Environment Variables → add `NEXT_PUBLIC_INQUIRY_EMAIL`, `NEXT_PUBLIC_KAKAO_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits only, country code first), `NEXT_PUBLIC_MESSENGER_URL`, optional `NEXT_PUBLIC_DEPOSIT_PERCENT` (default `20`) → **Redeploy**.
- **Or edit `src/lib/contact.ts`** directly before building your own copy.

#### Live payment keys later (optional)
The app ships with **Sandbox / Test mode** checkout — the modal always shows “SANDBOX / TEST MODE — no real charge” and saves receipts only in `localStorage`. `src/lib/payments.ts` already holds the 3-currency / 10-method model (PortOne V2 · KRW, PayMongo/Xendit · PHP, Stripe/PayPal · USD) and a `verifyWithProvider()` live-adapter skeleton. To take real payments: get merchant KYB approval, paste the keys from [`.env.example`](../.env.example) into Vercel env vars, add server routes (`/api/payments/create`, `/api/payments/complete`) that verify amount/currency server-side, then enable `LIVE_CHECKOUT_ENABLED` in `src/lib/payments.ts`.

---

### 2. iOS PWA — Safari "Add to Home Screen"

#### 1) Deploy to Vercel
1. Sign in at https://vercel.com → **Add New… → Project** → select the GitHub repository
2. Framework Preset: **Next.js** (leave as is) → **Deploy**
3. When deployment finishes you get `https://<project>.vercel.app`
   - This is a normal Next.js build — no server or env vars are required. Optional vars (contact links, deposit %, live PG keys later) are documented above and in `.env.example`.

#### 2) Add to the iPhone home screen
1. Open the deployed URL in **Safari** on the iPhone. (Chrome and other browsers limit "Add to Home Screen" on iOS.)
2. Tap the **Share** button (□↑) at the bottom center
3. Scroll down and tap **Add to Home Screen**
4. Confirm the name is **PH Golf Tour** and tap **Add**
5. Launch it from the home screen icon — it opens full-screen (standalone) with no address bar

**What to verify**
- `https://<deployed-url>/manifest.json` → `display: "standalone"`, `start_url: "/"`, `background_color: "#F5F1E6"`, `theme_color: "#123B2A"`
- `appleWebApp`: `capable: true`, `statusBarStyle: "default"`, `title: "PH Golf Tour"`
- `viewportFit: "cover"` (notch / home-indicator safe area), `themeColor: "#123B2A"`
- Icons: `/apple-touch-icon.png` (180×180), `/icon-192.png`, `/icon-512.png`, `/icon-1024.png`, `/icon-maskable-192.png`, `/icon-maskable-512.png`
- iOS "Add to Home Screen" only works over **HTTPS** (the Vercel URL is HTTPS).
- On Android, Chrome's menu → **Add to Home screen / Install app** works with the same manifest.

---

### 3. How the app behaves offline (APK / PWA)

- There is **no backend and no live booking**: all prices are 2026 planning estimates and every screen says so.
- The selected region, golfers, nights, trip date, tee-off time, courses, hotel, bookmarks, currency, dining budget, note, inquiry language and saved trip plans are persisted in `localStorage` on the device.
- **Copy Inquiry Summary** copies a ready-to-send text (English or 한국어) for a travel agent or golf club. If the clipboard API is unavailable, the summary stays visible in the preview box for manual selection.
- **Save Trip Plan** stores a snapshot with a local demo reference (`PGT-YYYYMMDD-XXXX`). This is a demo confirmation only — nothing is sent anywhere and no booking is made.
- **Direct Inquiry** builds a pre-filled email (`mailto:`) or WhatsApp (`wa.me`) message containing your contact details and the full trip summary; **KakaoTalk Open Chat** and **Messenger** copy the summary first, then try to open the configured link (placeholder links until you set your own). **Save Inquiry Request (Demo)** records a local `INQ-YYYYMMDD-XXXX` reference.
- **Pay Deposit / Book** opens the sandbox checkout (20% deposit or 100% full estimate across KRW / PHP / USD and 10 methods). No network request is made, no card is charged; a `PAY-YYYYMMDD-XXXX` receipt is stored locally and survives reloads under **Bookings / Payments (Demo)**.
- **Load** puts a saved snapshot back into the planner; **Delete** removes it from this device.

---

### 4. Troubleshooting

| Symptom | Fix |
|---|---|
| Actions `npm ci` fails | Make sure `package-lock.json` is committed and includes `@capacitor/*` 6.x |
| Actions build fails at `npx cap add android` | Confirm `npm run build:static` produced `out/index.html` in the previous step |
| "App not installed" on Android | Uninstall an older build first, or allow "Install unknown apps" for the file manager |
| iOS home-screen icon is the default icon | Safari cache — reload the URL, then "Add to Home Screen" again |
| Home-screen app opens with an address bar | Add it from **Safari** (iOS) and make sure the site is served over HTTPS |
| Copy button does nothing in an old WebView | Select the text in the Inquiry summary preview box and copy manually |
| Want a different app icon | Edit `scripts/generate_assets.py` and run `python3 scripts/generate_assets.py`, then rebuild |

---

## 한국어

### 1. Android APK — GitHub Actions로 빌드하기 (권장)

GitHub Actions가 정적 export → Capacitor 동기화 → Gradle 빌드까지 자동으로 수행하고, 완성된 `app-debug.apk`를 **Actions Artifacts**로 올려줍니다.

#### 1) 코드 올리기
`ph-golf-tour-web/` 폴더를 원하는 새 GitHub 저장소의 `main` 브랜치에 push합니다.

#### 2) 워크플로 파일 붙여넣기
GitHub 앱 토큰은 `workflows` 권한이 없어 `.github/workflows/*.yml`을 대신 push할 수 없습니다. GitHub 웹 화면에서 직접 추가하세요.

1. 저장소 페이지 → **Add file** → **Create new file**
2. 파일 이름에 `.github/workflows/build-apk.yml` 입력
3. [`docs/build-apk.yml.example`](./build-apk.yml.example) 내용을 **전체 복사해서 붙여넣기**
4. **Commit changes** 클릭

#### 3) Actions 실행
- `main` 브랜치에 push하면 자동으로 실행됩니다. (경로 필터: `src/**`, `public/**`, `capacitor.config.ts`, `next.config.js`, `package.json`, `package-lock.json`, `scripts/build-static.mjs`, `scripts/generate_assets.py`)
- 수동 실행: 저장소 **Actions** 탭 → **Build Android APK (Capacitor)** 선택 → **Run workflow** 버튼.
- 소요 시간: 약 3~6분 (첫 실행은 Gradle 의존성 다운로드로 조금 더 길 수 있습니다).

#### 4) APK 내려받기
1. 실행이 끝난 workflow run을 클릭
2. 페이지 하단 **Artifacts** 섹션에서 `ph-golf-tour-debug-apk` 클릭 → zip 다운로드
3. zip 압축을 풀면 `app-debug.apk`가 들어 있습니다

#### 5) Android 폰에 설치하기
1. 내려받은 `app-debug.apk`를 Android 폰으로 전송(카카오톡 나에게 보내기, Google Drive, USB 등)
2. 폰의 **파일 관리자**에서 `app-debug.apk`를 탭
3. 처음이라면 "출처를 알 수 없는 앱 설치"를 허용하라는 안내가 뜹니다 → **설정에서 허용** → 다시 탭
4. **설치** → 설치가 끝나면 홈 화면·앱 목록에 **PH Golf Tour** (에메랄드+브라스 골프 깃발 아이콘)가 나타납니다
5. 앱을 열면 지역 허브, 일정표, 골프장, 호텔, 맛집, USD/KRW/PHP 견적, 저장한 여행 계획, 문의 요약 복사, 직접 문의, 샌드박스 결제까지 네트워크 없이 모두 동작합니다. 모든 데이터는 기기(`localStorage`)에만 저장됩니다.

#### 선택 — 내 연락처 링크와 예약금 비율
기본 상태에서는 직접 문의 버튼이 **플레이스홀더**(`hello@your-domain.example`, `https://open.kakao.com/o/REPLACE_ME`, `https://wa.me/639000000000`, `https://m.me/REPLACE_ME`)를 가리키며 “데모 연락처” 배지가 표시됩니다. 실제 링크를 쓰려면:

- **Vercel 환경변수(권장 — 개인정보를 공개 저장소에 남기지 않음)**: Project → Settings → Environment Variables에 `NEXT_PUBLIC_INQUIRY_EMAIL`, `NEXT_PUBLIC_KAKAO_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`(숫자만, 국가번호 포함), `NEXT_PUBLIC_MESSENGER_URL`, 선택 `NEXT_PUBLIC_DEPOSIT_PERCENT`(기본 `20`) 입력 → **Redeploy**.
- 또는 본인 배포용으로 복사한 뒤 **`src/lib/contact.ts`**를 직접 수정.

#### 나중에 실제 결제 키 연결 (선택)
앱은 **샌드박스 / 테스트 모드**로 출시됩니다 — 결제 모달에 항상 “샌드박스 · 테스트 모드 — 실제 청구 없음” 배너가 표시되고 영수증은 `localStorage`에만 저장됩니다. `src/lib/payments.ts`에 3개 통화·10개 수단 모델(PortOne V2 · KRW, PayMongo/Xendit · PHP, Stripe/PayPal · USD)과 `verifyWithProvider()` 실서버 어댑터 뼈대가 있습니다. 실결제 전환: 가맹점 KYB 승인 → [`.env.example`](../.env.example)의 키를 Vercel 환경변수에 등록 → 금액·통화를 서버에서 검증하는 `/api/payments/create`, `/api/payments/complete` 라우트 추가 → `src/lib/payments.ts`의 `LIVE_CHECKOUT_ENABLED` 활성화.

> ⚠️ `app-debug.apk`는 **디버그 서명** 빌드입니다. 테스트·직접 설치용이며, Google Play에 올리려면 별도의 release keystore 서명과 번들(AAB) 빌드가 필요합니다.

#### 로컬에서 APK 직접 빌드하기 (선택)
준비물: Node 20, Java 17(JDK), Android SDK(`ANDROID_HOME` 설정).

```bash
cd ph-golf-tour-web
npm install
npm run build:static     # NEXT_EXPORT=1 정적 빌드 → out/
npx cap add android      # 최초 1회만 (android/ 폴더 생성)
npx cap sync android     # out/ 을 Android 프로젝트로 복사
cd android
chmod +x gradlew
./gradlew assembleDebug
```

결과물: `android/app/build/outputs/apk/debug/app-debug.apk`

---

### 2. iOS PWA — Safari "홈 화면에 추가"

#### 1) Vercel에 배포하기
1. https://vercel.com 로그인 → **Add New… → Project** → GitHub 저장소 선택
2. Framework Preset: **Next.js** (그대로 두면 됨) → **Deploy**
3. 배포가 끝나면 `https://<프로젝트>.vercel.app` 주소가 발급됩니다
   - 서버나 필수 환경 변수 없이 동작하는 Next.js 빌드입니다. 선택 환경변수(연락처 링크, 예약금 비율, 추후 실제 PG 키)는 위와 `.env.example`을 참고하세요.

#### 2) iPhone 홈 화면에 추가하기
1. iPhone의 **Safari**에서 배포 주소를 엽니다. (Chrome 등 다른 브라우저에서는 iOS의 "홈 화면에 추가"가 제한됩니다.)
2. 하단 가운데의 **공유(Share)** 버튼(□↑)을 탭
3. 메뉴를 아래로 스크롤해 **홈 화면에 추가(Add to Home Screen)** 탭
4. 이름이 **PH Golf Tour**인 것을 확인하고 **추가** 탭
5. 홈 화면의 아이콘으로 실행하면 주소창 없이 전체 화면(standalone)으로 열립니다

**확인 포인트**
- `https://<배포주소>/manifest.json` → `display: "standalone"`, `start_url: "/"`, `background_color: "#F5F1E6"`, `theme_color: "#123B2A"`
- `appleWebApp`: `capable: true`, `statusBarStyle: "default"`, `title: "PH Golf Tour"`
- `viewportFit: "cover"` (노치·홈 인디케이터 영역 대응), `themeColor: "#123B2A"`
- 아이콘: `/apple-touch-icon.png` (180×180), `/icon-192.png`, `/icon-512.png`, `/icon-1024.png`, `/icon-maskable-192.png`, `/icon-maskable-512.png`
- iOS 홈 화면 추가는 **HTTPS**에서만 동작합니다 (Vercel 주소는 HTTPS).
- Android Chrome에서는 메뉴 → **홈 화면에 추가 / 앱 설치**로 같은 매니페스트를 사용할 수 있습니다.

---

### 3. 오프라인(APK · PWA) 동작 방식

- **서버도, 실시간 예약도 없습니다.** 모든 요금은 2026년 공개 가이드 기준 예상 견적이며 화면 곳곳에 그렇게 표시됩니다.
- 선택한 지역, 인원, 숙박, 여행 시작일, 티오프 시간, 골프장, 호텔, 저장한 맛집, 통화, 식사 예산, 메모, 문의서 언어, 저장한 여행 계획이 모두 기기의 `localStorage`에 보관됩니다.
- **문의 요약 복사**는 여행사·골프장에 바로 보낼 수 있는 문의서(English 또는 한국어)를 클립보드에 복사합니다. 클립보드 API를 쓸 수 없는 환경에서는 미리보기 상자에서 직접 선택해 복사할 수 있습니다.
- **여행 계획 저장**은 로컬 데모 번호(`PGT-YYYYMMDD-XXXX`)와 함께 스냅샷을 저장합니다. 어디에도 전송되지 않으며 예약도 진행되지 않습니다.
- **직접 문의**는 연락처와 전체 여행 요약이 담긴 이메일(`mailto:`)·왓츠앱(`wa.me`) 문의를 미리 채워 만들고, **카카오톡 오픈채팅**·**메신저**는 요약을 먼저 복사한 뒤 설정된 링크(직접 설정하기 전에는 플레이스홀더)를 엽니다. **문의 요청 저장 (데모)**은 로컬 `INQ-YYYYMMDD-XXXX` 번호를 기록합니다.
- **예약금 결제**는 샌드박스 결제 모달(20% 예약금 또는 100% 전액, KRW / PHP / USD · 10개 수단)을 엽니다. 네트워크 요청이나 실제 카드 청구는 없으며 `PAY-YYYYMMDD-XXXX` 영수증이 기기에 저장되어 새로고침 후에도 **예약 · 결제 내역 (데모)**에 남습니다.
- **불러오기**는 저장한 스냅샷을 플래너로 되돌리고, **삭제**는 이 기기에서 그 계획을 지웁니다.

---

### 4. 문제 해결

| 증상 | 해결 |
|---|---|
| Actions에서 `npm ci` 실패 | `package-lock.json`이 커밋되어 있는지, `@capacitor/*` 6.x가 lock에 포함됐는지 확인 |
| `npx cap add android` 단계에서 실패 | 이전 단계 `npm run build:static`이 `out/index.html`을 만들었는지 확인 |
| APK 설치 시 "앱이 설치되지 않음" | 이전 버전을 삭제 후 재설치, 또는 파일 관리자에 "출처를 알 수 없는 앱 설치" 허용 |
| iOS 홈 화면 아이콘이 기본 아이콘 | Safari 캐시 문제일 수 있음 — 주소를 새로고침한 뒤 다시 "홈 화면에 추가" |
| 홈 화면 앱에 주소창이 보임 | iOS는 **Safari**에서 추가했는지, HTTPS로 서비스 중인지 확인 |
| 오래된 WebView에서 복사 버튼이 동작하지 않음 | 문의 요약 미리보기 상자의 텍스트를 직접 선택해 복사 |
| 앱 아이콘을 바꾸고 싶을 때 | `scripts/generate_assets.py`를 수정 후 `python3 scripts/generate_assets.py` 실행 → 다시 빌드 |
