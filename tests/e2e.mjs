// PH Golf Tour — Playwright end-to-end verification (EN + 한국어)
//
// Usage (against the static export):
//   npm run build:static
//   python3 -m http.server 4173 --directory out &
//   npm i -D playwright && npx playwright install chromium   # once
//   BASE_URL=http://localhost:4173 SHOTS_DIR=../downloads node tests/e2e.mjs
//
// Env: BASE_URL (default http://localhost:4173), SHOTS_DIR (default ./screenshots)
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const SHOTS = process.env.SHOTS_DIR ?? path.resolve("screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
function check(cond, msg) {
  results.push({ ok: Boolean(cond), msg });
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
}
function section(name) {
  console.log(`\n=== ${name} ===`);
}

const consoleErrors = [];
const pageErrors = [];
const badResponses = [];

const browser = await chromium.launch({ args: ["--no-sandbox"] });

/* ========================================================================== */
/* Mobile context — 390×844                                                   */
/* ========================================================================== */
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await ctx.newPage();
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text());
});
page.on("pageerror", (e) => pageErrors.push(e.message));
page.on("requestfailed", (r) => badResponses.push(`FAILED ${r.url()} ${r.failure()?.errorText ?? ""}`));
page.on("response", (r) => {
  if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`);
});

async function txt(sel) {
  return (await page.locator(sel).first().innerText()).trim();
}
async function click(sel) {
  await page.locator(sel).first().click();
  await page.waitForTimeout(260);
}
async function waitVisible(sel, timeout = 6000) {
  await page.locator(sel).first().waitFor({ state: "visible", timeout });
}
async function instantTop() {
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(220);
}
async function scrollToEl(sel, offset = 12) {
  await page.evaluate(
    ({ sel, offset }) => {
      document.documentElement.style.scrollBehavior = "auto";
      const el = document.querySelector(sel);
      if (!el) return;
      window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset));
    },
    { sel, offset }
  );
  await page.waitForTimeout(350);
}
async function allImagesLoaded() {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("img")).every((img) => img.complete && img.naturalWidth > 0)
  );
}
async function shot(name, fullPage = false) {
  const p = path.join(SHOTS, name);
  await page.screenshot({ path: p, fullPage });
  console.log("shot:", p);
}
async function shotEl(sel, name) {
  const p = path.join(SHOTS, name);
  await page.locator(sel).first().screenshot({ path: p });
  console.log("shot:", p);
}
async function waitToastGone() {
  await page
    .waitForFunction(() => !document.querySelector('[data-testid="toast"]'), null, { timeout: 8000 })
    .catch(() => {});
  await page.waitForTimeout(150);
}
async function bodyText() {
  return page.evaluate(() => document.body.innerText);
}
async function ls() {
  return page.evaluate(() => JSON.parse(localStorage.getItem("pgt.v1.state") || "null"));
}

/* -------------------------------------------------------------------------- */
section("01 · Load / home (EN, mobile 390×844)");
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await waitVisible('[data-testid="hero-title"]');
await page.waitForTimeout(350);

check((await page.getAttribute("html", "lang")) === "en", "html lang = en by default");
check((await txt('[data-testid="hero-title"]')) === "Tagaytay & Manila", "EN hero title = Tagaytay & Manila");
check(
  (await txt('[data-testid="hero-sub"]')).includes("Taal Lake ridge views"),
  "EN hero subtitle is English Tagaytay copy"
);
check((await page.locator('[data-testid^="region-tab-"]').count()) === 3, "3 region tabs rendered");
check((await page.locator('[data-testid^="hub-card-"]').count()) === 3, "Overview hub shows all 3 regions");
check(await allImagesLoaded(), "All images loaded on home (hero + 3 region photos)");
check((await bodyText()).includes("Choose your golf region"), "EN overview heading visible");
check((await txt('[data-testid="hub-from-tagaytay"]')) === "$975", "Tagaytay 3N4D 'from' = $975 (2026 guide math)");
check((await txt('[data-testid="hub-from-clark"]')) === "$800", "Clark 3N4D 'from' = $800");
check((await txt('[data-testid="hub-from-cebu"]')) === "$920", "Cebu 3N4D 'from' = $920");
const noOverflowMobile = await page.evaluate(
  () => document.documentElement.scrollWidth <= window.innerWidth + 1
);
check(noOverflowMobile, "No horizontal overflow at 390px (overview)");
await instantTop();
await shot("ph-golf-preview-home.png");

/* -------------------------------------------------------------------------- */
section("02 · Region switching (Clark / Tagaytay / Cebu)");
await click('[data-testid="region-tab-clark"]');
check((await txt('[data-testid="hero-title"]')) === "Clark & Angeles", "Switch to Clark → hero updates");
check((await txt('[data-testid="facts-bar"]')).includes("~4h"), "Clark facts bar shows ICN flight time");
check(await allImagesLoaded(), "All images loaded after Clark switch");
await click('[data-testid="region-tab-cebu"]');
check((await txt('[data-testid="hero-title"]')) === "Cebu & Mactan", "Switch to Cebu → hero updates");
check(
  (await txt('[data-testid="facts-bar"]')).includes("Thu–Sun (wkdy CCC)"),
  "Cebu facts bar shows best days"
);
check(await allImagesLoaded(), "All images loaded after Cebu switch");
await click('[data-testid="region-tab-tagaytay"]');
check((await txt('[data-testid="hero-title"]')) === "Tagaytay & Manila", "Switch back to Tagaytay");

/* -------------------------------------------------------------------------- */
section("03 · Courses, tee-off picker & persistence");
await click('[data-testid="bottomnav-courses"]');
await waitVisible('[data-testid="panel-courses"]');
check((await txt('[data-testid="courses-heading"]')).includes("Select Courses"), "Courses heading EN");
check((await txt('[data-testid="courses-selected-count"]')) === "2 selected", "Default 2 Tagaytay courses selected");
check(
  (await bodyText()).includes("Closed Monday · Member/agent endorsement needed"),
  "Closed-day warning shown on Midlands card"
);
check(
  (await bodyText()).includes("Closed Tuesday · Open to tourists"),
  "Closed-day warning shown on Splendido card"
);
await click('[data-testid="course-highlands"]');
check((await txt('[data-testid="courses-selected-count"]')) === "3 selected", "Add Highlands → 3 selected");
await click('[data-testid="course-midlands"]');
check((await txt('[data-testid="courses-selected-count"]')) === "2 selected", "Remove Midlands → 2 selected");
check(
  (await page.locator('[data-testid="course-midlands"]').getAttribute("aria-pressed")) === "false",
  "Midlands row marked unselected"
);
await click('[data-testid="tee-0630"]');
check((await txt('[data-testid="tee-badge"]')) === "06:30", "Tee-off 06:30 selected");
check((await txt('[data-testid="facts-bar"]')).includes("06:30"), "Facts bar tee-off slot updates");
check(
  (await bodyText()).includes("Set a start date in Quote to check your trip dates"),
  "Closed-day check asks for a start date before one is set"
);

// EN itinerary check
await click('[data-testid="bottomnav-itinerary"]');
await waitVisible('[data-testid="panel-itinerary"]');
let enItin = await bodyText();
for (const s of [
  "Day-by-Day Plan",
  "Day 1",
  "Day 4",
  "Arrive Manila → Tagaytay",
  "Preferred tee-off: 06:30 · 4 golfer(s)",
  "Your selected rounds",
  "3N4D",
]) {
  check(enItin.includes(s), `EN itinerary contains "${s}"`);
}
check(!enItin.includes("일자별 일정"), "EN itinerary has no Korean leftover");
await click('[data-testid="bottomnav-courses"]');

// Reload → localStorage persistence
await page.reload({ waitUntil: "networkidle" });
await waitVisible('[data-testid="panel-courses"]');
await page.waitForTimeout(350);
check((await page.getAttribute("html", "lang")) === "en", "Persisted lang = en after reload");
check((await txt('[data-testid="hero-title"]')) === "Tagaytay & Manila", "Persisted region = tagaytay after reload");
check((await txt('[data-testid="courses-selected-count"]')) === "2 selected", "Persisted courses kept after reload");
check((await txt('[data-testid="tee-badge"]')) === "06:30", "Persisted tee-off 06:30 after reload");
check(
  (await page.locator('[data-testid="course-highlands"]').getAttribute("aria-pressed")) === "true",
  "Highlands persisted as selected"
);
await instantTop();
await scrollToEl('[data-testid="panel-courses"]', 8);
await shot("ph-golf-preview-courses.png");

/* -------------------------------------------------------------------------- */
section("04 · Flights & hotel tier picker");
await click('[data-testid="bottomnav-stay"]');
await waitVisible('[data-testid="panel-stay"]');
check((await bodyText()).includes("Flights (ICN Nonstop)"), "Flights heading EN");
check((await page.locator('[data-testid^="flight-"]').count()) === 3, "3 flight rows for Tagaytay (outbound / evening / return)");
check((await bodyText()).includes("KE615"), "Tagaytay outbound flight KE615 shown");
check((await bodyText()).includes("Closed") === false, "Stay panel has no stray warnings");
await click('[data-testid="hotel-taal_bgc_5"]');
check(
  (await page.locator('[data-testid="hotel-taal_bgc_5"]').getAttribute("aria-pressed")) === "true",
  "Select Luxury 5★ hotel tier"
);
check((await bodyText()).includes("$220"), "Selected hotel price updates to $220/night");
check((await txt('[data-testid="sidebar-per-total"]')) === "$1,080", "Sidebar per-golfer total = $1,080 (260+280+330+75+135)");
check((await txt('[data-testid="sidebar-group-total"]')) === "$4,320", "Sidebar group total = $4,320 for 4 golfers");

/* -------------------------------------------------------------------------- */
section("05 · Dining & nightlife bookmarking");
await click('[data-testid="bottomnav-food"]');
await waitVisible('[data-testid="panel-food"]');
check((await page.locator('[data-testid^="spot-"]').count()) === 5, "5 Tagaytay dining/nightlife spots");
await click('[data-testid="fav-balay-dako"]');
await click('[data-testid="fav-palace"]');
check((await txt('[data-testid="food-fav-count"]')) === "2 bookmarked", "2 spots bookmarked");
check(
  (await page.locator('[data-testid="fav-balay-dako"]').getAttribute("aria-pressed")) === "true",
  "Balay Dako marked bookmarked"
);

/* -------------------------------------------------------------------------- */
section("06 · Quote estimator — currency, golfers, dates, conflicts (EN)");
await click('[data-testid="bottomnav-quote"]');
await waitVisible('[data-testid="panel-quote"]');
check((await txt('[data-testid="qt-per-total"]')) === "$1,080", "Quote per-golfer total = $1,080");
check((await txt('[data-testid="qt-group-total"]')) === "$4,320", "Quote group total = $4,320");
check(
  (await bodyText()).includes("Taal Vista (5★) + Shangri-La Fort (5★)"),
  "Breakdown names the selected hotel"
);
check(
  (await txt('[data-testid="line-dining"]')).includes("3 night(s) × $45/night per person"),
  "Dining allowance line shows 3 nights × $45/night"
);

await click('[data-testid="qt-currency-KRW"]');
check((await txt('[data-testid="qt-per-total"]')) === "₩1,533,600", "Currency KRW → ₩1,533,600 per golfer");
check((await txt('[data-testid="qt-group-total"]')) === "₩6,134,400", "Currency KRW → group total ₩6,134,400");
await click('[data-testid="qt-currency-PHP"]');
check((await txt('[data-testid="qt-per-total"]')) === "₱62,640", "Currency PHP → ₱62,640 per golfer");
await click('[data-testid="qt-currency-USD"]');
check((await txt('[data-testid="qt-per-total"]')) === "$1,080", "Back to USD → $1,080");

await click('[data-testid="qt-golfers-plus"]');
check((await txt('[data-testid="qt-group-total"]')) === "$5,400", "Golfers 5 → group total $5,400");
await click('[data-testid="qt-nights-plus"]');
// 4 nights: 260+280+(220*4/2=440)+75+180 = 1235 per golfer
check((await txt('[data-testid="qt-per-total"]')) === "$1,235", "Nights 4 → per golfer $1,235");
await click('[data-testid="qt-nights-minus"]');
await click('[data-testid="qt-dining-plus"]');
// dining 50/night: 260+280+330+75+150 = 1095
check((await txt('[data-testid="qt-per-total"]')) === "$1,095", "Dining +$5 → $1,095 per golfer");
await click('[data-testid="qt-dining-minus"]');
check((await txt('[data-testid="qt-per-total"]')) === "$1,080", "Dining back to $45 → $1,080");

// Date: Sun Jan 24 2027 → golf days Mon 25 (Midlands closed? not selected) / Tue 26 (Highlands + Splendido closed)
await page.locator('[data-testid="qt-date"]').fill("2027-01-24");
await page.waitForTimeout(300);
check(
  (await bodyText()).includes("Trip dates: Jan 24–27, 2027 (Sun–Wed)"),
  "Date range formatted: Jan 24–27, 2027 (Sun–Wed)"
);
const alertsSun = await page.locator('[data-testid="qt-conflict-alert"]').count();
check(alertsSun === 2, `Closed-day alerts for Tue Jan 26 on Highlands + Splendido (got ${alertsSun})`);
const alertText = await page.locator('[data-testid="qt-conflict-alert"]').first().innerText();
check(
  alertText.includes("closed on Jan 26, 2027 (Tue) during your trip"),
  "Closed-day alert wording includes the closed Tuesday"
);

// Date: Thu Jan 21 2027 → golf days Fri 22 / Sat 23 / Sun 24 → no conflicts
await page.locator('[data-testid="qt-date"]').fill("2027-01-21");
await page.waitForTimeout(300);
check(
  (await bodyText()).includes("Trip dates: Jan 21–24, 2027 (Thu–Sun)"),
  "Date range formatted: Jan 21–24, 2027 (Thu–Sun)"
);
check((await page.locator('[data-testid="qt-conflict-ok"]').count()) === 1, "No closed-day conflicts for Jan 21–24");
check(
  (await page.locator('[data-testid="qt-conflict-alert"]').count()) === 0,
  "Conflict alerts cleared when dates move to Thu–Sun"
);

await page.locator('[data-testid="qt-note"]').fill("MNL T3 pick-up ~10:30, 2 caddies requested");
await page.waitForTimeout(250);

const previewEn = await txt('[data-testid="summary-preview"]');
check(previewEn.includes("PH GOLF TOUR — TRIP INQUIRY"), "EN summary title");
check(previewEn.includes("Region: Tagaytay & Manila"), "EN summary region");
check(previewEn.includes("Trip: Jan 21–24, 2027 (Thu–Sun) · 3 night(s) · 5 golfer(s) · tee-off 06:30"), "EN summary trip line");
check(previewEn.includes("1. Tagaytay Highlands Intl — $170"), "EN summary course 1");
check(previewEn.includes("2. Splendido Taal Golf Club — $110"), "EN summary course 2");
check(previewEn.includes("✓ No closed-day conflicts"), "EN summary closed-day check OK");
check(previewEn.includes("Hotel: Taal Vista (5★) + Shangri-La Fort (5★)"), "EN summary hotel");
check(previewEn.includes("• Balay Dako (Dining · View)"), "EN summary bookmarked spot 1");
check(previewEn.includes("• The Palace Manila"), "EN summary bookmarked spot 2");
check(previewEn.includes("Estimate per golfer (USD): $1,080"), "EN summary per-golfer estimate");
check(previewEn.includes("Green fees & caddie (2 round(s)): $280"), "EN summary golf line");
check(previewEn.includes("Group total (5 golfers): $5,400"), "EN summary group total");
check(previewEn.includes("Note: MNL T3 pick-up ~10:30, 2 caddies requested"), "EN summary note");
check(previewEn.includes("2026 planning estimates"), "EN summary disclaimer");

// Copy EN summary
await click('[data-testid="qt-copy"]');
await page.waitForTimeout(200);
check((await txt('[data-testid="toast"]')).includes("copied to the clipboard"), "EN copy toast");
const clipEn = await page.evaluate(() => navigator.clipboard.readText());
check(clipEn.includes("PH GOLF TOUR — TRIP INQUIRY") && clipEn.includes("Group total (5 golfers): $5,400"), "Clipboard holds EN inquiry summary");

// Korean summary in EN UI
await click('[data-testid="qt-summarylang-ko"]');
const previewKo = await txt('[data-testid="summary-preview"]');
check(previewKo.includes("PH GOLF TOUR — 여행 문의서"), "KO summary title (while UI is EN)");
check(previewKo.includes("지역: 따가이따이 & 마닐라"), "KO summary region");
check(previewKo.includes("일정: 2027년 1월 21일(목) ~ 24일(일) · 3박 · 5명 · 티오프 06:30"), "KO summary trip line");
check(previewKo.includes("호텔: 따알 비스타(5성) + 샹그릴라 더 포트(5성) (럭셔리 5성)"), "KO summary hotel");
check(previewKo.includes("• Balay Dako (맛집 · 뷰)"), "KO summary bookmarked spot");
check(previewKo.includes("1인 예상 견적 (USD): $1,080"), "KO summary estimate");
check(previewKo.includes("전체 합계 (5명): $5,400"), "KO summary group total");
check(previewKo.includes("메모: MNL T3 pick-up ~10:30, 2 caddies requested"), "KO summary note");
await click('[data-testid="qt-copy"]');
await page.waitForTimeout(200);
const clipKo = await page.evaluate(() => navigator.clipboard.readText());
check(clipKo.includes("PH GOLF TOUR — 여행 문의서") && clipKo.includes("전체 합계 (5명): $5,400"), "Clipboard holds KO inquiry summary");
await click('[data-testid="qt-summarylang-en"]');

// Korean summary in KRW
await click('[data-testid="qt-currency-KRW"]');
await click('[data-testid="qt-summarylang-ko"]');
const previewKrKrw = await txt('[data-testid="summary-preview"]');
check(
  previewKrKrw.includes("1인 예상 견적 (KRW): ₩1,533,600 (약 $1,080)"),
  "KO summary in KRW shows ₩ amount + approx USD"
);
await click('[data-testid="qt-currency-USD"]');
await click('[data-testid="qt-summarylang-en"]');

/* -------------------------------------------------------------------------- */
section("07 · Save / load / copy / delete trip plans (offline demo state)");
await click('[data-testid="qt-save"]');
await page.waitForTimeout(300);
check((await txt('[data-testid="toast"]')).includes("Trip plan saved on this device"), "Save toast shown");
const conf = await txt('[data-testid="save-confirmation"]');
const ref1 = (conf.match(/PGT-\d{8}-[A-Z0-9]{4}/) || [""])[0];
check(/^PGT-\d{8}-[A-Z0-9]{4}$/.test(ref1), `Save confirmation shows ref (${ref1})`);
check((await txt('[data-testid="saved-count"]')) === "1 saved", "Saved list shows 1 plan");
check((await page.locator(`[data-testid="saved-item-${ref1}"]`).count()) === 1, "Saved plan card rendered");
check(
  (await bodyText()).includes("Demo mode — plans are stored only in this browser/device"),
  "Demo-mode note visible (nothing is sent)"
);

// Mutate state then Load restores saved snapshot
await click('[data-testid="qt-golfers-minus"]');
await click('[data-testid="qt-currency-PHP"]');
check((await txt('[data-testid="qt-group-total"]')) === "₱250,560", "Changed to 4 golfers PHP → ₱250,560 (1080×4×58)");
await click(`[data-testid="saved-load-${ref1}"]`);
await page.waitForTimeout(300);
check((await txt('[data-testid="qt-group-total"]')) === "$5,400", "Load plan restores 5 golfers + USD ($5,400)");
check((await txt('[data-testid="toast"]')).includes(`Loaded saved plan ${ref1}`), "Load toast references ref");
check(
  (await page.locator('[data-testid="qt-date"]').inputValue()) === "2027-01-21",
  "Load restores start date"
);

// Copy saved plan regenerates summary with its ref
await click(`[data-testid="saved-copy-${ref1}"]`);
await page.waitForTimeout(200);
const clipSaved = await page.evaluate(() => navigator.clipboard.readText());
check(
  clipSaved.includes(`Ref: ${ref1}`) && clipSaved.includes("Group total (5 golfers): $5,400"),
  "Copy saved plan includes its ref + totals"
);

// Save a second plan (same 3N4D trip, new note), delete the first
await page.locator('[data-testid="qt-note"]').fill("MNL T3 pick-up ~10:30 — 2 caddies, late check-out if possible");
await page.waitForTimeout(200);
await click('[data-testid="qt-save"]');
await page.waitForTimeout(300);
const ref2 = ((await txt('[data-testid="save-confirmation"]')).match(/PGT-\d{8}-[A-Z0-9]{4}/) || [""])[0];
check(ref2 && ref2 !== ref1, `Second saved plan has a new ref (${ref2})`);
check((await txt('[data-testid="saved-count"]')) === "2 saved", "2 saved plans listed");
await click(`[data-testid="saved-delete-${ref1}"]`);
await page.waitForTimeout(250);
check((await page.locator(`[data-testid="saved-item-${ref1}"]`).count()) === 0, "Delete removes first saved plan");
check((await txt('[data-testid="saved-count"]')) === "1 saved", "1 saved plan remains");

// Mirror state in localStorage
const stored = await ls();
check(stored && stored.golfers === 5 && stored.nights === 3 && stored.tee === "06:30", "localStorage holds golfers/nights/tee");
check(stored && stored.savedPlans.length === 1 && stored.savedPlans[0].id === ref2, "localStorage holds saved plan snapshot");
check(stored && stored.favorites.tagaytay.length === 2, "localStorage holds bookmarks");
check((await txt('[data-testid="qt-per-total"]')) === "$1,080", "3N4D state → $1,080 per golfer for screenshots");

// Estimator screenshots (wait for the toast to dismiss first)
await waitToastGone();
await instantTop();
await scrollToEl('[data-testid="qt-breakdown"]', 8);
await shot("ph-golf-preview-estimator.png");
await scrollToEl('[data-testid="quote-share"]', 10);
await shot("ph-golf-preview-estimator-share.png");
await scrollToEl('[data-testid="saved-plans"]', 10);
await shot("ph-golf-preview-saved.png");
await instantTop();
await shot("ph-golf-preview-estimator-full.png", true);

/* -------------------------------------------------------------------------- */
section("07b · Direct inquiry & USD/KRW/PHP sandbox payment checkout (EN)");

// --- Direct Inquiry panel ---
await scrollToEl('[data-testid="direct-inquiry"]', 8);
check((await page.locator('[data-testid="direct-inquiry"]').count()) === 1, "Direct Inquiry panel rendered inside Quote");
check(
  (await txt('[data-testid="inq-placeholder-badge"]')).includes("Demo contact info"),
  "Placeholder contact badge shown until real links are configured"
);
check(
  await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow at 390px with the Direct Inquiry panel"
);
const mailHref = await page.locator('[data-testid="inq-email"]').getAttribute("href");
check(
  mailHref.startsWith("mailto:hello@your-domain.example?subject="),
  "Email button is a pre-filled mailto link to the placeholder inbox"
);
const decodedMail = decodeURIComponent(mailHref);
check(
  decodedMail.includes("PH GOLF TOUR — TRIP INQUIRY") && decodedMail.includes("Group total (5 golfers): $5,400"),
  "Email body carries the full bilingual trip summary"
);
const waHref = await page.locator('[data-testid="inq-whatsapp"]').getAttribute("href");
check(waHref.startsWith("https://wa.me/639000000000?text="), "WhatsApp button links to the placeholder wa.me number");
check(decodeURIComponent(waHref).includes("Tagaytay & Manila"), "WhatsApp text carries the trip summary");
check(
  (await page.locator('[data-testid="inq-kakao"]').count()) === 1 &&
    (await page.locator('[data-testid="inq-messenger"]').count()) === 1,
  "KakaoTalk + Messenger inquiry buttons present"
);
check((await txt('[data-testid="inq-save"]')).includes("Save Inquiry Request (Demo)"), "Save Inquiry Request (Demo) button present");

// Fill the form
await page.locator('[data-testid="inq-name"]').fill("Alex Kim");
await page.locator('[data-testid="inq-contact"]').fill("alex@example.com");
await page.locator('[data-testid="inq-note"]').fill("MNL T3 pick-up 10:30, 2 caddies");
await click('[data-testid="inq-lang-ko"]');
check((await page.locator('[data-testid="inq-lang-ko"]').getAttribute("aria-pressed")) === "true", "Preferred reply language → 한국어");
const mailHrefFilled = decodeURIComponent(await page.locator('[data-testid="inq-email"]').getAttribute("href"));
check(
  mailHrefFilled.includes("Name: Alex Kim") && mailHrefFilled.includes("Contact: alex@example.com"),
  "mailto body updates live with the typed contact details"
);
check(mailHrefFilled.includes("Inquiry note: MNL T3 pick-up 10:30, 2 caddies"), "mailto body includes the inquiry note");

// Kakao / Messenger: stub window.open so no placeholder tab is launched in the test
await page.evaluate(() => {
  window.__opened = [];
  window.open = (u) => {
    window.__opened.push(String(u));
    return null;
  };
});
await click('[data-testid="inq-kakao"]');
await page.waitForTimeout(250);
check((await txt('[data-testid="inq-status"]')).includes("KakaoTalk Open Chat"), "Kakao click shows copy + open confirmation");
const clipInquiry = await page.evaluate(() => navigator.clipboard.readText());
check(
  clipInquiry.includes("PH GOLF TOUR — DIRECT INQUIRY") &&
    clipInquiry.includes("Name: Alex Kim") &&
    clipInquiry.includes("Contact: alex@example.com") &&
    clipInquiry.includes("Group total (5 golfers): $5,400"),
  "Kakao click copies the full inquiry summary (contact + trip)"
);
let openedUrls = await page.evaluate(() => window.__opened);
check(openedUrls.some((u) => u.startsWith("https://open.kakao.com/o/REPLACE_ME")), "Kakao opens the placeholder Open Chat URL");

await click('[data-testid="inq-messenger"]');
await page.waitForTimeout(250);
check((await txt('[data-testid="inq-status"]')).includes("Messenger"), "Messenger click shows copy + open confirmation");
openedUrls = await page.evaluate(() => window.__opened);
check(openedUrls.some((u) => u.startsWith("https://m.me/REPLACE_ME")), "Messenger opens the placeholder m.me URL");

await scrollToEl('[data-testid="direct-inquiry"]', 8);
await shotEl('[data-testid="direct-inquiry"]', "ph-golf-inquiry-preview.png");

await click('[data-testid="inq-save"]');
await page.waitForTimeout(300);
const inqConf = await txt('[data-testid="inq-confirmation"]');
const inqRef = (inqConf.match(/INQ-\d{8}-[A-Z0-9]{4}/) || [""])[0];
check(/^INQ-\d{8}-[A-Z0-9]{4}$/.test(inqRef), `Save Inquiry Request records INQ reference (${inqRef})`);
check(inqConf.includes("saved on this device"), "Inquiry saved confirmation shown");
check((await page.locator(`[data-testid="inquiry-item-${inqRef}"]`).count()) === 1, "Inquiry listed in Bookings / Payments (Demo)");
let st = await ls();
check(
  st.inquiries.length === 1 &&
    st.inquiries[0].id === inqRef &&
    st.inquiries[0].name === "Alex Kim" &&
    st.inquiries[0].replyLang === "ko" &&
    st.inquiries[0].channel === "demo",
  "localStorage stores the inquiry record"
);

// --- Payment modal ---
await scrollToEl('[data-testid="qt-breakdown"]', 8);
check((await txt('[data-testid="qt-pay-cta"]')).includes("Pay Deposit / Book"), "Quote total box shows Pay Deposit / Book CTA");
check((await txt('[data-testid="qt-inquiry-cta"]')).includes("Direct Inquiry"), "Quote total box shows Direct Inquiry CTA");
await click('[data-testid="qt-pay-cta"]');
await waitVisible('[data-testid="payment-modal"]');
check(
  (await txt('[data-testid="pay-sandbox-banner"]')).includes("SANDBOX / TEST MODE — no real charge"),
  "Payment modal shows the SANDBOX / TEST MODE banner"
);
check((await page.locator('[data-testid="pay-term-deposit"]').getAttribute("aria-pressed")) === "true", "20% booking deposit is the default term");
check((await txt('[data-testid="pay-term-deposit"]')).includes("20% Booking Deposit"), "Deposit toggle labelled 20% Booking Deposit");
check((await txt('[data-testid="pay-term-full"]')).includes("100% Full Estimate"), "Full toggle labelled 100% Full Estimate");
check((await txt('[data-testid="pay-amount"]')) === "$1,080", "USD 20% deposit of $5,400 group total = $1,080");
check((await txt('[data-testid="pay-fx"]')).includes("$1 = ₩1,420 = ₱58"), "FX snapshot line shows the planning rates");
check((await page.locator('[data-testid^="pay-method-"]').count()) === 3, "USD shows 3 methods (intl card, PayPal, Apple/Google Pay)");
check((await txt('[data-testid="payment-modal"]')).includes("3 methods"), "Method count label shows 3 methods for USD");
check((await page.locator('[data-testid="pay-method-card_intl"]').getAttribute("aria-pressed")) === "true", "Default USD method = International card");

await click('[data-testid="pay-term-full"]');
check((await txt('[data-testid="pay-amount"]')) === "$5,400", "100% full estimate = $5,400");
await click('[data-testid="pay-term-deposit"]');
check((await txt('[data-testid="pay-amount"]')) === "$1,080", "Back to 20% deposit = $1,080");

await click('[data-testid="pay-currency-KRW"]');
check((await page.locator('[data-testid^="pay-method-"]').count()) === 4, "KRW shows 4 PortOne V2 methods");
for (const [id, label] of [
  ["card_kr", "Credit / debit card"],
  ["kakaopay", "KakaoPay"],
  ["naverpay", "Naver Pay"],
  ["tosspay", "Toss Pay"],
]) {
  check(
    (await page.locator(`[data-testid="pay-method-${id}"]`).count()) === 1 &&
      (await txt(`[data-testid="pay-method-${id}"]`)).includes(label),
    `KRW method present: ${label}`
  );
}
check((await txt('[data-testid="pay-amount"]')) === "₩1,533,600", "KRW 20% deposit = ₩1,533,600");
await click('[data-testid="pay-method-kakaopay"]');
check((await page.locator('[data-testid="pay-method-kakaopay"]').getAttribute("aria-pressed")) === "true", "KakaoPay selectable");

await click('[data-testid="pay-currency-PHP"]');
check((await page.locator('[data-testid^="pay-method-"]').count()) === 3, "PHP shows 3 PayMongo / Xendit methods");
for (const [id, label] of [
  ["gcash", "GCash"],
  ["maya", "Maya"],
  ["qrph", "QR Ph"],
]) {
  check(
    (await page.locator(`[data-testid="pay-method-${id}"]`).count()) === 1 &&
      (await txt(`[data-testid="pay-method-${id}"]`)).includes(label),
    `PHP method present: ${label}`
  );
}
check((await txt('[data-testid="pay-amount"]')) === "₱62,640", "PHP 20% deposit = ₱62,640");

// Screenshot the modal in KRW (4 colored PortOne methods)
await click('[data-testid="pay-currency-KRW"]');
await click('[data-testid="pay-method-kakaopay"]');
await page.waitForTimeout(200);
await shot("ph-golf-payment-preview.png");

// Complete a sandbox payment in USD
await click('[data-testid="pay-currency-USD"]');
await click('[data-testid="pay-method-card_intl"]');
check((await txt('[data-testid="pay-submit"]')).includes("Pay $1,080 — Sandbox"), "Submit button shows the sandbox amount");
await click('[data-testid="pay-submit"]');
const sawProcessing = await page
  .locator('[data-testid="pay-processing"]')
  .first()
  .waitFor({ state: "visible", timeout: 3000 })
  .then(() => true)
  .catch(() => false);
check(sawProcessing, "Processing state shown while the sandbox payment runs");
await waitVisible('[data-testid="pay-receipt"]', 8000);
const payRef = ((await txt('[data-testid="pay-receipt-ref"]')).match(/PAY-\d{8}-[A-Z0-9]{4}/) || [""])[0];
check(/^PAY-\d{8}-[A-Z0-9]{4}$/.test(payRef), `Sandbox payment completed with PAY reference (${payRef})`);
const receiptText = await txt('[data-testid="pay-receipt"]');
check(receiptText.includes("Payment confirmed (Demo)"), "Receipt heading shown");
check(
  receiptText.includes("$1,080") && receiptText.includes("International card") && receiptText.includes("Stripe"),
  "Receipt shows amount, method and provider"
);
check(receiptText.includes("20% Booking Deposit"), "Receipt shows the 20% deposit term");
check(receiptText.includes("SANDBOX-STRIPE-"), "Receipt carries a SANDBOX test transaction id");
st = await ls();
check(
  st.payments.length === 1 &&
    st.payments[0].id === payRef &&
    st.payments[0].amount === 1080 &&
    st.payments[0].currency === "USD" &&
    st.payments[0].mode === "sandbox",
  "localStorage stores the sandbox payment receipt"
);
await click('[data-testid="pay-done"]');
check((await page.locator('[data-testid="payment-modal"]').count()) === 0, "Done closes the payment modal");

await scrollToEl('[data-testid="bookings-payments"]', 8);
check((await page.locator(`[data-testid="payment-item-${payRef}"]`).count()) === 1, "Payment receipt listed in Bookings / Payments (Demo)");
check((await page.locator(`[data-testid="inquiry-item-${inqRef}"]`).count()) === 1, "Inquiry request listed in Bookings / Payments (Demo)");
const bookingsText = await txt('[data-testid="bookings-payments"]');
check(
  bookingsText.includes("Bookings / Payments (Demo)") &&
    bookingsText.includes("Payment receipts") &&
    bookingsText.includes("Inquiry requests"),
  "Bookings / Payments (Demo) sections rendered"
);
await shot("ph-golf-bookings-preview.png");

// Reload → payment + inquiry + draft persist
await page.reload({ waitUntil: "networkidle" });
await waitVisible('[data-testid="panel-quote"]');
await page.waitForTimeout(400);
check((await page.locator(`[data-testid="payment-item-${payRef}"]`).count()) === 1, "Payment receipt persists after reload");
check((await page.locator(`[data-testid="inquiry-item-${inqRef}"]`).count()) === 1, "Inquiry request persists after reload");
check(
  (await page.locator('[data-testid="inq-name"]').inputValue()) === "Alex Kim" &&
    (await page.locator('[data-testid="inq-contact"]').inputValue()) === "alex@example.com",
  "Inquiry form draft persists after reload"
);
check((await page.locator('[data-testid="inq-lang-ko"]').getAttribute("aria-pressed")) === "true", "Reply language choice persists after reload");
check(
  await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow after reload with bookings listed"
);

/* -------------------------------------------------------------------------- */
section("08 · 한국어 모드 — full bilingual coverage");
// Go to Overview, switch to Korean
await click('[data-testid="bottomnav-overview"]');
await instantTop();
await click('[data-testid="lang-ko"]');
await page.waitForTimeout(350);
check((await page.getAttribute("html", "lang")) === "ko", "html lang = ko after toggle");
check((await txt('[data-testid="hero-title"]')) === "따가이따이 & 마닐라", "KO hero title");
check((await txt('[data-testid="hero-sub"]')).includes("따알 화산 호수 뷰"), "KO hero subtitle");
check((await bodyText()).includes("PH Golf Tour"), "Brand wordmark PH Golf Tour kept in KO mode");
check((await bodyText()).includes("2026 필리핀 골프 가이드"), "KO brand tag");
check((await bodyText()).includes("골프 지역 선택"), "KO overview heading");
check((await bodyText()).includes("이 지역 둘러보기"), "KO explore button");
check((await bodyText()).includes("3박 4일 최소 예상"), "KO starting-budget label");
check((await bodyText()).includes("1인 기준 · 예상 (2라운드, 2인 1실)"), "KO per-golfer note");
check((await bodyText()).includes("가성비 최고") && (await bodyText()).includes("비치 리조트"), "KO region vibe tags");
check((await bodyText()).includes("골프장 3곳 · 호텔 2곳 · 맛집·밤문화 5곳"), "KO included counts");
check((await bodyText()).includes("선택됨"), "KO Selected badge");
check((await txt('[data-testid="hub-title-clark"]')) === "클라크 & 앙헬레스", "KO Clark card title");
check((await txt('[data-testid="hub-title-cebu"]')) === "세부 & 막탄", "KO Cebu card title");
check((await txt('[data-testid="hub-from-tagaytay"]')) === "$975", "KO hub budget formatted in currency");
const koOverviewText = await bodyText();
for (const en of ["Choose your golf region", "Explore this region", "Selected", "3N4D from", "per golfer · est."]) {
  check(!koOverviewText.includes(en), `KO overview has no English leftover: "${en}"`);
}
check(await allImagesLoaded(), "Images still load in KO");
check(
  await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow at 390px (KO overview)"
);
await instantTop();
await shot("ph-golf-preview-korean.png");

// Itinerary KO
await click('[data-testid="bottomnav-itinerary"]');
await waitVisible('[data-testid="panel-itinerary"]');
let koText = await bodyText();
for (const s of ["일자별 일정", "1일차", "4일차", "마닐라 도착 → 따가이따이", "선택한 라운드", "희망 티오프:", "라운드 예상"]) {
  check(koText.includes(s), `KO itinerary contains "${s}"`);
}
for (const en of ["Day-by-Day Plan", "Day 1", "Your selected rounds", "Preferred tee-off"]) {
  check(!koText.includes(en), `KO itinerary has no English leftover: "${en}"`);
}

// Courses KO
await click('[data-testid="bottomnav-courses"]');
await waitVisible('[data-testid="panel-courses"]');
koText = await bodyText();
for (const s of [
  "골프장 선택",
  "2곳 선택됨",
  "포함할 골프장을 탭하세요",
  "월요일 휴장 · 회원 동반/에이전시 부킹 필수",
  "화요일 휴장 · 일반 관광객 부킹 가능",
  "희망 티오프 시간",
  "휴장일 확인",
  "선택한 날짜에는 휴장일이 겹치지 않습니다.",
  "/라운드 예상",
]) {
  check(koText.includes(s), `KO courses contains "${s}"`);
}
for (const en of [
  "Select Courses",
  "Preferred Tee-Off Time",
  "Closed-day check",
  "No closed-day conflicts",
  "round est.",
  "Closed Monday",
]) {
  check(!koText.includes(en), `KO courses has no English leftover: "${en}"`);
}
// Conflict alert in Korean: pick a Sunday start → Tuesday closure
await click('[data-testid="bottomnav-quote"]');
await page.locator('[data-testid="qt-date"]').fill("2027-01-24");
await page.waitForTimeout(300);
const koAlert = await page.locator('[data-testid="qt-conflict-alert"]').first().innerText();
check(
  koAlert.includes("여행 기간 중 2027년 1월 26일(화)은(는)") && koAlert.includes("의 휴장일입니다"),
  `KO closed-day alert wording: "${koAlert}"`
);
const koPreview = await txt('[data-testid="summary-preview"]');
check(koPreview.includes("⚠ 휴장일 알림"), "KO summary includes closed-day alert line");
check(koPreview.includes("2027년 1월 26일(화)"), "KO summary alert has Korean date");
await page.locator('[data-testid="qt-date"]').fill("2027-01-21");
await page.waitForTimeout(300);

// Stay KO
await click('[data-testid="bottomnav-stay"]');
await waitVisible('[data-testid="panel-stay"]');
koText = await bodyText();
for (const s of [
  "항공편 (인천 직항)",
  "출국",
  "저녁 편",
  "귀국",
  "대한항공 KE615",
  "호텔 등급 선택",
  "럭셔리 5성",
  "컴포트 4성",
  "1인 1박",
  "가격은 2인 1실(트윈) 기준",
]) {
  check(koText.includes(s), `KO stay contains "${s}"`);
}
for (const en of ["Flights (ICN Nonstop)", "Select Hotel Tier", "Outbound", "Luxury 5★", "night room (twin share)"]) {
  check(!koText.includes(en), `KO stay has no English leftover: "${en}"`);
}

// Food KO
await click('[data-testid="bottomnav-food"]');
await waitVisible('[data-testid="panel-food"]');
koText = await bodyText();
for (const s of ["맛집 & 나이트라이프", "2곳 저장됨", "저장됨", "따알 호수 파노라마 뷰", "식사·나이트라이프 비용은 견적의 1인 1박당 예산"]) {
  check(koText.includes(s), `KO food contains "${s}"`);
}
for (const en of ["Restaurants & Nightlife", "bookmarked", "Bookmark", "Dining · View"]) {
  check(!koText.includes(en), `KO food has no English leftover: "${en}"`);
}
await click('[data-testid="fav-taza"]');
check((await txt('[data-testid="food-fav-count"]')) === "3곳 저장됨", "KO bookmark count updates (3곳 저장됨)");
await click('[data-testid="fav-taza"]');

// Quote KO
await click('[data-testid="bottomnav-quote"]');
await waitVisible('[data-testid="panel-quote"]');
koText = await bodyText();
for (const s of [
  "여행 견적 & 문의",
  "여행 조건",
  "인원(명)",
  "숙박(박)",
  "여행 시작일",
  "여행 기간: 2027년 1월 21일(목) ~ 24일(일)",
  "통화",
  "식사·나이트라이프 예산 (1인 1박)",
  "희망 날짜 / 요청 메모",
  "문의서 언어",
  "비용 내역 (1인 기준)",
  "항공 — 왕복 예상",
  "그린피 & 캐디",
  "2라운드",
  "호텔 — 2인 1실",
  "전용 밴 이동",
  "공항 ↔ 호텔 ↔ 골프장",
  "식사·나이트라이프 예산",
  "1인 3박 × 1박 $45",
  "1인 예상가 (항공 포함)",
  "전체 합계 (5명)",
  "저장 & 공유",
  "문의 요약 복사",
  "여행 계획 저장",
  "데모 모드 — 계획은 이 브라우저/기기(localStorage)에만 저장됩니다",
  "문의 요약 미리보기",
  "저장한 여행 계획",
  "1개 저장됨",
  "불러오기",
  "삭제",
  "2026년 공개 가이드 요금 기준 추정치입니다",
]) {
  check(koText.includes(s), `KO quote contains "${s}"`);
}
for (const en of [
  "Trip Estimate & Inquiry",
  "Cost Breakdown",
  "Copy Inquiry Summary",
  "Save Trip Plan",
  "Saved Trip Plans",
  "Demo mode",
  "Est. per golfer",
  "Group total",
  "Green fees",
  "Private van transfers",
  "nights ×",
  "Inquiry summary preview",
]) {
  check(!koText.includes(en), `KO quote has no English leftover: "${en}"`);
}
check((await txt('[data-testid="qt-per-total"]')) === "$1,080", "KO quote total format unchanged ($1,080)");
check((await txt('[data-testid="summary-preview"]')).includes("PH GOLF TOUR — 여행 문의서"), "KO UI preview defaults to saved inquiry lang (KO)");

// KO: Direct Inquiry panel + Bookings / Payments card
for (const s of [
  "직접 문의",
  "연락처를 입력한 뒤 이메일·카카오톡·왓츠앱·메신저로 전체 여행 요약을 한 번에 보내세요.",
  "데모 연락처 — 관리자가 src/lib/contact.ts 또는 Vercel 환경변수를 수정해야 합니다",
  "이름",
  "연락처 (이메일 / 전화 / 카카오 ID)",
  "희망 회신 언어",
  "추가 메모 (선택)",
  "문의 보내기",
  "이메일",
  "카카오톡 오픈채팅",
  "왓츠앱",
  "메신저",
  "문의 요청 저장 (데모)",
  "전체 여행 요약과 비용 내역이 자동으로 함께 첨부됩니다.",
  "예약 · 결제 내역 (데모)",
  "결제 영수증",
  "문의 요청",
  "예약금 결제",
  "20% 예약금",
  "해외 카드",
  "샌드박스",
]) {
  check(koText.includes(s), `KO quote contains new feature text: "${s}"`);
}
for (const en of [
  "Direct Inquiry",
  "Pay Deposit / Book",
  "Booking Deposit",
  "Bookings / Payments",
  "Payment receipts",
  "Inquiry requests",
  "Save Inquiry Request",
  "Preferred reply language",
  "Demo contact",
  "KakaoTalk Open Chat",
]) {
  check(!koText.includes(en), `KO quote new features have no English leftover: "${en}"`);
}
await scrollToEl('[data-testid="direct-inquiry"]', 8);
const koInqPanel = await txt('[data-testid="direct-inquiry"]');
check(
  koInqPanel.includes("직접 문의") && koInqPanel.includes("문의 요청 저장 (데모)") && koInqPanel.includes("카카오톡 오픈채팅"),
  "KO Direct Inquiry panel fully localized"
);
for (const en of ["Direct Inquiry", "Save Inquiry Request", "Preferred reply language", "Demo contact"]) {
  check(!koInqPanel.includes(en), `KO Direct Inquiry has no English leftover: "${en}"`);
}
await shotEl('[data-testid="direct-inquiry"]', "ph-golf-inquiry-preview-ko.png");

// KO: payment modal
await scrollToEl('[data-testid="qt-breakdown"]', 8);
await click('[data-testid="qt-pay-cta"]');
await waitVisible('[data-testid="payment-modal"]');
const koModal = await txt('[data-testid="payment-modal"]');
for (const s of [
  "예약금 · 결제",
  "샌드박스 · 테스트 모드 — 실제 청구 없음",
  "결제 금액",
  "20% 예약금",
  "100% 전액 결제",
  "결제 통화",
  "결제 수단",
  "환율 스냅샷 (플래닝 환율): $1 = ₩1,420 = ₱58",
  "글로벌 · USD — Stripe / PayPal",
  "해외 카드",
  "$1,080",
]) {
  check(koModal.includes(s), `KO payment modal contains "${s}"`);
}
for (const en of [
  "Booking Deposit",
  "Full Estimate",
  "SANDBOX / TEST MODE",
  "Payment method",
  "Payment amount",
  "Group total",
  "International card",
]) {
  check(!koModal.includes(en), `KO payment modal has no English leftover: "${en}"`);
}
await click('[data-testid="pay-currency-KRW"]');
await click('[data-testid="pay-method-kakaopay"]');
const koModalKrw = await txt('[data-testid="payment-modal"]');
check(koModalKrw.includes("₩1,533,600"), "KO KRW deposit amount = ₩1,533,600");
check(
  koModalKrw.includes("한국 · KRW — PortOne V2") &&
    koModalKrw.includes("카카오페이") &&
    koModalKrw.includes("네이버페이") &&
    koModalKrw.includes("토스페이") &&
    koModalKrw.includes("신용 / 체크카드"),
  "KO KRW methods localized (PortOne V2)"
);
check(koModalKrw.includes("4개 수단"), "KO method count shown (4개 수단)");
await page.waitForTimeout(200);
await shot("ph-golf-payment-preview-ko.png");
await click('[data-testid="pay-close"]');
check((await page.locator('[data-testid="payment-modal"]').count()) === 0, "KO payment modal closes");

await waitToastGone();
await instantTop();
await scrollToEl('[data-testid="quote-inputs"]', 4);
await shot("ph-golf-preview-korean-quote.png");
await scrollToEl('[data-testid="qt-breakdown"]', 8);
await shot("ph-golf-preview-korean-breakdown.png");
await scrollToEl('[data-testid="quote-share"]', 10);
await shot("ph-golf-preview-korean-share.png");

// KO save flow toast + confirmation
await click('[data-testid="qt-save"]');
await page.waitForTimeout(300);
check((await txt('[data-testid="toast"]')).includes("이 기기에 여행 계획을 저장했습니다"), "KO save toast");
check((await txt('[data-testid="save-confirmation"]')).includes("이 기기에 여행 계획을 저장했습니다 · 번호 PGT-"), "KO save confirmation");
const koStored = await ls();
check(koStored.lang === "ko", "Persisted lang = ko in localStorage");

// KO empty state: delete all saved plans
let guard = 0;
while ((await page.locator('[data-testid^="saved-item-"]').count()) > 0 && guard < 10) {
  const del = page.locator('[data-testid^="saved-delete-"]').first();
  await del.click();
  await page.waitForTimeout(200);
  guard++;
}
check((await page.locator('[data-testid="saved-empty"]').count()) === 1, "All saved plans deletable → empty state");
koText = await txt('[data-testid="saved-empty"]');
check(koText.includes("저장한 여행 계획이 없습니다") && koText.includes("인원·날짜·골프장을 설정한 뒤"), "KO empty state copy");
check(!koText.includes("No saved trip plans yet"), "KO empty state has no English leftover");

// Toggle back to EN and verify
await click('[data-testid="lang-en"]');
await page.waitForTimeout(300);
check((await page.getAttribute("html", "lang")) === "en", "html lang = en after switching back");
check((await bodyText()).includes("Trip Estimate & Inquiry"), "EN quote restored after toggle back");
check((await txt('[data-testid="saved-empty"]')).includes("No saved trip plans yet"), "EN empty state copy");
check(
  (await txt('[data-testid="summary-preview"]')).includes("PH GOLF TOUR — TRIP INQUIRY"),
  "EN summary preview after switching back (inquiry lang EN)"
);
// Toggle to Korean again to verify persistence after reload
await click('[data-testid="lang-ko"]');
await page.reload({ waitUntil: "networkidle" });
await waitVisible('[data-testid="panel-quote"]');
await page.waitForTimeout(350);
check((await page.getAttribute("html", "lang")) === "ko", "Persisted lang = ko after reload");
check((await txt('[data-testid="hero-title"]')) === "따가이따이 & 마닐라", "Persisted KO view after reload");
// Back to English for desktop context (new context anyway)
await click('[data-testid="lang-en"]');

/* -------------------------------------------------------------------------- */
section("09 · PWA manifest & icons");
const assetChecks = await page.evaluate(async () => {
  const out = [];
  for (const url of [
    "/manifest.json",
    "/icon-192.png",
    "/icon-512.png",
    "/icon-1024.png",
    "/apple-touch-icon.png",
    "/icon-maskable-192.png",
    "/icon-maskable-512.png",
    "/images/clark.jpg",
    "/images/tagaytay.webp",
    "/images/cebu.jpg",
  ]) {
    const res = await fetch(url);
    out.push({ url, status: res.status, type: res.headers.get("content-type") || "" });
  }
  const manifest = await (await fetch("/manifest.json")).json();
  return { out, manifest };
});
for (const a of assetChecks.out) {
  check(a.status === 200, `Asset ${a.url} → 200 (${a.type})`);
}
const manifest = assetChecks.manifest;
check(manifest.display === "standalone", "Manifest display = standalone");
check(manifest.theme_color === "#16A34A" && manifest.background_color === "#FFFFFF", "Manifest theme/background colors (Clean Modern #16A34A / #FFFFFF)");
check(manifest.icons.length === 5, "Manifest lists 5 icons (any + maskable + apple)");
const headMeta = await page.evaluate(() => ({
  appleCapable: document.querySelector('meta[name="apple-mobile-web-app-capable"]')?.getAttribute("content"),
  appleTitle: document.querySelector('meta[name="apple-mobile-web-app-title"]')?.getAttribute("content"),
  themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute("content"),
  viewport: document.querySelector('meta[name="viewport"]')?.getAttribute("content"),
  manifest: document.querySelector('link[rel="manifest"]')?.getAttribute("href"),
  appleIcon: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href"),
}));
check(headMeta.appleCapable === "yes", "apple-mobile-web-app-capable = yes");
check(headMeta.appleTitle === "PH Golf Tour", "apple-mobile-web-app-title = PH Golf Tour");
check(headMeta.themeColor === "#16A34A", "theme-color = #16A34A");
check((headMeta.viewport || "").includes("viewport-fit=cover"), "viewport-fit=cover present");
check(headMeta.manifest === "/manifest.json", "manifest link present");
check((headMeta.appleIcon || "").includes("apple-touch-icon"), "apple-touch-icon link present");

/* -------------------------------------------------------------------------- */
section("10 · Desktop 1280×800 overview");
const dctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US" });
const dpage = await dctx.newPage();
const dConsoleErrors = [];
dpage.on("console", (m) => {
  if (m.type() === "error") dConsoleErrors.push(m.text());
});
dpage.on("pageerror", (e) => dConsoleErrors.push("PAGEERROR " + e.message));
await dpage.goto(BASE + "/", { waitUntil: "networkidle" });
await dpage.locator('[data-testid="hero-title"]').waitFor({ state: "visible" });
await dpage.waitForTimeout(400);
check((await dpage.locator('[data-testid="section-nav"]').isVisible()), "Desktop section nav visible");
check((await dpage.locator('[data-testid="bottom-nav"]').isVisible()) === false, "Mobile bottom nav hidden on desktop");
check((await dpage.locator('[data-testid="estimator-sidebar"]').isVisible()) === false, "Overview is full-width (no sidebar on hub)");
const cards = await dpage.locator('[data-testid^="hub-card-"]').evaluateAll((els) =>
  els.map((el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) };
  })
);
check(cards.length === 3 && cards.every((c) => c.y === cards[0].y) && cards[0].w > 280, `Desktop hub shows 3 side-by-side cards (w=${cards.map((c) => c.w).join("/")})`);
check(
  await dpage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow at 1280px"
);
await dpage.screenshot({ path: path.join(SHOTS, "ph-golf-preview-desktop.png") });
console.log("shot:", path.join(SHOTS, "ph-golf-preview-desktop.png"));
await dpage.screenshot({ path: path.join(SHOTS, "ph-golf-preview-desktop-full.png"), fullPage: true });

// Sidebar estimator on section tabs + course interaction
await dpage.locator('[data-testid="nav-courses"]').click();
await dpage.locator('[data-testid="panel-courses"]').waitFor({ state: "visible" });
await dpage.waitForTimeout(300);
check(await dpage.locator('[data-testid="estimator-sidebar"]').isVisible(), "Sidebar estimator visible on courses tab (desktop)");
check((await dpage.locator('[data-testid="sidebar-per-total"]').innerText()).trim() === "$990", "Sidebar default per-golfer = $990 (260+295+225+75+135)");
await dpage.locator('[data-testid="course-highlands"]').click();
await dpage.waitForTimeout(250);
check((await dpage.locator('[data-testid="sidebar-per-total"]').innerText()).trim() === "$1,160", "Sidebar updates after adding Highlands → $1,160");
await dpage.locator('[data-testid="open-quote"]').click();
await dpage.locator('[data-testid="panel-quote"]').waitFor({ state: "visible" });
check(await dpage.locator('[data-testid="qt-breakdown"]').isVisible(), "Open full quote navigates to quote tab");
await dpage.waitForTimeout(700);
await dpage.evaluate(() => {
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
});
await dpage.waitForTimeout(300);
await dpage.screenshot({ path: path.join(SHOTS, "ph-golf-preview-desktop-quote.png"), fullPage: false });
console.log("shot:", path.join(SHOTS, "ph-golf-preview-desktop-quote.png"));
await dpage.screenshot({ path: path.join(SHOTS, "ph-golf-preview-desktop-quote-full.png"), fullPage: true });
await dctx.close();

/* -------------------------------------------------------------------------- */
section("10b · Dark mode smoke test (prefers-color-scheme: dark, 390×844)");
const darkCtx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
  colorScheme: "dark",
});
const darkPage = await darkCtx.newPage();
const darkErrors = [];
darkPage.on("console", (m) => {
  if (m.type() === "error") darkErrors.push(m.text());
});
darkPage.on("pageerror", (e) => darkErrors.push(e.message));
await darkPage.goto(BASE + "/", { waitUntil: "networkidle" });
await darkPage.locator('[data-testid="hero-title"]').waitFor({ state: "visible" });
await darkPage.waitForTimeout(350);
const darkBg = await darkPage.evaluate(() => getComputedStyle(document.body).backgroundColor);
check(darkBg === "rgb(11, 17, 32)", `Dark mode body background applies (${darkBg})`);
check(
  await darkPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow in dark mode"
);
await darkPage.screenshot({ path: path.join(SHOTS, "ph-golf-preview-dark.png") });
console.log("shot:", path.join(SHOTS, "ph-golf-preview-dark.png"));
await darkPage.locator('[data-testid="bottomnav-quote"]').click();
await darkPage.locator('[data-testid="panel-quote"]').waitFor({ state: "visible" });
await darkPage.waitForTimeout(400);
await darkPage.screenshot({ path: path.join(SHOTS, "ph-golf-preview-dark-quote.png") });
check(darkErrors.length === 0, `No console/page errors in dark mode (${darkErrors.length})${darkErrors.length ? " :: " + darkErrors.join(" | ") : ""}`);
await darkCtx.close();

/* -------------------------------------------------------------------------- */
section("10c · Clean Modern v3 redesign — top bar, quick search, pills, photo cards");
const v3ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
});
const v3 = await v3ctx.newPage();
const v3Errors = [];
v3.on("console", (m) => {
  if (m.type() === "error") v3Errors.push(m.text());
});
v3.on("pageerror", (e) => v3Errors.push("PAGEERROR " + e.message));
const v3ls = () => v3.evaluate(() => JSON.parse(localStorage.getItem("pgt.v1.state") || "null"));
const v3Txt = async (sel) => (await v3.locator(sel).first().innerText()).trim();
const v3WaitToastGone = async () => {
  await v3
    .waitForFunction(() => !document.querySelector('[data-testid="toast"]'), null, { timeout: 8000 })
    .catch(() => {});
  await v3.waitForTimeout(150);
};
await v3.goto(BASE + "/", { waitUntil: "networkidle" });
await v3.locator('[data-testid="hero-title"]').waitFor({ state: "visible" });
await v3.waitForTimeout(500);

// --- White Clean Modern canvas + sticky white top bar ---
const v3Styles = await v3.evaluate(() => {
  const topbar = document.querySelector('[data-testid="topbar"]');
  const body = getComputedStyle(document.body);
  const tb = topbar ? getComputedStyle(topbar) : null;
  return {
    bodyBg: body.backgroundColor,
    bodyColor: body.color,
    topbarPos: tb?.position,
    topbarBg: tb?.backgroundColor,
    topbarHeight: Math.round(topbar?.getBoundingClientRect().height ?? 0),
  };
});
check(v3Styles.bodyBg === "rgb(255, 255, 255)", `Light theme body background is crisp white (${v3Styles.bodyBg})`);
check(v3Styles.bodyColor === "rgb(17, 24, 39)", `Body ink is dark slate #111827 (${v3Styles.bodyColor})`);
check(v3Styles.topbarPos === "sticky", "Top bar is sticky");
check(v3Styles.topbarBg === "rgb(255, 255, 255)", `Top bar is crisp white (${v3Styles.topbarBg})`);
check(
  v3Styles.topbarHeight >= 56 && v3Styles.topbarHeight <= 72,
  `Top bar is compact (${v3Styles.topbarHeight}px)`
);
check(await v3.locator('[data-testid="brand-crest"]').first().isVisible(), "Green flag brand mark visible in top bar");
check((await v3Txt('[data-testid="topbar"]')).includes("PH Golf Tour"), "Top bar shows the PH Golf Tour wordmark");
const v3Lang = (await v3Txt('[data-testid="lang-toggle"]')).replace(/\s+/g, " ");
check(v3Lang.includes("EN") && v3Lang.includes("한국어"), "Rounded language pill shows EN and 한국어");
// Top bar stays pinned while scrolling
await v3.evaluate(() => {
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 600);
});
await v3.waitForTimeout(250);
const topbarTop = await v3.evaluate(() =>
  Math.round(document.querySelector('[data-testid="topbar"]').getBoundingClientRect().top)
);
check(topbarTop === 0, `Top bar stays pinned at the top while scrolling (top=${topbarTop})`);
await v3.evaluate(() => window.scrollTo(0, 0));
await v3.waitForTimeout(250);

// --- Region filter pills with pin icons ---
check((await v3.locator('[data-testid^="region-tab-"]').count()) === 3, "3 region filter pills rendered");
check(
  (await v3.locator('[data-testid="region-tab-tagaytay"]').getAttribute("aria-pressed")) === "true",
  "Tagaytay pill is active by default"
);
const pillStyle = await v3.locator('[data-testid="region-tab-tagaytay"]').evaluate((el) => {
  const cs = getComputedStyle(el);
  return { bg: cs.backgroundColor, border: cs.borderColor, color: cs.color };
});
check(pillStyle.bg === "rgb(236, 253, 245)", `Active pill uses soft green tint #ECFDF5 (${pillStyle.bg})`);
check(pillStyle.border === "rgb(22, 163, 74)" && pillStyle.color === "rgb(21, 128, 61)", "Active pill has #16A34A border + #15803D text");
check(
  (await v3.locator('[data-testid="region-tab-tagaytay"] svg').count()) === 1,
  "Region pills include a pin icon"
);

// --- Photo cards: rating/meta line, green price, heart save, Book Now ---
check((await v3Txt('[data-testid="hub-meta-tagaytay"]')).includes("4.9"), "Card shows guide rating 4.9");
check(
  (await v3Txt('[data-testid="hub-meta-tagaytay"]')).includes("3N4D · Flight + Hotel"),
  "Card metadata line shows 3N4D · Flight + Hotel"
);
const priceStyle = await v3.locator('[data-testid="hub-from-tagaytay"]').evaluate((el) => {
  const cs = getComputedStyle(el);
  return { color: cs.color, weight: Number(cs.fontWeight) };
});
check(priceStyle.color === "rgb(22, 163, 74)", `Card price is bold leaf green #16A34A (${priceStyle.color})`);
check(priceStyle.weight >= 700, `Card price is bold (${priceStyle.weight})`);
check((await v3Txt('[data-testid="hub-from-tagaytay"]')) === "$975", "Card price is $975 for Tagaytay");
check((await v3Txt('[data-testid="hub-book-tagaytay"]')) === "Book Now", "Card shows a Book Now CTA");

// Heart save toggle + persistence
check(
  (await v3.locator('[data-testid="hub-save-tagaytay"]').getAttribute("aria-pressed")) === "false",
  "Heart save toggle starts unsaved"
);
await v3.locator('[data-testid="hub-save-tagaytay"]').click();
await v3.waitForTimeout(300);
check(
  (await v3.locator('[data-testid="hub-save-tagaytay"]').getAttribute("aria-pressed")) === "true",
  "Heart toggle marks Tagaytay saved"
);
check((await v3Txt('[data-testid="toast"]')).includes("Saved Tagaytay to your favorites."), "Saving a region shows a toast");
let v3st = await v3ls();
check(v3st && v3st.savedRegions.includes("tagaytay"), "Saved region persisted in localStorage");
await v3.reload({ waitUntil: "networkidle" });
await v3.locator('[data-testid="hero-title"]').waitFor({ state: "visible" });
await v3.waitForTimeout(450);
check(
  (await v3.locator('[data-testid="hub-save-tagaytay"]').getAttribute("aria-pressed")) === "true",
  "Saved heart persists after reload"
);
await v3.locator('[data-testid="hub-save-tagaytay"]').click();
await v3.waitForTimeout(250);
check(
  (await v3.locator('[data-testid="hub-save-tagaytay"]').getAttribute("aria-pressed")) === "false",
  "Heart toggle can un-save a region"
);
await v3WaitToastGone();

// Quick search pill bar: opens region / date / golfer controls and applies them
check(
  (await v3Txt('[data-testid="qs-toggle"]')).includes("Where to play? · Dates · Golfers"),
  "Quick search pill shows the compact 'Where to play? · Dates · Golfers' placeholder"
);
await v3.locator('[data-testid="qs-toggle"]').click();
await v3.locator('[data-testid="qs-panel"]').waitFor({ state: "visible" });
check((await v3.locator('[data-testid^="qs-region-"]').count()) === 3, "Quick search opens region pills");
check((await v3Txt('[data-testid="qs-golfers"]')) === "4", "Quick search golfers starts at 4");
await v3.locator('[data-testid="qs-region-cebu"]').click();
await v3.locator('[data-testid="qs-date"]').fill("2027-02-05");
await v3.locator('[data-testid="qs-golfers-plus"]').click();
await v3.waitForTimeout(250);
check((await v3Txt('[data-testid="qs-golfers"]')) === "5", "Quick search golfers + → 5");
check((await v3Txt('[data-testid="qs-date-note"]')).includes("Feb 5"), "Quick search shows the formatted trip date range");
await v3.locator('[data-testid="qs-submit"]').click();
await v3.waitForTimeout(450);
check((await v3.locator('[data-testid="qs-panel"]').count()) === 0, "Search trips closes the quick-search panel");
check((await v3Txt('[data-testid="hero-title"]')) === "Cebu & Mactan", "Quick search applies region Cebu to the page");
check(await v3.locator('[data-testid="panel-overview"]').isVisible(), "Search trips lands on the trip cards (Overview)");
v3st = await v3ls();
check(
  v3st && v3st.region === "cebu" && v3st.golfers === 5 && v3st.startDate === "2027-02-05",
  "Quick search updates persisted region / date / golfers"
);

// Reset back to the default planning state via the same quick-search controls
await v3.locator('[data-testid="qs-toggle"]').click();
await v3.locator('[data-testid="qs-region-tagaytay"]').click();
await v3.locator('[data-testid="qs-date"]').fill("");
await v3.locator('[data-testid="qs-golfers-minus"]').click();
await v3.locator('[data-testid="qs-submit"]').click();
await v3.waitForTimeout(450);
check((await v3Txt('[data-testid="hero-title"]')) === "Tagaytay & Manila", "Quick search resets back to Tagaytay");

// Book Now selects the region and opens the booking quote
await v3.locator('[data-testid="hub-book-clark"]').click();
await v3.locator('[data-testid="panel-quote"]').waitFor({ state: "visible" });
check((await v3Txt('[data-testid="hero-title"]')) === "Clark & Angeles", "Book Now selects that card's region");
check(await v3.locator('[data-testid="panel-quote"]').isVisible(), "Book Now opens the booking quote tab");
check(
  await v3.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow on the quote after Book Now"
);
await v3.locator('[data-testid="bottomnav-overview"]').click();
await v3.locator('[data-testid="panel-overview"]').waitFor({ state: "visible" });
await v3.waitForTimeout(350);
await v3.locator('[data-testid="region-tab-tagaytay"]').click();
await v3.waitForTimeout(350);
await v3.evaluate(() => {
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
});
await v3.waitForTimeout(250);
check(
  (await v3Txt('[data-testid="hero-title"]')) === "Tagaytay & Manila" &&
    (await v3.locator('[data-testid="region-tab-tagaytay"]').getAttribute("aria-pressed")) === "true",
  "Region pill switch back to Tagaytay restores the default view"
);

// Active bottom-nav tab uses leaf green
await v3.locator('[data-testid="bottomnav-courses"]').click();
await v3.waitForTimeout(350);
const activeTabStyle = await v3.locator('[data-testid="bottomnav-courses"]').evaluate((el) => {
  const cs = getComputedStyle(el);
  return { color: cs.color, bg: cs.backgroundColor };
});
check(activeTabStyle.color === "rgb(22, 163, 74)", `Bottom-nav active icon/label is leaf green (${activeTabStyle.color})`);
check(activeTabStyle.bg === "rgba(0, 0, 0, 0)", "Bottom-nav active tab has a clean, unboxed label");
check(
  (await v3.locator('[data-testid="bottom-nav"] > button').count()) === 6,
  "Bottom nav keeps all 6 app tabs"
);
await v3.locator('[data-testid="bottomnav-overview"]').click();
await v3.waitForTimeout(350);

// Contrast audit for the key Clean Modern text / surface pairs
const contrastPairs = await v3.evaluate(() => {
  const parse = (c) => c.match(/[\d.]+/g).map(Number).slice(0, 3);
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const l1 = lum(parse(a));
    const l2 = lum(parse(b));
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
  };
  const effBg = (el) => {
    let n = el;
    while (n) {
      const bg = getComputedStyle(n).backgroundColor;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return bg;
      n = n.parentElement;
    }
    return "rgb(255, 255, 255)";
  };
  const out = [];
  const add = (name, sel, min, ownBg) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const cs = getComputedStyle(el);
    out.push({ name, ratio: ratio(cs.color, ownBg ? cs.backgroundColor : effBg(el)), min });
  };
  add("hero title on white", '[data-testid="hero-title"]', 4.5);
  add("muted subtitle on white", '[data-testid="hero-sub"]', 4.5);
  add("card title on white", '[data-testid="hub-title-tagaytay"]', 4.5);
  add("green price (large bold)", '[data-testid="hub-from-tagaytay"]', 3);
  add("Book Now button", '[data-testid="hub-book-tagaytay"]', 4.5, true);
  add("active region pill", '[data-testid="region-tab-tagaytay"]', 4.5, true);
  return out;
});
for (const p of contrastPairs) {
  check(p.ratio >= p.min, `Contrast ${p.min}:1 ✓ ${p.name} (${p.ratio}:1)`);
}

