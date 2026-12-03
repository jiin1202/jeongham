// 스킨케어 가이드. 모든 문장은 아래 sources의 공개 자료를 근거로 정함이 쉽게 풀어 쓴 것.
// 조회일: 2026-11-17

export type Block = { h?: string; p?: string; list?: string[] };
export type Guide = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  body: Block[];
  cta?: { href: string; label: string };
  sources: { title: string; url: string }[];
  /** 출처를 확인한 날(없으면 2026-11-17) */
  checked?: string;
};

export type GuideTopic = "기본" | "피부 타입" | "고민" | "성분·선케어";
export const TOPICS: GuideTopic[] = ["기본", "피부 타입", "고민", "성분·선케어"];
/** 가이드 표지: 주제, 색, 이모지, 사진(photo: Supabase AI 이미지 이름, local: public/guide/<주소>.webp의 대체 글, 없으면 색 타일만) */
export const GUIDE_META: Record<string, { topic: GuideTopic; hue: "red" | "violet" | "blue" | "orange" | "pink" | "green" | "indigo" | "gray"; emoji: string; photo?: string; local?: string }> = {
  "routine-order": { topic: "기본", hue: "green", emoji: "🧴", photo: "step-moist" },
  "after-shave": { topic: "기본", hue: "indigo", emoji: "🪒", photo: "after-shave" },
  sunscreen: { topic: "성분·선케어", hue: "orange", emoji: "☀️", photo: "step-sun" },
  "trouble-ingredients": { topic: "고민", hue: "red", emoji: "🧪", photo: "check-log" },
  "retinol-101": { topic: "성분·선케어", hue: "indigo", emoji: "🌙", photo: "evening" },
  "dry-skin": { topic: "피부 타입", hue: "orange", emoji: "💧", photo: "hero-morning" },
  "oily-skin": { topic: "피부 타입", hue: "blue", emoji: "✨", photo: "step-wash" },
  sensitive: { topic: "피부 타입", hue: "pink", emoji: "🌿", local: "제품을 팔 안쪽에 발라 패치 테스트를 하는 남성" },
  pores: { topic: "고민", hue: "violet", emoji: "🔍", local: "모공이 도드라져 보이는 20대 남성의 얼굴 근접 사진" },
  exfoliate: { topic: "성분·선케어", hue: "green", emoji: "🧽", local: "각질 제거 전후 피부 단면을 보여 주는 설명 그림" },
};

