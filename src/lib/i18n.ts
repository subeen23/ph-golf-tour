import type { Lang } from "./types";

export type Dict = Record<string, string>;

/**
 * Complete UI dictionary — every visible label exists in both English and
 * Korean. Data-driven content (regions, courses, hotels, spots, itinerary,
 * flights) is bilingual in `data.ts`; summary/copy text lives in `summary.ts`.
 */
export const I18N: Record<Lang, Dict> = {
  en: {
    // Brand / chrome
    brand_tag: "2026 Philippines Golf Guide",
    hero_eyebrow: "PHILIPPINES GOLF TOUR · 2026 GUIDE",
    lang_aria: "Language",
    footer_line:
      "PH Golf Tour · 2026 planning estimates only. Not affiliated with any airline, hotel or golf club.",
    footer_offline: "Works offline · Plans stay on this device",

    // Navigation
    nav_overview: "Overview",
    nav_itinerary: "Itinerary",
    nav_courses: "Golf & Tee-Off",
    nav_stay: "Flights & Hotel",
    nav_food: "Food & Night",
    nav_quote: "Quote",
    navshort_overview: "Overview",
    navshort_itinerary: "Itinerary",
    navshort_courses: "Golf",
    navshort_stay: "Stay",
    navshort_food: "Dining",
    navshort_quote: "Quote",
    nav_aria: "Sections",

    // Quick search pill bar
    qs_aria: "Trip search",
    qs_placeholder: "Where to play? · Dates · Golfers",
    qs_where: "Where to play?",
    qs_when: "Trip start date",
    qs_golfers: "Golfers",
    qs_any_date: "Any date",
    qs_search: "Search trips",
    qs_collapse: "Close quick search",
    qs_hint: "Pick a region, a start date and your group size — we'll open the matching estimate.",

    // Facts bar
    f_flight: "Direct flight from ICN",
    f_best: "Best days",
    f_tee: "Tee-off slot",
    f_from: "3N4D from",

    // Overview / region hub
    ov_h: "Choose your golf region",
    ov_lead:
      "Compare all three Philippines golf regions — direct flights from Incheon, signature courses, dining and a 3N4D starting estimate — then fine-tune every detail.",
    ov_selected: "Selected",
    ov_meta_pkg: "3N4D · Flight + Hotel",
    ov_rating_aria: "Guide rating {rating} out of 5",
    ov_per_golfer_short: "/ golfer",
    ov_book_now: "Book Now",
    ov_save_region: "Save {name}",
    ov_unsave_region: "Remove {name} from favorites",
    ov_saved_toast: "Saved {name} to your favorites.",
    ov_unsaved_toast: "Removed {name} from your favorites.",
    ov_explore: "Explore this region",
    ov_view_itin: "3N4D itinerary",
    ov_from_label: "3N4D from",
    ov_per_golfer: "per golfer · est. (2 rounds, twin share)",
    ov_flight: "Flight from ICN",
    ov_best: "Best days",
    ov_included: "{courses} courses · {hotels} hotel picks · {spots} dining & nightlife",
    ov_how_title: "How the 3N4D starting estimate is built",
    ov_how_body:
      "Round-trip flight + 2 rounds at the two most affordable courses + 3 nights at the lowest-priced hotel (twin share) + private van + dining allowance. Every piece can be changed in Quote.",

    // Itinerary
    itin_h: "Day-by-Day Plan",
    itin_sub:
      "A ready-made 3N4D loop. Change courses or hotels in the other tabs — your estimate follows.",
    itin_standard_note:
      "The day plan follows the standard 3N4D itinerary; your quote reflects {n} nights.",
    itin_tee_line: "Preferred tee-off: {tee} · {golfers} golfer(s)",
    itin_my_courses: "Your selected rounds",
    itin_no_courses: "No courses selected yet — pick them in Golf & Tee-Off.",

    // Courses
    cr_h: "Select Courses",
    cr_hint:
      "Tap courses to include them. Each selected course adds one round to the estimate.",
    cr_selected: "{n} selected",
    cr_per_round: "/round est.",
    cr_fee_note:
      "Per-round estimates come from the 2026 published guide rates; check each course note for what the green fee includes.",
    cr_tee_h: "Preferred Tee-Off Time",
    cr_tee_note:
      "Morning slots are cooler and less crowded. Exact tee times are confirmed with the club at booking.",
    cr_check_h: "Closed-day check",
    cr_check_need_date:
      "Set a start date in Quote to check your trip dates against course closed days.",
    cr_check_ok: "No closed-day conflicts for your selected dates.",
    cr_check_conflict_closed: "{course} is closed on {date} during your trip.",
    cr_check_conflict_weekend:
      "{course} only accepts guest rounds on weekdays — {date} falls on a weekend.",
    cr_check_hint: "Pick another course or move your start date.",
    cr_check_golf_days: "Checks the golf days of your trip (Day 2 to Day {n}).",

    // Stay (flights & hotel)
    st_flights_h: "Flights (ICN Nonstop)",
    st_flights_sub:
      "Nonstop schedules and recent fare references from the 2026 guide. Fares vary by date and carrier.",
    st_flight_time: "Flight time",
    st_hotel_h: "Select Hotel Tier",
    st_hotel_sub:
      "Prices are per room per night for two sharing (twin share). Your estimate uses half per golfer.",
    st_per_night: "/night room (twin share)",
    st_per_person_night: "{price} per person / night",
    st_selected: "Selected",
    st_room_badge: "{price} / night room",

    // Food & nightlife
    fd_h: "Restaurants & Nightlife",
    fd_hint:
      "Bookmark the places you want to visit. Bookmarked picks appear in your inquiry summary.",
    fd_bookmark: "Bookmark",
    fd_bookmarked: "Bookmarked",
    fd_count: "{n} bookmarked",
    fd_allowance_note:
      "Meal and nightlife costs are covered by a per-person, per-night allowance in the estimate — adjust it in Quote.",

    // Quote
    qt_h: "Trip Estimate & Inquiry",
    qt_sub:
      "Adjust dates, golfers and budget — every line updates live in USD, KRW or PHP.",
    qt_inputs_h: "Plan Details",
    qt_lbl_golfers: "Golfers",
    qt_lbl_nights: "Nights",
    qt_lbl_date: "Trip start date",
    qt_date_clear: "Clear",
    qt_date_none:
      "Optional — add a date to check closed days and include it in your inquiry.",
    qt_date_range: "Trip dates: {range}",
    qt_lbl_curr: "Currency",
    qt_lbl_dining: "Dining & nightlife budget per night / person",
    qt_lbl_note: "Preferred dates / request note",
    qt_note_ph: "e.g. Jan 21–24, 2027 (Thu–Sun)",
    qt_lbl_summary_lang: "Inquiry language",
    qt_break_h: "Cost Breakdown (per golfer)",
    qt_line_flights: "Flights — round-trip est.",
    qt_line_golf: "Green fees & caddie",
    qt_line_golf_sub: "{n} round(s)",
    qt_line_hotel: "Hotel — twin share",
    qt_line_hotel_sub: "{hotel} · {nights} night(s) × {price} ÷ 2",
    qt_line_transfer: "Private van transfers",
    qt_line_transfer_sub: "Airport ↔ hotel ↔ golf courses",
    qt_line_dining: "Dining & nightlife allowance",
    qt_line_dining_sub: "{nights} night(s) × {price}/night per person",
    qt_total_per: "Est. per golfer (incl. flights)",
    qt_total_group: "Group total",
    qt_total_group_n: "Group total ({n} golfers)",
    qt_save_h: "Save & Share",
    qt_save_sub:
      "Copy a ready-to-send inquiry for a travel agent or golf club, or keep the plan on this device.",
    qt_copy_btn: "Copy Inquiry Summary",
    qt_save_btn: "Save Trip Plan",
    qt_copied: "Inquiry summary copied to the clipboard.",
    qt_copy_fail:
      "Couldn't copy automatically — select the text in the preview below and copy it manually.",
    qt_saved_msg: "Trip plan saved on this device · Ref {ref}",
    qt_demo_note:
      "Demo mode — plans are stored only in this browser/device (localStorage). Nothing is sent and no booking is made.",
    qt_preview_h: "Inquiry summary preview",
    qt_saved_h: "Saved Trip Plans",
    qt_saved_count: "{n} saved",
    qt_saved_empty_title: "No saved trip plans yet",
    qt_saved_empty_body:
      "Set your golfers, dates and courses, then tap Save Trip Plan to keep a copy here.",
    qt_load_btn: "Load",
    qt_copy_short: "Copy",
    qt_delete_btn: "Delete",
    qt_loaded_msg: "Loaded saved plan {ref}.",
    qt_saved_when: "Saved {when}",
    qt_total_line: "Per golfer {per} · Group {group}",
    qt_conflicts_title: "Closed-day alerts",
    qt_no_conflicts: "No closed-day conflicts on your selected dates.",
    qt_sidebar_cta: "Open full quote",
    qt_calc_title: "Trip Estimator",
    qt_disclaimer:
      "Estimates use 2026 published guide rates (approx. $1 ≈ ₩1,420 ≈ ₱58). Exact airfare, tee-off times and club approvals are confirmed when booking dates are set.",
    qt_disclaimer_short: "2026 planning estimates — not live booking rates.",
    sb_per: "Est. per golfer (incl. flights)",
    sb_group: "Group total",

    // Quote — payment / inquiry CTAs
    qt_pay_cta: "Pay Deposit / Book",
    qt_inquiry_cta: "Direct Inquiry",
    qt_pay_note: "Sandbox checkout — no real charge",

    // Direct Inquiry panel
    inq_h: "Direct Inquiry",
    inq_sub:
      "Fill in your details, then send the full trip summary in one tap — email, KakaoTalk, WhatsApp or Messenger.",
    inq_badge:
      "Demo contact info — the owner should edit src/lib/contact.ts or Vercel env vars",
    inq_lbl_name: "Name",
    inq_ph_name: "Your name",
    inq_lbl_contact: "Contact (email / phone / Kakao ID)",
    inq_ph_contact: "you@example.com or @kakao_id",
    inq_lbl_reply_lang: "Preferred reply language",
    inq_lbl_note: "Optional note",
    inq_ph_note: "e.g. Airport pick-up time, caddie request",
    inq_channels_h: "Send Inquiry",
    inq_send_email: "Email",
    inq_send_kakao: "KakaoTalk Open Chat",
    inq_send_whatsapp: "WhatsApp",
    inq_send_messenger: "Messenger",
    inq_save_btn: "Save Inquiry Request (Demo)",
    inq_attach_note:
      "The full bilingual trip summary and cost breakdown are attached automatically.",
    inq_kakao_copied: "Summary copied to clipboard — opening KakaoTalk Open Chat.",
    inq_messenger_copied: "Summary copied to clipboard — opening Messenger.",
    inq_copy_failed:
      "Couldn't copy automatically — use the Email or WhatsApp button, or copy the preview below.",
    inq_saved_msg: "Inquiry request saved on this device · Ref {ref}",
    inq_placeholder_note: "Placeholder link — the summary is also copied for you to paste.",
    inq_lang_aria: "Preferred reply language",
    inq_channels_aria: "Send inquiry",

    // Payment modal (sandbox checkout)
    pay_modal_title: "Booking Deposit & Payment",
    pay_modal_sub: "Choose how much to pay, the currency and the payment method.",
    pay_close: "Close",
    pay_sandbox_banner: "SANDBOX / TEST MODE — no real charge",
    pay_sandbox_sub:
      "Payments are simulated and saved only on this device until live payment gateway keys are connected.",
    pay_term_h: "Payment amount",
    pay_term_deposit: "{p}% Booking Deposit",
    pay_term_deposit_sub: "Reserve your dates with a deposit",
    pay_term_full: "100% Full Estimate",
    pay_term_full_sub: "Pay the full group estimate now",
    pay_currency_h: "Pay in",
    pay_methods_h: "Payment method",
    pay_group_KR: "Korea · KRW — PortOne V2",
    pay_group_PH: "Philippines · PHP — PayMongo / Xendit",
    pay_group_GLOBAL: "Global · USD — Stripe / PayPal",
    pay_methods_count: "{n} methods",
    pay_due_label: "Amount due now",
    pay_group_total_label: "Group total ({n} golfers)",
    pay_fx_label: "FX snapshot (planning rate): {fx}",
    pay_percent_note:
      "Deposit is {p}% of the group estimate (set NEXT_PUBLIC_DEPOSIT_PERCENT to change it).",
    pay_submit: "Pay {amount} — Sandbox",
    pay_submit_hint: "No real charge will be made.",
    pay_processing: "Processing sandbox payment…",
    pay_receipt_h: "Payment confirmed (Demo)",
    pay_receipt_ref: "Reference",
    pay_receipt_method: "Method",
    pay_receipt_provider: "Provider",
    pay_receipt_term: "Type",
    pay_receipt_amount: "Amount paid",
    pay_receipt_fx: "FX snapshot",
    pay_receipt_when: "Paid at",
    pay_receipt_tx: "Test transaction",
    pay_receipt_note:
      "Sandbox receipt saved on this device. No real payment was made.",
    pay_done: "Done",
    pay_terms_note: "Estimates only — the final charge is confirmed by the operator.",
    pay_method_card_kr_name: "Credit / debit card",
    pay_method_card_kr_sub: "PortOne V2 · KRW",
    pay_method_kakaopay_name: "KakaoPay",
    pay_method_kakaopay_sub: "PortOne V2 · KRW",
    pay_method_naverpay_name: "Naver Pay",
    pay_method_naverpay_sub: "PortOne V2 · KRW",
    pay_method_tosspay_name: "Toss Pay",
    pay_method_tosspay_sub: "PortOne V2 · KRW",
    pay_method_gcash_name: "GCash",
    pay_method_gcash_sub: "PayMongo · PHP",
    pay_method_maya_name: "Maya",
    pay_method_maya_sub: "PayMongo · PHP",
    pay_method_qrph_name: "QR Ph",
    pay_method_qrph_sub: "Xendit · PHP",
    pay_method_card_intl_name: "International card",
    pay_method_card_intl_sub: "Visa / Mastercard · USD",
    pay_method_paypal_name: "PayPal",
    pay_method_paypal_sub: "PayPal · USD",
    pay_method_apple_google_pay_name: "Apple Pay / Google Pay",
    pay_method_apple_google_pay_sub: "Stripe · USD",

    // Bookings / Payments (Demo)
    bk_h: "Bookings / Payments (Demo)",
    bk_count: "{n} records",
    bk_empty_title: "No demo bookings or payments yet",
    bk_empty_body:
      "Complete a sandbox checkout or save an inquiry request to see it here.",
    bk_payments_h: "Payment receipts",
    bk_inquiries_h: "Inquiry requests",
    bk_pay_term: "{p}% deposit",
    bk_pay_full: "100% full",
    bk_sandbox: "SANDBOX",
    bk_channel_email: "Email",
    bk_channel_kakao: "KakaoTalk",
    bk_channel_whatsapp: "WhatsApp",
    bk_channel_messenger: "Messenger",
    bk_channel_demo: "Demo request",
    bk_aria_delete_payment: "Delete payment receipt {ref}",
    bk_aria_delete_inquiry: "Delete inquiry request {ref}",
    bk_contact_line: "Contact: {contact}",
    bk_reply_lang: "Reply: {lang}",

    // Misc
    summary_lang_en: "English",
    summary_lang_ko: "한국어",
    unit_nights: "{n} night(s)",
    unit_golfers: "{n} golfer(s)",
    approx_prefix: "approx.",
    aria_dec: "Decrease {label}",
    aria_inc: "Increase {label}",
    aria_copy_plan: "Copy saved plan {ref}",
    aria_load_plan: "Load saved plan {ref}",
    aria_delete_plan: "Delete saved plan {ref}",
    aria_clear_date: "Clear start date",
    aria_region_pick: "Select region {name}",
  },
  ko: {
    // Brand / chrome
    brand_tag: "2026 필리핀 골프 가이드",
    hero_eyebrow: "필리핀 골프 투어 · 2026 가이드",
    lang_aria: "언어",
    footer_line:
      "PH Golf Tour · 2026년 공개 가이드 기준 예상 견적입니다. 항공사·호텔·골프장과 제휴 관계가 없습니다.",
    footer_offline: "오프라인 사용 가능 · 계획은 이 기기에 저장됩니다",

    // Navigation
    nav_overview: "한눈에 보기",
    nav_itinerary: "일정표",
    nav_courses: "골프장·티오프",
    nav_stay: "항공·호텔",
    nav_food: "맛집·밤문화",
    nav_quote: "견적",
    navshort_overview: "개요",
    navshort_itinerary: "일정",
    navshort_courses: "골프",
    navshort_stay: "항공·숙소",
    navshort_food: "맛집·밤",
    navshort_quote: "견적",
    nav_aria: "섹션",

    // Quick search pill bar
    qs_aria: "여행 검색",
    qs_placeholder: "어디로 갈까요? · 날짜 · 인원",
    qs_where: "어디서 라운딩할까요?",
    qs_when: "출발일",
    qs_golfers: "인원(명)",
    qs_any_date: "날짜 미정",
    qs_search: "여행 찾기",
    qs_collapse: "빠른 검색 닫기",
    qs_hint: "지역·날짜·인원을 고르면 맞는 견적을 바로 열어 드립니다.",

    // Facts bar
    f_flight: "인천 직항",
    f_best: "추천 요일",
    f_tee: "티오프 시간",
    f_from: "3박 4일 최소 예상",

    // Overview / region hub
    ov_h: "골프 지역 선택",
    ov_lead:
      "인천 직항, 대표 골프장, 맛집, 3박 4일 최소 예상까지 — 필리핀 골프 3개 지역을 한눈에 비교하고 세부 일정을 조정해 보세요.",
    ov_selected: "선택됨",
    ov_meta_pkg: "3박 4일 · 항공 + 호텔",
    ov_rating_aria: "가이드 평점 5점 만점에 {rating}",
    ov_per_golfer_short: "/ 1인",
    ov_book_now: "예약하기",
    ov_save_region: "{name} 저장",
    ov_unsave_region: "{name} 저장 취소",
    ov_saved_toast: "{name}을(를) 즐겨찾기에 저장했습니다.",
    ov_unsaved_toast: "{name}을(를) 즐겨찾기에서 삭제했습니다.",
    ov_explore: "이 지역 둘러보기",
    ov_view_itin: "3박 4일 일정",
    ov_from_label: "3박 4일 최소 예상",
    ov_per_golfer: "1인 기준 · 예상 (2라운드, 2인 1실)",
    ov_flight: "인천 직항",
    ov_best: "추천 요일",
    ov_included: "골프장 {courses}곳 · 호텔 {hotels}곳 · 맛집·밤문화 {spots}곳",
    ov_how_title: "3박 4일 최소 예상가 계산 기준",
    ov_how_body:
      "왕복 항공 + 최저가 골프장 2곳 2라운드 + 최저가 호텔 3박(2인 1실) + 전용 밴 + 식사 예산 기준입니다. 모든 항목은 견적 탭에서 바꿀 수 있습니다.",

    // Itinerary
    itin_h: "일자별 일정",
    itin_sub:
      "기본 3박 4일 동선입니다. 다른 탭에서 골프장·호텔을 바꾸면 견적에 바로 반영됩니다.",
    itin_standard_note:
      "일정표는 기본 3박 4일 기준이며, 견적은 선택하신 {n}박으로 계산됩니다.",
    itin_tee_line: "희망 티오프: {tee} · {golfers}명",
    itin_my_courses: "선택한 라운드",
    itin_no_courses: "선택한 골프장이 아직 없습니다 — 골프장·티오프 탭에서 골라 주세요.",

    // Courses
    cr_h: "골프장 선택",
    cr_hint: "포함할 골프장을 탭하세요. 선택한 골프장마다 예상 견적에 1라운드가 추가됩니다.",
    cr_selected: "{n}곳 선택됨",
    cr_per_round: "/라운드 예상",
    cr_fee_note:
      "2026년 공개 가이드 요금 기준 라운드 예상가입니다. 그린피 포함 항목은 각 골프장 안내를 확인하세요.",
    cr_tee_h: "희망 티오프 시간",
    cr_tee_note:
      "오전 시간대가 시원하고 여유롭습니다. 정확한 티오프는 예약 시 골프장과 확정됩니다.",
    cr_check_h: "휴장일 확인",
    cr_check_need_date:
      "견적 탭에서 시작일을 입력하면 여행 날짜와 골프장 휴장일이 겹치는지 확인해 줍니다.",
    cr_check_ok: "선택한 날짜에는 휴장일이 겹치지 않습니다.",
    cr_check_conflict_closed: "여행 기간 중 {date}은(는) {course}의 휴장일입니다.",
    cr_check_conflict_weekend:
      "{course}은(는) 평일만 게스트 라운딩이 가능합니다 — {date}은(는) 주말입니다.",
    cr_check_hint: "다른 골프장을 고르거나 시작일을 옮겨 보세요.",
    cr_check_golf_days: "도착일을 제외한 골프 일정(2일차~{n}일차)을 기준으로 확인합니다.",

    // Stay (flights & hotel)
    st_flights_h: "항공편 (인천 직항)",
    st_flights_sub:
      "2026 가이드 기준 직항 스케줄과 최근 운임 참고입니다. 운임은 날짜·항공사에 따라 달라집니다.",
    st_flight_time: "비행시간",
    st_hotel_h: "호텔 등급 선택",
    st_hotel_sub:
      "가격은 2인 1실(트윈) 기준 객실 1박 요금이며, 견적에는 1인당 절반이 반영됩니다.",
    st_per_night: "/1박 객실 (2인 1실)",
    st_per_person_night: "1인 1박 {price}",
    st_selected: "선택됨",
    st_room_badge: "1박 객실 {price}",

    // Food & nightlife
    fd_h: "맛집 & 나이트라이프",
    fd_hint: "가고 싶은 곳을 저장해 보세요. 저장한 곳은 문의 요약에 함께 담깁니다.",
    fd_bookmark: "저장",
    fd_bookmarked: "저장됨",
    fd_count: "{n}곳 저장됨",
    fd_allowance_note:
      "식사·나이트라이프 비용은 견적의 1인 1박당 예산으로 계산됩니다. 견적 탭에서 조정하세요.",

    // Quote
    qt_h: "여행 견적 & 문의",
    qt_sub:
      "날짜·인원·예산을 조정하면 모든 항목이 USD·KRW·PHP로 실시간 업데이트됩니다.",
    qt_inputs_h: "여행 조건",
    qt_lbl_golfers: "인원(명)",
    qt_lbl_nights: "숙박(박)",
    qt_lbl_date: "여행 시작일",
    qt_date_clear: "지우기",
    qt_date_none: "선택 사항 — 날짜를 입력하면 휴장일 확인과 문의서 표기에 반영됩니다.",
    qt_date_range: "여행 기간: {range}",
    qt_lbl_curr: "통화",
    qt_lbl_dining: "식사·나이트라이프 예산 (1인 1박)",
    qt_lbl_note: "희망 날짜 / 요청 메모",
    qt_note_ph: "예: 2027년 1월 21~24일 (목~일)",
    qt_lbl_summary_lang: "문의서 언어",
    qt_break_h: "비용 내역 (1인 기준)",
    qt_line_flights: "항공 — 왕복 예상",
    qt_line_golf: "그린피 & 캐디",
    qt_line_golf_sub: "{n}라운드",
    qt_line_hotel: "호텔 — 2인 1실",
    qt_line_hotel_sub: "{hotel} · {nights}박 × 객실 {price} ÷ 2",
    qt_line_transfer: "전용 밴 이동",
    qt_line_transfer_sub: "공항 ↔ 호텔 ↔ 골프장",
    qt_line_dining: "식사·나이트라이프 예산",
    qt_line_dining_sub: "1인 {nights}박 × 1박 {price}",
    qt_total_per: "1인 예상가 (항공 포함)",
    qt_total_group: "전체 합계",
    qt_total_group_n: "전체 합계 ({n}명)",
    qt_save_h: "저장 & 공유",
    qt_save_sub:
      "여행사·골프장에 바로 보낼 수 있는 문의서를 복사하거나, 계획을 이 기기에 저장하세요.",
    qt_copy_btn: "문의 요약 복사",
    qt_save_btn: "여행 계획 저장",
    qt_copied: "문의 요약을 클립보드에 복사했습니다.",
    qt_copy_fail:
      "자동 복사에 실패했습니다. 아래 미리보기에서 직접 선택해 복사해 주세요.",
    qt_saved_msg: "이 기기에 여행 계획을 저장했습니다 · 번호 {ref}",
    qt_demo_note:
      "데모 모드 — 계획은 이 브라우저/기기(localStorage)에만 저장됩니다. 어디에도 전송되지 않으며 예약도 진행되지 않습니다.",
    qt_preview_h: "문의 요약 미리보기",
    qt_saved_h: "저장한 여행 계획",
    qt_saved_count: "{n}개 저장됨",
    qt_saved_empty_title: "저장한 여행 계획이 없습니다",
    qt_saved_empty_body:
      "인원·날짜·골프장을 설정한 뒤 여행 계획 저장을 누르면 여기에 보관됩니다.",
    qt_load_btn: "불러오기",
    qt_copy_short: "복사",
    qt_delete_btn: "삭제",
    qt_loaded_msg: "저장한 계획 {ref}을(를) 불러왔습니다.",
    qt_saved_when: "{when} 저장",
    qt_total_line: "1인 {per} · 전체 {group}",
    qt_conflicts_title: "휴장일 알림",
    qt_no_conflicts: "선택한 날짜에는 휴장일이 겹치지 않습니다.",
    qt_sidebar_cta: "전체 견적 보기",
    qt_calc_title: "예상 견적 계산",
    qt_disclaimer:
      "2026년 공개 가이드 요금 기준 추정치입니다 (약 $1 ≈ ₩1,420 ≈ ₱58). 정확한 항공 운임·티오프·골프장 승인은 예약 날짜 확정 시 확인됩니다.",
    qt_disclaimer_short: "2026년 기준 예상 견적 — 실시간 예약 요금이 아닙니다.",
    sb_per: "1인 예상가 (항공 포함)",
    sb_group: "전체 합계",

    // Quote — payment / inquiry CTAs
    qt_pay_cta: "예약금 결제",
    qt_inquiry_cta: "직접 문의",
    qt_pay_note: "샌드박스 결제 — 실제로 청구되지 않습니다",

    // Direct Inquiry panel
    inq_h: "직접 문의",
    inq_sub:
      "연락처를 입력한 뒤 이메일·카카오톡·왓츠앱·메신저로 전체 여행 요약을 한 번에 보내세요.",
    inq_badge:
      "데모 연락처 — 관리자가 src/lib/contact.ts 또는 Vercel 환경변수를 수정해야 합니다",
    inq_lbl_name: "이름",
    inq_ph_name: "이름을 입력하세요",
    inq_lbl_contact: "연락처 (이메일 / 전화 / 카카오 ID)",
    inq_ph_contact: "you@example.com 또는 @kakao_id",
    inq_lbl_reply_lang: "희망 회신 언어",
    inq_lbl_note: "추가 메모 (선택)",
    inq_ph_note: "예: 공항 픽업 시간, 캐디 요청",
    inq_channels_h: "문의 보내기",
    inq_send_email: "이메일",
    inq_send_kakao: "카카오톡 오픈채팅",
    inq_send_whatsapp: "왓츠앱",
    inq_send_messenger: "메신저",
    inq_save_btn: "문의 요청 저장 (데모)",
    inq_attach_note:
      "전체 여행 요약과 비용 내역이 자동으로 함께 첨부됩니다.",
    inq_kakao_copied: "요약을 클립보드에 복사했습니다 — 카카오톡 오픈채팅을 엽니다.",
    inq_messenger_copied: "요약을 클립보드에 복사했습니다 — 메신저를 엽니다.",
    inq_copy_failed:
      "자동 복사에 실패했습니다 — 이메일·왓츠앱 버튼을 쓰거나 아래 미리보기를 복사해 주세요.",
    inq_saved_msg: "문의 요청을 이 기기에 저장했습니다 · 번호 {ref}",
    inq_placeholder_note: "임시 링크입니다 — 요약을 복사해 두었으니 붙여넣어 보내세요.",
    inq_lang_aria: "희망 회신 언어",
    inq_channels_aria: "문의 보내기",

    // Payment modal (sandbox checkout)
    pay_modal_title: "예약금 · 결제",
    pay_modal_sub: "결제 금액, 통화, 결제 수단을 선택하세요.",
    pay_close: "닫기",
    pay_sandbox_banner: "샌드박스 · 테스트 모드 — 실제 청구 없음",
    pay_sandbox_sub:
      "실제 결제 게이트웨이 키를 연결하기 전까지 결제는 시뮬레이션되며 이 기기에만 저장됩니다.",
    pay_term_h: "결제 금액",
    pay_term_deposit: "{p}% 예약금",
    pay_term_deposit_sub: "예약금으로 날짜를 먼저 확보합니다",
    pay_term_full: "100% 전액 결제",
    pay_term_full_sub: "전체 예상 금액을 한 번에 결제합니다",
    pay_currency_h: "결제 통화",
    pay_methods_h: "결제 수단",
    pay_group_KR: "한국 · KRW — PortOne V2",
    pay_group_PH: "필리핀 · PHP — PayMongo / Xendit",
    pay_group_GLOBAL: "글로벌 · USD — Stripe / PayPal",
    pay_methods_count: "{n}개 수단",
    pay_due_label: "지금 결제할 금액",
    pay_group_total_label: "전체 합계 ({n}명)",
    pay_fx_label: "환율 스냅샷 (플래닝 환율): {fx}",
    pay_percent_note:
      "예약금은 전체 예상 금액의 {p}%입니다 (NEXT_PUBLIC_DEPOSIT_PERCENT로 변경).",
    pay_submit: "{amount} 샌드박스 결제",
    pay_submit_hint: "실제로 청구되지 않습니다.",
    pay_processing: "샌드박스 결제 처리 중…",
    pay_receipt_h: "결제 완료 (데모)",
    pay_receipt_ref: "결제 번호",
    pay_receipt_method: "결제 수단",
    pay_receipt_provider: "결제 대행",
    pay_receipt_term: "결제 구분",
    pay_receipt_amount: "결제 금액",
    pay_receipt_fx: "환율 스냅샷",
    pay_receipt_when: "결제 일시",
    pay_receipt_tx: "테스트 거래 번호",
    pay_receipt_note:
      "샌드박스 영수증이 이 기기에 저장되었습니다. 실제 결제는 이루어지지 않았습니다.",
    pay_done: "완료",
    pay_terms_note: "예상 견적 기준이며 최종 금액은 운영자가 확인합니다.",
    pay_method_card_kr_name: "신용 / 체크카드",
    pay_method_card_kr_sub: "PortOne V2 · KRW",
    pay_method_kakaopay_name: "카카오페이",
    pay_method_kakaopay_sub: "PortOne V2 · KRW",
    pay_method_naverpay_name: "네이버페이",
    pay_method_naverpay_sub: "PortOne V2 · KRW",
    pay_method_tosspay_name: "토스페이",
    pay_method_tosspay_sub: "PortOne V2 · KRW",
    pay_method_gcash_name: "GCash",
    pay_method_gcash_sub: "PayMongo · PHP",
    pay_method_maya_name: "Maya",
    pay_method_maya_sub: "PayMongo · PHP",
    pay_method_qrph_name: "QR Ph",
    pay_method_qrph_sub: "Xendit · PHP",
    pay_method_card_intl_name: "해외 카드",
    pay_method_card_intl_sub: "Visa / Mastercard · USD",
    pay_method_paypal_name: "PayPal",
    pay_method_paypal_sub: "PayPal · USD",
    pay_method_apple_google_pay_name: "Apple Pay / Google Pay",
    pay_method_apple_google_pay_sub: "Stripe · USD",

    // Bookings / Payments (Demo)
    bk_h: "예약 · 결제 내역 (데모)",
    bk_count: "{n}건",
    bk_empty_title: "아직 저장된 예약·결제 내역이 없습니다",
    bk_empty_body:
      "샌드박스 결제를 완료하거나 문의 요청을 저장하면 여기에 표시됩니다.",
    bk_payments_h: "결제 영수증",
    bk_inquiries_h: "문의 요청",
    bk_pay_term: "{p}% 예약금",
    bk_pay_full: "100% 전액",
    bk_sandbox: "샌드박스",
    bk_channel_email: "이메일",
    bk_channel_kakao: "카카오톡",
    bk_channel_whatsapp: "왓츠앱",
    bk_channel_messenger: "메신저",
    bk_channel_demo: "데모 요청",
    bk_aria_delete_payment: "결제 영수증 {ref} 삭제",
    bk_aria_delete_inquiry: "문의 요청 {ref} 삭제",
    bk_contact_line: "연락처: {contact}",
    bk_reply_lang: "회신 언어: {lang}",

    // Misc
    summary_lang_en: "English",
    summary_lang_ko: "한국어",
    unit_nights: "{n}박",
    unit_golfers: "{n}명",
    approx_prefix: "약",
    aria_dec: "{label} 줄이기",
    aria_inc: "{label} 늘리기",
    aria_copy_plan: "저장한 계획 {ref} 복사",
    aria_load_plan: "저장한 계획 {ref} 불러오기",
    aria_delete_plan: "저장한 계획 {ref} 삭제",
    aria_clear_date: "시작일 지우기",
    aria_region_pick: "{name} 지역 선택",
  },
};

/** Fetch a localized UI string and fill `{name}` placeholders. */
export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let str = I18N[lang][key] ?? I18N.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.split(`{${k}}`).join(String(v));
    }
  }
  return str;
}