// --- Final Clean Modern v3 screenshots ---
await v3.evaluate(() => {
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
});
await v3.waitForTimeout(300);
await v3.screenshot({ path: path.join(SHOTS, "ph-golf-v3-home-en.png") });
console.log("shot:", path.join(SHOTS, "ph-golf-v3-home-en.png"));

await v3.locator('[data-testid="lang-ko"]').click();
await v3.waitForTimeout(500);
await v3.evaluate(() => window.scrollTo(0, 0));
await v3.waitForTimeout(250);
check(
  (await v3Txt('[data-testid="qs-toggle"]')).includes("어디로 갈까요? · 날짜 · 인원"),
  "Quick search placeholder is localized in 한국어"
);
check((await v3Txt('[data-testid="topbar"]')).includes("2026 필리핀 골프 가이드"), "Top bar tagline is localized in 한국어");
await v3.screenshot({ path: path.join(SHOTS, "ph-golf-v3-home-kr.png") });
console.log("shot:", path.join(SHOTS, "ph-golf-v3-home-kr.png"));

await v3.locator('[data-testid="lang-en"]').click();
await v3.waitForTimeout(350);
await v3.locator('[data-testid="bottomnav-courses"]').click();
await v3.locator('[data-testid="panel-courses"]').waitFor({ state: "visible" });
await v3.waitForTimeout(500);
await v3.evaluate(() => window.scrollTo(0, 0));
await v3.waitForTimeout(250);
await v3.screenshot({ path: path.join(SHOTS, "ph-golf-v3-courses.png") });
console.log("shot:", path.join(SHOTS, "ph-golf-v3-courses.png"));
check(v3Errors.length === 0, `No console/page errors in redesign pass (${v3Errors.length})${v3Errors.length ? " :: " + v3Errors.join(" | ") : ""}`);
await v3ctx.close();