export const guides: Guide[] = [
  {
    slug: "routine-order",
    title: "남자 스킨케어, 순서는 이것만 기억하십시오",
    summary: "세안 → (토너) → 보습 → 선크림. 아침과 저녁에 다른 건 선크림 하나입니다.",
    minutes: 3,
    body: [
      { p: "제품이 많아질수록 순서가 헷갈리지만 기본은 단순합니다. 묽은 것에서 진한 것 순서로 바르고, 아침엔 마지막에 선크림을 바르면 됩니다." },
      {
        h: "아침",
        list: [
          "세안: 미지근한 물로 얼굴을 적시고 손끝으로 세안제를 문지릅니다. 수건이나 스펀지로 문지르면 자극이 될 수 있습니다.",
          "토너(선택): 세안 후 당기면 씁니다. 안 당기면 건너뛰어도 괜찮습니다.",
          "보습: 로션이나 크림, 올인원 중 하나면 충분합니다.",
          "선크림: 맨 마지막에 바릅니다. 실내에만 있어도 바르는 습관이 좋습니다.",
        ],
      },
      {
        h: "저녁",
        list: ["세안: 선크림까지 씻어냅니다.", "토너(선택)", "세럼(선택): 고민 케어용 제품은 이때 씁니다.", "보습"],
      },
      { h: "세안은 하루 두 번이면 됩니다", p: "미국피부과학회(AAD)는 아침·저녁 두 번, 그리고 땀을 많이 흘린 뒤에 세안하라고 권합니다. 모자나 헬멧을 쓰고 흘린 땀은 피부를 자극할 수 있습니다. 더 자주 씻는다고 좋아지지 않습니다." },
      { h: "처음이면 3단계부터", p: "세안제, 올인원, 선크림 세 가지로 시작해도 충분합니다. 2~3주 써보고 건조하거나 고민이 남으면 그때 한 단계씩 더합니다." },
    ],
    cta: { href: "/check/", label: "내 피부에 맞는 3단계 정하기" },
    sources: [{ title: "AAD, Face washing 101", url: "https://www.aad.org/public/everyday-care/skin-care-basics/care/face-washing-101" }],
  },
  {
    slug: "after-shave",
    title: "면도할 때마다 따갑다면",
    summary: "면도는 도구보다 준비와 방법이 더 중요합니다. 피부과 전문의가 권하는 순서대로 정리했습니다.",
    minutes: 3,
    body: [
      { h: "면도 전", list: ["피부와 수염을 물로 충분히 적십니다. 샤워 직후가 가장 좋습니다.", "면도 크림이나 젤을 바릅니다. 건조하거나 예민하면 '민감 피부용' 표기를 확인하십시오."] },
      {
        h: "면도할 때",
        list: [
          "수염이 자라는 방향으로 밉니다. 인그로운 헤어와 면도 트러블을 줄이는 데 중요합니다.",
          "한 번 밀 때마다 면도날을 헹굽니다.",
          "같은 부위는 두 번 넘게 지나가지 않습니다.",
          "여드름이 난 곳은 가볍게 지나가고, 여드름을 깎아내려 하지 마십시오.",
        ],
      },
      { h: "면도 후", list: ["물로 헹구고 깨끗한 수건으로 두드려 말립니다.", "판테놀, 병풀(시카), 알란토인처럼 진정 성분이 든 보습제를 바릅니다.", "향료나 에탄올이 앞쪽에 있는 애프터셰이브는 예민하면 따가울 수 있습니다."] },
      { h: "면도날 교체", p: "AAD는 날을 갈거나 일회용 면도기를 버리는 주기로 5~7회 사용을 권합니다. 무딘 날은 자극을 늘립니다." },
      { h: "면도 트러블이 잦다면", p: "AAD는 면도 트러블이 잦으면 매일, 적어도 2~3일에 한 번 면도하라고 권합니다. 수염이 길게 자라 피부 안으로 말려 들어갈 시간을 줄이기 위해서입니다. 계속되면 피부과 진료를 받아 보십시오." },
    ],
    cta: { href: "/products/?c=moisturizer", label: "진정 성분 보습제 보기" },
    sources: [
      { title: "AAD, Hair removal: How to shave", url: "https://www.aad.org/public/everyday-care/skin-care-basics/hair/how-to-shave" },
      { title: "AAD, Razor bump remedies", url: "https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-remedies" },
    ],
  },
  {
    slug: "sunscreen",
    title: "선크림, 끈적임 없이 고르는 법",
    summary: "SPF·PA 숫자보다 매일 바를 수 있는 제형이 먼저입니다. 무기자차와 유기자차 차이도 정리했습니다.",
    minutes: 4,
    body: [
      { h: "숫자는 이 정도면 충분합니다", p: "AAD는 SPF 30 이상, 자외선A·B를 모두 막는(broad spectrum) 제품을 권합니다. SPF 30은 UVB의 약 97%를 막습니다. 국내 제품은 자외선A 차단 정도를 PA 등급(PA+ ~ PA++++)으로 표시합니다." },
      { h: "다시 바르기", p: "밖에 오래 있으면 약 2시간마다, 땀을 많이 흘렸거나 물에 들어갔다 나오면 바로 다시 바릅니다." },
      {
        h: "무기자차와 유기자차",
        list: [
          "무기자차(징크옥사이드, 티타늄디옥사이드): 빛을 반사합니다. 눈 시림이 덜한 편이지만 하얗게 뜨는 백탁이 생길 수 있습니다.",
          "유기자차: 빛을 흡수합니다. 백탁이 적고 가볍지만 눈가에 닿으면 시릴 수 있습니다.",
          "혼합자차: 두 방식을 섞어 단점을 줄인 타입입니다.",
        ],
      },
      {
        h: "싫은 점으로 고르기",
        list: ["끈적임이 싫다면: 젤·플루이드·세럼 제형", "백탁이 싫다면: 유기자차나 혼합자차", "눈 시림이 싫다면: 무기자차, 또는 스틱형으로 눈가를 피해서", "덧바르기 귀찮다면: 스틱형"],
      },
      { p: "정함 진단에서 '선크림이 싫은 이유'를 고르면 이 기준대로 제품을 골라드립니다. 제품 상세 페이지에서 자외선 차단 방식도 확인할 수 있습니다." },
    ],
    cta: { href: "/products/?c=sun", label: "선크림 비교하기" },
    sources: [
      { title: "AAD, Sunscreen FAQs", url: "https://www.aad.org/media/stats-sunscreen" },
      { title: "AAD, How to decode sunscreen labels", url: "https://www.aad.org/public/everyday-care/sun-protection/sunscreen/understand-sunscreen-labels" },
    ],
  },
  {
    slug: "trouble-ingredients",
    title: "트러블 성분, 화장품으로 할 수 있는 것과 없는 것",
    summary: "화장품은 여드름을 치료하지 않습니다. 도움이 되는 성분과, 병원에 가야 할 때를 정리했습니다.",
    minutes: 4,
    body: [
      { h: "먼저 알아둘 것", p: "식약처는 여드름 관련 화장품이 치료제가 아니라고 안내합니다. 기능성화장품은 '여드름성 피부 완화에 도움'을 줄 뿐이고, 이 기능성은 폼 클렌저처럼 씻어내는 제품에만 인정됩니다. 주성분으로는 살리실산이 가장 많이 쓰입니다." },
      { h: "기능성 표시 확인", p: "제품 포장에서 '기능성화장품' 문구를 확인하고, 의약품안전나라 누리집에서 기능성화장품 심사·보고 품목을 검색해 볼 수 있습니다. '여드름 치료' 같은 표현은 허위·과장 광고일 수 있습니다." },
      {
        h: "써볼 만한 성분",
        list: [
          "살리실산(BHA): 각질과 피지를 정리합니다. 국내에선 여드름성 피부 완화 기능성 세안제에 들어갑니다.",
          "나이아신아마이드, 징크: 피지·번들거림 케어에 흔히 쓰입니다.",
          "병풀(시카), 판테놀: 자극받은 피부를 진정시키는 데 쓰입니다.",
        ],
      },
      { h: "시간을 주십시오", p: "AAD는 새 트러블 제품을 최소 4주는 써보라고 권합니다. 며칠마다 제품을 바꾸면 오히려 피부가 자극받을 수 있습니다. 한두 개만 골라 꾸준히 쓰는 게 낫습니다." },
      { h: "병원에 가야 할 때", list: ["깊고 아픈 여드름(결절, 낭종)이 생길 때", "흉터가 남을 때", "시중 제품을 꾸준히 써도 나아지지 않을 때"] },
    ],
    cta: { href: "/check/", label: "트러블 고민으로 루틴 정하기" },
    sources: [
      { title: "식품의약품안전처, 여드름 화장품은 치료제가 아닙니다 (2025.5.)", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148943223" },
      { title: "AAD, 9 things to try when acne won't clear", url: "https://www.aad.org/public/diseases/acne/diy/wont-clear" },
    ],
  },
  {
    slug: "retinol-101",
    title: "레티놀, 처음 쓴다면 이렇게",
    summary: "적게, 드물게, 저녁에. 레티놀 입문자가 피부를 덜 괴롭히는 방법입니다.",
    minutes: 3,
    body: [
      { p: "레티놀 같은 레티노이드는 피부결과 탄력 케어에 쓰이지만, 처음엔 건조하거나 따가울 수 있습니다. 천천히 늘리는 게 핵심입니다." },
      {
        h: "시작하는 법",
        list: [
          "저녁에만 씁니다.",
          "처음엔 주 2회나 이틀에 한 번으로 시작하고, 괜찮으면 천천히 횟수를 늘립니다.",
          "얼굴 전체에 완두콩 한 알 크기면 충분합니다. 횟수를 늘려도 양은 늘리지 않습니다.",
          "바른 뒤엔 보습제를 바릅니다.",
          "다음 날 아침엔 선크림을 꼭 바릅니다.",
        ],
      },
      { h: "같이 쓰지 않는 게 좋은 것", p: "AHA·BHA 같은 각질 케어 제품과 같은 날 쓰면 자극이 겹칠 수 있습니다. 정함의 '쓰는 제품 검사'에 넣으면 겹치는 조합을 알려 드립니다." },
      { h: "멈춰야 할 때", p: "붉어짐이나 따가움이 며칠 이어지면 횟수를 줄이거나 쉽니다. 계속되면 피부과 전문의와 상담하십시오." },
    ],
    cta: { href: "/mine/", label: "쓰는 제품끼리 겹치는지 검사" },
    sources: [{ title: "UNC Health, Frequently Asked Questions About Retinoids", url: "https://healthtalk.unchealthcare.org/frequently-asked-questions-about-retinoids/" }],
  },
  {
    slug: "dry-skin",
    title: "건조하고 당길 때, 보습은 이렇게 바꿔 보십시오",
    summary: "로션보다 크림, 바르는 타이밍, 확인할 성분. 피부과학회 안내를 정리했습니다.",
    minutes: 3,
    checked: "2026-12-03",
    body: [
      { p: "세안하고 나면 얼굴이 당기고 각질이 일어난다면, 보습 제품과 바르는 방법부터 점검해 볼 만합니다." },
      { h: "바르는 타이밍", list: ["샤워나 세안 직후, 피부가 아직 촉촉할 때 바릅니다.", "손을 씻은 뒤나 건조하다고 느낄 때도 덧바릅니다.", "문지르지 말고 손끝으로 부드럽게 마사지하듯 펴 바릅니다."] },
      { h: "제형 고르기", p: "아주 건조하다면 로션보다 크림이나 연고 제형이 더 효과적인 편입니다. 가볍게 시작하되, 부족하게 느껴지면 한 단계 진한 제형으로 바꿔 보십시오." },
      { h: "성분 확인", list: ["디메티콘, 글리세린, 호호바오일, 라놀린 같은 성분이 들어 있는지 봅니다.", "세라마이드는 피부 장벽을 이루는 지방 성분을 보충해 주는 성분입니다.", "향료가 없는 '무향' 제품을 권합니다."] },
      { h: "생활 환경", list: ["공기가 건조한 시기에는 가습기로 실내 습도를 높일 수 있습니다.", "꽉 끼거나 거친 옷감은 건조한 피부를 자극할 수 있습니다."] },
      { h: "이럴 때는 피부과", p: "위 방법을 해 봐도 계속 건조하다면 피부과 전문의 상담을 권합니다." },
    ],
    cta: { href: "/products?skin=dry", label: "건성 추천순으로 제품 보기" },
    sources: [
      { title: "AAD, Dermatologists' top tips for relieving dry skin", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin" },
      { title: "AAD, How to pick a moisturizer", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer" },
    ],
  },
  {
    slug: "oily-skin",
    title: "번들거림이 신경 쓰일 때, 기본 습관 4가지",
    summary: "제품 표시 확인, 보습, 손대지 않기, 세안 횟수. 피부과학회가 권하는 기본기입니다.",
    minutes: 3,
    checked: "2026-12-03",
    body: [
      { p: "피부과학회는 알맞은 관리 루틴이 번들거림과 트러블을 줄이는 데 도움이 되며, 모두에게 맞는 한 가지 방법은 없다고 안내합니다. 아래는 그중 기본이 되는 습관입니다." },
      { h: "4가지 기본", list: ["오일프리(oil-free), 논코메도제닉(noncomedogenic)으로 표시된 제품을 고릅니다.", "번들거려도 보습제는 바릅니다. 피부 수분을 유지하는 데 필요합니다.", "세안, 보습, 선크림을 바를 때를 빼고는 얼굴을 만지지 않습니다.", "세안은 아침저녁 두 번, 미지근한 물로 순하게 합니다."] },
      { h: "참고", p: "번들거림이 심하거나 트러블이 계속된다면 관리법만으로 해결하려 하지 말고 피부과 전문의와 상의하십시오." },
    ],
    cta: { href: "/products?skin=oily", label: "지성 추천순으로 제품 보기" },
    sources: [
      { title: "AAD, How to control oily skin", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin" },
      { title: "AAD, Pores: How to minimize their appearance", url: "https://www.aad.org/public/skin-hair-nails/skin-care/pores" },
    ],
  },
  {
    slug: "pores",
    title: "모공이 커 보일 때 할 수 있는 것",
    summary: "막힌 모공과 번들거림이 모공을 크게 보이게 합니다. 세안 습관과 성분을 정리했습니다.",
    minutes: 3,
    checked: "2026-12-03",
    body: [
      { p: "피부과학회는 모공이 막혔거나 피부가 번들거리면 모공이 더 커 보일 수 있다고 설명합니다." },
      { h: "세안", list: ["하루 두 번 세안하면 모공이 막히는 것을 줄이고 번들거림도 줄이는 데 도움이 됩니다.", "뜨거운 물은 피부를 자극해 모공이 더 커 보이게 할 수 있으니 미지근한 물을 씁니다.", "박박 문지르면 염증이 생길 수 있으니 순하게 씻습니다."] },
      { h: "성분", p: "번들거리는 피부나 가벼운 여드름이 있다면 레티놀이나 레티닐팔미테이트가 든 제품이 도움이 될 수 있다고 안내합니다. 효과를 높이려면 자기 전에 바릅니다. 처음 쓴다면 레티놀 가이드를 먼저 읽어 보십시오." },
    ],
    cta: { href: "/products", label: "모공 고민 제품 찾아보기" },
    sources: [{ title: "AAD, Pores: How to minimize their appearance", url: "https://www.aad.org/public/skin-hair-nails/skin-care/pores" }],
  },
  {
    slug: "exfoliate",
    title: "각질 제거, 얼마나 해도 괜찮을까",
    summary: "물리적 방법과 화학적 방법, 고르는 기준, 과하면 생기는 일을 정리했습니다.",
    minutes: 2,
    checked: "2026-12-03",
    body: [
      { p: "집에서 하는 각질 제거는 크게 두 가지입니다. 브러시나 스크럽, 스펀지로 벗겨 내는 물리적 방법과 AHA·BHA 같은 산 성분으로 녹이는 화학적 방법입니다." },
      { h: "고르는 기준", list: ["방법은 피부 타입에 맞춰 고릅니다.", "내 피부 타입이 헷갈리거나 궁금한 점이 있다면 피부과 전문의에게 확인합니다."] },
      { h: "과하면 생기는 일", p: "너무 자주 하면 피부가 붉어지고 자극받을 수 있습니다. 붉어지거나 따갑다면 잠시 쉬는 것이 좋습니다." },
    ],
    cta: { href: "/guide/trouble-ingredients/", label: "트러블 성분 가이드 보기" },
    sources: [{ title: "AAD, How to safely exfoliate at home", url: "https://www.aad.org/public/everyday-care/skin-care-secrets/routine/safely-exfoliate-at-home" }],
  },
  {
    slug: "sensitive",
    title: "예민한 피부, 새 제품은 이렇게 시험해 보십시오",
    summary: "얼굴에 바르기 전 팔 안쪽 테스트, 고르는 기준, 세안과 햇빛 관리를 정리했습니다.",
    minutes: 3,
    checked: "2026-12-03",
    body: [
      { p: "새 제품을 쓰고 따갑거나 붉어진 적이 있다면, 얼굴 전체에 바르기 전에 먼저 시험해 보는 것이 좋습니다. 피부과학회는 붉어짐이 잦은 피부에 이 방법을 권합니다." },
      { h: "팔 안쪽 테스트", list: ["팔 안쪽의 작은 부위에 제품을 바릅니다.", "하루에 한 번, 일주일 정도 반복하며 반응을 봅니다.", "붉어지거나 가렵다면 그 제품은 쓰지 않습니다."] },
      { h: "고를 때", p: "논코메도제닉(모공을 막지 않음)으로 표시되고 민감한 피부용으로 만든 제품을 고릅니다. 제품 고르기가 어렵다면 피부과 전문의에게 추천을 받으십시오." },
      { h: "세안과 햇빛", list: ["아침저녁 두 번, 아주 순하게 씻습니다.", "햇빛을 받으면 쉽게 붉어진다면 챙이 넓은 모자를 쓰고 한낮 햇빛은 피합니다."] },
    ],
    cta: { href: "/products?skin=sensitive", label: "민감 피부 추천순으로 제품 보기" },
    sources: [{ title: "AAD, 6 rosacea skin care tips dermatologists give their patients", url: "https://www.aad.org/public/diseases/acne-and-rosacea/rosacea/6-rosacea-skin-care-tips-dermatologists-give-their-patients" }],
  },
];

export const guideBySlug = new Map(guides.map((g) => [g.slug, g]));
