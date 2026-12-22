import type { HotelTier, Localized, Region, RegionId, TabId, TeeTime } from "./types";

export const REGION_ORDER: RegionId[] = ["tagaytay", "clark", "cebu"];

export const TEE_TIMES: TeeTime[] = ["06:30", "07:00", "07:30", "08:00"];

export const HOTEL_TIERS: Record<HotelTier, Localized> = {
  luxury5: { en: "Luxury 5★", ko: "럭셔리 5성" },
  comfort4: { en: "Comfort 4★", ko: "컴포트 4성" },
  city5: { en: "City 5★", ko: "시티 5성" },
  resort5: { en: "Beach resort 5★", ko: "비치 리조트 5성" },
};

export const TAB_ORDER: TabId[] = ["overview", "itinerary", "courses", "stay", "food", "quote"];

export const REGIONS: Record<RegionId, Region> = {
  tagaytay: {
    id: "tagaytay",
    img: "/images/tagaytay.webp",
    flightBaseUsd: 260,
    rating: 4.9,
    title: { en: "Tagaytay & Manila", ko: "따가이따이 & 마닐라" },
    short: { en: "Tagaytay", ko: "따가이따이" },
    shortSub: { en: "Midlands & BGC", ko: "미드랜드·BGC" },
    sub: {
      en: "Taal Lake ridge views · Midlands & Highlands · BGC nightlife",
      ko: "따알 화산 호수 뷰 · 미드랜드 & 하이랜드 · BGC 나이트라이프",
    },
    blurb: {
      en: "Volcanic-lake ridge golf at Midlands, Highlands and Splendido, then a night in BGC before flying home.",
      ko: "미드랜드·하이랜드·스플렌디도에서 따알 호수 능선 골프를 즐기고, 마지막 밤은 BGC에서 보내는 코스.",
    },
    tags: [
      { en: "Cool ridge air", ko: "시원한 고원 공기" },
      { en: "Taal Lake views", ko: "따알 호수 전망" },
      { en: "BGC nightlife", ko: "BGC 나이트라이프" },
    ],
    flightShort: { en: "~3h 56m (10/day)", ko: "약 3시간 56분 (하루 10편)" },
    bestDays: { en: "Thu–Sun / Wed–Sat", ko: "목~일 / 수~토" },
    flights: [
      {
        tag: { en: "Outbound", ko: "출국" },
        text: {
          en: "ICN → MNL nonstop · Korean Air KE615 (07:10–10:15) / KE621 (07:50–11:05) · Philippine Airlines PR401 (07:30–10:45)",
          ko: "ICN → MNL 직항 · 대한항공 KE615(07:10–10:15) / KE621(07:50–11:05) · 필리핀항공 PR401(07:30–10:45)",
        },
      },
      {
        tag: { en: "Evening option", ko: "저녁 편" },
        text: {
          en: "KE623 (18:55) · OZ703 (19:20) · PR403 (20:30) · Jeju Air 7C2103 (18:35)",
          ko: "KE623(18:55) · OZ703(19:20) · PR403(20:30) · 제주항공 7C2103(18:35)",
        },
      },
      {
        tag: { en: "Return", ko: "귀국" },
        text: {
          en: "MNL → ICN · KE624 (23:35) / KE630 (23:50) — late-night return for a full final day",
          ko: "MNL → ICN · KE624(23:35) / KE630(23:50) — 마지막 날까지 온전히 즐기는 심야 귀국편",
        },
      },
    ],
    itinerary: [
      {
        d: { en: "Day 1", ko: "1일차" },
        t: { en: "Arrive Manila → Tagaytay", ko: "마닐라 도착 → 따가이따이" },
        x: {
          en: "Morning arrival at MNL, private van to Tagaytay (~2h). Check in at Taal Vista Hotel. Sunset dinner at Balay Dako.",
          ko: "오전 MNL 도착 후 전용 밴으로 따가이따이 이동(약 2시간). 따알 비스타 체크인 & 발라이 다코 저녁.",
        },
      },
      {
        d: { en: "Day 2", ko: "2일차" },
        t: { en: "Tagaytay Midlands CC", ko: "따가이따이 미드랜드 CC" },
        x: {
          en: "Early morning tee-off overlooking Taal Lake. Afternoon recovery massage + Leslie's bulalo & ridge café.",
          ko: "따알 호수 전망 오전 티오프. 라운딩 후 마사지 + 레슬리스 불랄로 & 리지 카페.",
        },
      },
      {
        d: { en: "Day 3", ko: "3일차" },
        t: { en: "Splendido Taal (or Highlands) → BGC", ko: "스플렌디도 따알(또는 하이랜드) → BGC" },
        x: {
          en: "Morning 18 holes, then drive down to BGC Manila. Rooftop cocktails at Shangri-La / Uptown Parade & The Palace.",
          ko: "오전 18홀 후 마닐라 BGC로 이동. 샹그릴라/업타운 퍼레이드 칵테일 & 더 팰리스.",
        },
      },
      {
        d: { en: "Day 4", ko: "4일차" },
        t: { en: "BGC Brunch & Return", ko: "BGC 브런치 & 귀국" },
        x: {
          en: "Relaxed morning at Bonifacio High Street, souvenir shopping, optional late tee-off, evening flight MNL → ICN.",
          ko: "하이스트리트 브런치 및 쇼핑, 늦은 밤 MNL → ICN 귀국.",
        },
      },
    ],
    courses: [
      {
        id: "midlands",
        feeUsd: 185,
        name: { en: "Tagaytay Midlands Golf Club", ko: "따가이따이 미드랜드 GC" },
        meta: {
          en: "Private · ₱8,000 wkdy / ₱9,700 wkend + cart ₱800 + caddie ₱900",
          ko: "회원제 · 평일 ₱8,000 / 주말 ₱9,700 + 카트 ₱800 + 캐디 ₱900",
        },
        warn: {
          en: "Closed Monday · Member/agent endorsement needed",
          ko: "월요일 휴장 · 회원 동반/에이전시 부킹 필수",
        },
        closedDays: [1],
      },
      {
        id: "highlands",
        feeUsd: 170,
        name: { en: "Tagaytay Highlands Intl", ko: "따가이따이 하이랜드 GC" },
        meta: {
          en: "Private · ₱7,300 wkdy / ₱9,000 wkend",
          ko: "회원제 · 평일 ₱7,300 / 주말 ₱9,000",
        },
        warn: {
          en: "Closed Tuesday · Member/agent endorsement needed",
          ko: "화요일 휴장 · 회원 동반/에이전시 부킹 필수",
        },
        closedDays: [2],
      },
      {
        id: "splendido",
        feeUsd: 110,
        name: { en: "Splendido Taal Golf Club", ko: "스플렌디도 따알 GC" },
        meta: {
          en: "2026 tourist fee ₱3,600 wkdy / ₱4,600 wkend (incl. ₱600 F&B) + insurance ₱200, cart ₱1,000, caddie ₱600",
          ko: "2026 관광객 공식가 평일 ₱3,600 / 주말 ₱4,600(F&B ₱600 포함) + 보험 ₱200, 카트 ₱1,000, 캐디 ₱600",
        },
        warn: { en: "Closed Tuesday · Open to tourists", ko: "화요일 휴장 · 일반 관광객 부킹 가능" },
        closedDays: [2],
      },
    ],
    hotels: [
      {
        id: "taal_bgc_5",
        nightUsd: 220,
        tier: "luxury5",
        name: { en: "Taal Vista (5★) + Shangri-La Fort (5★)", ko: "따알 비스타(5성) + 샹그릴라 더 포트(5성)" },
        meta: { en: "Luxury ridge + BGC split stay", ko: "호수 뷰 럭셔리 + BGC 최고급 분리 숙박" },
      },
      {
        id: "taal_seda",
        nightUsd: 150,
        tier: "comfort4",
        name: { en: "Taal Vista + Seda BGC (4★)", ko: "따알 비스타 + 세다 BGC(4성)" },
        meta: { en: "Balanced comfort & walkable BGC location", ko: "가성비와 BGC 도보 접근성 균형" },
      },
    ],
    spots: [
      {
        id: "balay-dako",
        kind: "dining",
        type: { en: "Dining · View", ko: "맛집 · 뷰" },
        name: "Balay Dako",
        desc: {
          en: "Panoramic Taal Lake Filipino dining (walk-in only; go early on weekends).",
          ko: "따알 호수 파노라마 뷰 필리핀 정찬 (현장 대기만 가능, 주말엔 일찍 방문).",
        },
      },
      {
        id: "leslies",
        kind: "dining",
        type: { en: "Dining · Local", ko: "맛집 · 로컬" },
        name: "Leslie's Restaurant",
        desc: {
          en: "Classic open-air bulalo soup & sizzling sisig overlooking Taal.",
          ko: "시원한 바람 맞으며 즐기는 대표 불랄로 & 시시그.",
        },
      },
      {
        id: "taza",
        kind: "dining",
        type: { en: "Dining · Date night", ko: "맛집 · 데이트" },
        name: "TĀZA Fresh Table",
        desc: {
          en: "180° ridge-view farm-to-table dinner & wine.",
          ko: "180도 리지 전망 파인 다이닝 & 와인.",
        },
      },
      {
        id: "palace",
        kind: "nightlife",
        type: { en: "Nightlife · BGC", ko: "나이트라이프 · BGC" },
        name: "The Palace Manila (XYLO / Revel / The Island)",
        desc: {
          en: "Top BGC club complex, open until 02:00–04:00. Smart casual (no shorts or flip-flops).",
          ko: "BGC 대표 클럽 단지 (새벽 2~4시 영업, 반바지·슬리퍼 입장 제한).",
        },
      },
      {
        id: "uptown",
        kind: "nightlife",
        type: { en: "Rooftop · BGC", ko: "루프탑 · BGC" },
        name: "Uptown Parade & Draft GastroPub",
        desc: {
          en: "Outdoor terrace bars, craft beer & live weekend energy.",
          ko: "야외 테라스 바, 수제 맥주 & 주말 라이브 분위기.",
        },
      },
    ],
  },

  clark: {
    id: "clark",
    img: "/images/clark.jpg",
    flightBaseUsd: 240,
    rating: 4.8,
    title: { en: "Clark & Angeles", ko: "클라크 & 앙헬레스" },
    short: { en: "Clark", ko: "클라크" },
    shortSub: { en: "Mimosa & Hann", ko: "미모사·한 카지노" },
    sub: {
      en: "Best value · 5–15 min transfers · Hann Casino & Walking Street",
      ko: "최고의 가성비 · 5~15분 초근접 동선 · 한(Hann) 카지노 & 앙헬레스",
    },
    blurb: {
      en: "The easiest first golf trip: land at CRK and reach your hotel in about 10 minutes. Mimosa Plus, Sun Valley and FA Korea are all inside the Freeport Zone.",
      ko: "가장 편한 첫 필리핀 골프 여행: CRK 공항에서 약 10분이면 호텔 도착. 미모사 플러스, 썬밸리, FA 코리아가 모두 프리포트 존 안에 있습니다.",
    },
    tags: [
      { en: "Best value", ko: "가성비 최고" },
      { en: "Short transfers", ko: "짧은 이동 동선" },
      { en: "Casino & nightlife", ko: "카지노·나이트라이프" },
    ],
    flightShort: { en: "~4h (₩333k+ RT)", ko: "약 4시간 (왕복 ₩33만~)" },
    bestDays: { en: "Any 3N4D", ko: "상시 3박 4일" },
    flights: [
      {
        tag: { en: "Outbound", ko: "출국" },
        text: {
          en: "ICN → CRK nonstop (≈4h) · Jeju Air 7C2187 (20:45) · Jin Air LJ45 (21:35) · Korean Air KE605 (22:05)",
          ko: "ICN → CRK 직항(약 4시간) · 제주항공 7C2187(20:45) · 진에어 LJ45(21:35) · 대한항공 KE605(22:05)",
        },
      },
      {
        tag: { en: "Fare note", ko: "운임 참고" },
        text: {
          en: "Recent Trip.com round-trip lows from ₩332,800 (February)",
          ko: "트립닷컴 최근 왕복 최저가 ₩332,800~(2월)",
        },
      },
      {
        tag: { en: "Return", ko: "귀국" },
        text: {
          en: "CRK → ICN late-night departure after an optional final morning round — the same carriers fly the route in reverse.",
          ko: "CRK → ICN 심야 귀국편 — 마지막 날 오전 라운딩(선택) 후 여유롭게 출국. 동일 항공사 역방향 운항.",
        },
      },
    ],
    itinerary: [
      {
        d: { en: "Day 1", ko: "1일차" },
        t: { en: "Evening Flight → Clark", ko: "저녁 출발 → 클라크" },
        x: {
          en: "Fly ICN → CRK (~20:45–22:05), 10-min transfer to your Clark hotel & rest.",
          ko: "ICN → CRK 직항(20:45~22:05) 도착 후 10분 거리 클라크 호텔 체크인.",
        },
      },
      {
        d: { en: "Day 2", ko: "2일차" },
        t: { en: "Mimosa Plus Golf", ko: "미모사 플러스 CC" },
        x: {
          en: "Early tee-off at Mountainview/Acacia. Dinner at Smoki Moto (17F Clark Marriott). Hann Casino & Bar 20.",
          ko: "마운틴뷰/아카시아 오전 티오프. Smoki Moto 저녁 → 한 카지노 / Bar 20.",
        },
      },
      {
        d: { en: "Day 3", ko: "3일차" },
        t: { en: "Clark Sun Valley", ko: "클라크 썬밸리 CC" },
        x: {
          en: "Morning 18 holes. Italian dinner at Ristorante di Verona, then Walking Street / Fields Ave or KTV.",
          ko: "오전 18홀. Ristorante di Verona 저녁 → 워킹스트리트/필즈 애비뉴 또는 KTV.",
        },
      },
      {
        d: { en: "Day 4", ko: "4일차" },
        t: { en: "FA Korea CC & Departure", ko: "FA 코리아 CC & 귀국" },
        x: {
          en: "Optional morning round, afternoon spa & Vikings buffet, late-night CRK → ICN.",
          ko: "오전 라운딩(선택), 오후 스파·뷔페 후 새벽 CRK → ICN 귀국.",
        },
      },
    ],
    courses: [
      {
        id: "mimosa",
        feeUsd: 95,
        name: { en: "Mimosa Plus (Mountainview / Acacia)", ko: "미모사 플러스 (마운틴뷰/아카시아)" },
        meta: {
          en: "Stay & Play promo ₱13,000–13,500/night through Mar 2027",
          ko: "Stay & Play 프로모션 ₱13,000~13,500 (2027.3.31까지)",
        },
      },
      {
        id: "sunvalley",
        feeUsd: 95,
        name: { en: "Clark Sun Valley Golf & CC", ko: "클라크 썬밸리 골프 & CC" },
        meta: {
          en: "Popular hill layout inside the Freeport Zone",
          ko: "프리포트 존 내 인기 언덕 코스",
        },
      },
      {
        id: "fakorea",
        feeUsd: 90,
        name: { en: "FA Korea Country Club", ko: "FA 코리아 CC" },
        meta: {
          en: "Korean-favorite mountain views near Mabalacat",
          ko: "한국인 선호 코스 · 마발라캇 인근 산악 전망",
        },
      },
    ],
    hotels: [
      {
        id: "swissotel",
        nightUsd: 165,
        tier: "luxury5",
        name: { en: "Swissôtel Clark (5★ · Hann Resort)", ko: "스위소텔 클라크 (5성 · 한 리조트)" },
        meta: { en: "Direct casino & dining strip access", ko: "카지노 및 다이닝 스트리트 직결" },
      },
      {
        id: "widus",
        nightUsd: 110,
        tier: "comfort4",
        name: { en: "Widus Hotel Clark (4★)", ko: "위더스 호텔 클라크 (4성)" },
        meta: { en: "Pool, spa & great golf-package value", ko: "수영장·스파를 갖춘 대표 가성비 호텔" },
      },
    ],
    spots: [
      {
        id: "smoki-moto",
        kind: "dining",
        type: { en: "Dining · Korean BBQ", ko: "맛집 · 한식 그릴" },
        name: "Smoki Moto (17F Clark Marriott)",
        desc: {
          en: "Charcoal Korean grill ranked #1 restaurant in Clark.",
          ko: "클라크 1위 평가 숯불 한식 그릴 레스토랑.",
        },
      },
      {
        id: "ristorante-verona",
        kind: "dining",
        type: { en: "Dining · Italian", ko: "맛집 · 이탈리안" },
        name: "Ristorante di Verona (Swissôtel)",
        desc: {
          en: "Open-kitchen Italian with 300+ wines & mountain views.",
          ko: "오픈 키친 이탈리안 & 300종 이상의 와인 셀렉션.",
        },
      },
      {
        id: "hann-bar20",
        kind: "nightlife",
        type: { en: "Nightlife · Casino", ko: "나이트라이프 · 카지노" },
        name: "Hann Casino Resort & Bar 20",
        desc: {
          en: "24h casino floor, mixology lounge & Hard Rock Café live bands.",
          ko: "24시간 카지노, 칵테일 바 & 하드록 카페 라이브 밴드.",
        },
      },
      {
        id: "walking-street",
        kind: "nightlife",
        type: { en: "Nightlife · Strip", ko: "나이트라이프 · 스트립" },
        name: "Walking Street / Fields Avenue",
        desc: {
          en: "10-min Grab ride from the Clark Freeport Gate.",
          ko: "클라크 프리포트 게이트에서 그랩 10분 거리.",
        },
      },
    ],
  },

  cebu: {
    id: "cebu",
    img: "/images/cebu.jpg",
    flightBaseUsd: 290,
    rating: 4.7,
    title: { en: "Cebu & Mactan", ko: "세부 & 막탄" },
    short: { en: "Cebu", ko: "세부" },
    shortSub: { en: "Resort & Beach", ko: "리조트·비치" },
    sub: {
      en: "Sea-view hilltop golf · Beach resorts · Lechon & rooftop bars",
      ko: "바다 전망 골프 · 비치 리조트 · 레촌 & 루프탑 바",
    },
    blurb: {
      en: "Hilltop views at Alta Vista, the classic Cebu Country Club round, then Mactan Island links right beside the airport.",
      ko: "언덕 위 알타 비스타, 전통의 세부 컨트리 클럽, 그리고 공항 바로 옆 막탄 아일랜드 코스까지.",
    },
    tags: [
      { en: "Beach resort", ko: "비치 리조트" },
      { en: "Hilltop sea views", ko: "언덕 위 오션뷰" },
      { en: "Lechon & rooftops", ko: "레촌·루프탑" },
    ],
    flightShort: { en: "~4h 28m ($266+ RT)", ko: "약 4시간 28분 (왕복 $266~)" },
    bestDays: { en: "Thu–Sun (wkdy CCC)", ko: "목~일 (CCC 평일)" },
    flights: [
      {
        tag: { en: "Outbound", ko: "출국" },
        text: {
          en: "ICN → CEB nonstop (≈4h 28m) · Korean Air · Jeju Air · Cebu Pacific · Jin Air",
          ko: "ICN → CEB 직항(약 4시간 28분) · 대한항공 · 제주항공 · 세부퍼시픽 · 진에어",
        },
      },
      {
        tag: { en: "Fare note", ko: "운임 참고" },
        text: {
          en: "Recent Trip.com lows: $106 one-way / $266 round-trip (1 stop) · $310+ nonstop",
          ko: "트립닷컴 최근 최저가: 편도 $106~ / 왕복 $266~(경유) · 직항 $310~",
        },
      },
      {
        tag: { en: "Return", ko: "귀국" },
        text: {
          en: "CEB → ICN direct with the same carriers — an easy morning or late-night departure after a Mactan round.",
          ko: "CEB → ICN 직항 — 막탄 라운딩 후 오전 또는 심야 편으로 여유롭게 귀국.",
        },
      },
    ],
    itinerary: [
      {
        d: { en: "Day 1", ko: "1일차" },
        t: { en: "Arrive Cebu → Lechon Dinner", ko: "세부 도착 → 레촌 저녁" },
        x: {
          en: "Check in at Radisson Blu Cebu or a Mactan beach resort. Welcome dinner at Rico's Lechon.",
          ko: "래디슨 블루 세부 또는 막탄 비치 리조트 체크인. 리코스 레촌 환영 저녁.",
        },
      },
      {
        d: { en: "Day 2", ko: "2일차" },
        t: { en: "Alta Vista Golf & CC", ko: "알타 비스타 골프 & CC" },
        x: {
          en: "Hilltop city-and-sea views. Evening penthouse dinner at Blu Bar & Grill (Marco Polo Plaza).",
          ko: "시티+바다 전망 언덕 코스. 저녁 마르코폴로 Blu Bar & Grill 루프탑 디너.",
        },
      },
      {
        d: { en: "Day 3", ko: "3일차" },
        t: { en: "Cebu Country Club (weekday)", ko: "세부 컨트리 클럽 (평일)" },
        x: {
          en: "Classic tree-lined round. Night out at IT Park: Straight Up 17F rooftop & live music bars.",
          ko: "전통 명문 라운딩. IT 파크 & Straight Up 17층 루프탑, 라이브 뮤직 바.",
        },
      },
      {
        d: { en: "Day 4", ko: "4일차" },
        t: { en: "Mactan Island Golf / Spa & Flight", ko: "막탄 아일랜드 GC / 스파 & 귀국" },
        x: {
          en: "Easy round next to the airport (or island-hopping/spa), then CEB → ICN.",
          ko: "공항 옆 코스 라운딩(또는 호핑·스파) 후 CEB → ICN 귀국.",
        },
      },
    ],
    courses: [
      {
        id: "altavista",
        feeUsd: 125,
        name: { en: "Alta Vista Golf & CC", ko: "알타 비스타 골프 & CC" },
        meta: {
          en: "18h par 72 · Panoramic Cebu City & Mactan sea views",
          ko: "18홀 파72 · 세부 시티+막탄 바다 파노라마 전망",
        },
      },
      {
        id: "ccc",
        feeUsd: 115,
        name: { en: "Cebu Country Club", ko: "세부 컨트리 클럽" },
        meta: { en: "Private oldest club · Weekday guest rounds", ko: "회원제 최고 명문 · 평일 게스트 라운딩" },
        warn: { en: "Guest rounds on weekdays only", ko: "게스트 라운딩은 평일만 가능" },
        weekdayOnly: true,
      },
      {
        id: "mactan",
        feeUsd: 95,
        name: { en: "Mactan Island Golf Club", ko: "막탄 아일랜드 GC" },
        meta: {
          en: "Flat course next to the airport (bring passport/ID)",
          ko: "공항 인접 평지 코스 (여권/신분증 지참)",
        },
      },
    ],
    hotels: [
      {
        id: "radisson",
        nightUsd: 140,
        tier: "city5",
        name: { en: "Radisson Blu Cebu (5★ City)", ko: "래디슨 블루 세부 (5성 시티)" },
        meta: { en: "Top access to rooftops & IT Park", ko: "루프탑·IT 파크 접근성 최고" },
      },
      {
        id: "mactan_res",
        nightUsd: 210,
        tier: "resort5",
        name: {
          en: "Mactan Beach Resort (Plantation Bay / Shangri-La)",
          ko: "막탄 비치 리조트 (플랜테이션 베이 / 샹그릴라)",
        },
        meta: { en: "Oceanfront resort + spa for non-golfers", ko: "비골프 동반객도 만족하는 휴양 리조트" },
      },
    ],
    spots: [
      {
        id: "ricos-lechon",
        kind: "dining",
        type: { en: "Dining · Iconic", ko: "맛집 · 대표" },
        name: "Rico's Lechon",
        desc: {
          en: "Famous Cebu roasted pork (IT Park & Escario branches).",
          ko: "세부 필수 맛집 레촌 (IT 파크 / 에스카리오 지점).",
        },
      },
      {
        id: "blu-bar",
        kind: "dining",
        type: { en: "Dining · Rooftop", ko: "맛집 · 루프탑" },
        name: "Blu Bar & Grill (Marco Polo Plaza)",
        desc: {
          en: "Penthouse steak & seafood overlooking city lights (₱2,500–4,000).",
          ko: "마르코폴로 펜트하우스 야경 스테이크 & 해산물 (₱2,500~4,000).",
        },
      },
      {
        id: "straight-up",
        kind: "nightlife",
        type: { en: "Nightlife · IT Park", ko: "나이트라이프 · IT 파크" },
        name: "Straight Up (Seda 17F) & Verified Rooftop",
        desc: {
          en: "Skyline BBQ buffet (Wed–Thu ₱999) & 360° cocktails (₱350–500).",
          ko: "스카이라인 BBQ 뷔페(수·목 ₱999) & 360도 칵테일 바(₱350~500).",
        },
      },
      {
        id: "ibiza",
        kind: "nightlife",
        type: { en: "Beach club · Mactan", ko: "비치 클럽 · 막탄" },
        name: "Ibiza Beach Club (Mövenpick)",
        desc: {
          en: "Nightly seaside shows & cocktails right on Mactan.",
          ko: "막탄 해변에서 즐기는 나이트 쇼 & 칵테일.",
        },
      },
    ],
  },
};

export const DEFAULT_SELECTIONS: Record<RegionId, { courses: string[]; hotel: string }> = {
  tagaytay: { courses: ["midlands", "splendido"], hotel: "taal_seda" },
  clark: { courses: ["mimosa", "sunvalley"], hotel: "swissotel" },
  cebu: { courses: ["altavista", "ccc"], hotel: "radisson" },
};