// Fresh desktop context for the 1280×800 Clean Modern screenshot
const v3dctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US" });
const v3d = await v3dctx.newPage();
const v3dErrors = [];
v3d.on("console", (m) => {
  if (m.type() === "error") v3dErrors.push(m.text());
});
v3d.on("pageerror", (e) => v3dErrors.push("PAGEERROR " + e.message));
await v3d.goto(BASE + "/", { waitUntil: "networkidle" });
await v3d.locator('[data-testid="hero-title"]').waitFor({ state: "visible" });
await v3d.waitForTimeout(600);
check(
  await v3d.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  "No horizontal overflow at 1280px (v3 desktop)"
);
check(
  (await v3d.locator('[data-testid="hub-card-tagaytay"]').evaluate((el) => Math.round(el.getBoundingClientRect().width))) >= 300,
  "Desktop trip cards are large photo cards (≥300px wide)"
);
await v3d.screenshot({ path: path.join(SHOTS, "ph-golf-v3-desktop.png") });
console.log("shot:", path.join(SHOTS, "ph-golf-v3-desktop.png"));
check(v3dErrors.length === 0, `No console/page errors on v3 desktop (${v3dErrors.length})${v3dErrors.length ? " :: " + v3dErrors.join(" | ") : ""}`);
await v3dctx.close();

/* -------------------------------------------------------------------------- */
section("11 · Console / network health");
check(pageErrors.length === 0, `No page errors (${pageErrors.length})`);
check(consoleErrors.length === 0, `No console errors on mobile (${consoleErrors.length})${consoleErrors.length ? " :: " + consoleErrors.join(" | ") : ""}`);
check(badResponses.length === 0, `No failed/4xx+ requests on mobile (${badResponses.length})${badResponses.length ? " :: " + badResponses.join(" | ") : ""}`);
check(dConsoleErrors.length === 0, `No console errors on desktop (${dConsoleErrors.length})${dConsoleErrors.length ? " :: " + dConsoleErrors.join(" | ") : ""}`);

await ctx.close();
await browser.close();

/* -------------------------------------------------------------------------- */
const failed = results.filter((r) => !r.ok);
console.log(`\n========== SUMMARY: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed ==========`);
if (failed.length) {
  for (const f of failed) console.log("FAILED:", f.msg);
  process.exit(1);
}
