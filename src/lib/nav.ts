// 상단 메뉴와 홈의 기능 소개가 같은 데이터를 씁니다(메뉴를 바꾸면 홈도 같이 바뀝니다).
/** 내 공간(프로필·기록) 이름. 바꾸려면 여기만 고치면 헤더·페이지에 모두 반영된다 */
export const MY_NAME = "마이정함";

export type Item = { href: string; label: string; desc: string; icon: string };

export const GROUPS: { id: string; label: string; items: Item[] }[] = [
  {
    id: "find",
    label: "제품",
    items: [
      { href: "/products", label: "전체 제품", desc: "검색, 필터, 피부 타입별 추천순", icon: "M11 4a7 7 0 105 12l4 4M11 7a4 4 0 110 8 4 4 0 010-8" },
      { href: "/brands", label: "브랜드별", desc: "이름으로 찾고 제품을 모아 봅니다", icon: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10" },
      { href: "/saved", label: "찜·비교", desc: "담아 둔 제품을 나란히 봅니다", icon: "M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z" },
    ],
  },
  {
    id: "care",
    label: "진단·상담",
    items: [
      { href: "/counsel", label: "고민 상담", desc: "상황을 말하면 맞는 제품을 찾습니다", icon: "M5 5h14v10H9l-4 4z" },
      { href: "/mine", label: "쓰는 제품 검사", desc: "지금 쓰는 순서와 궁합을 확인합니다", icon: "M5 12l4 4 10-10M4 5h6M4 19h6" },
      { href: "/scan", label: "피부 스캔 기록", desc: "다시 찍어 변화를 비교합니다", icon: "M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M9 10h.01M15 10h.01M9 15c1.5 1.2 4.5 1.2 6 0" },
    ],
  },
];

export const HOME: Item = { href: "/", label: "홈", desc: "처음 화면", icon: "M4 11l8-7 8 7M6 10v9h4v-5h4v5h4v-9" };

export const DIRECT: Item[] = [
  { href: "/guide", label: "가이드", desc: "근거 있는 스킨케어 정보", icon: "M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h10" },
  { href: "/me", label: "내 루틴", desc: "4주 루틴과 오늘 할 일", icon: "M4 12h4l3-7 3 14 3-7h3" },
  { href: "/plus", label: "플러스", desc: "더 꼼꼼한 관리 기능(준비 중)", icon: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" },
];

/** 진단 시작 아이콘(홈 전용) */
export const CHECK_ICON = "M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M9 10h.01M15 10h.01M9 15c1.5 1.2 4.5 1.2 6 0";

export function iconOf(href: string): string {
  const all = [...GROUPS.flatMap((g) => g.items), ...DIRECT];
  return all.find((i) => i.href === href)?.icon ?? CHECK_ICON;
}
