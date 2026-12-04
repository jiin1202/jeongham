"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { cloudEnabled } from "@/lib/supabase";

// 메뉴는 두 묶음(제품 / 진단·상담)과 바로가기(가이드, 내 루틴)로 나누고, 항목마다 한 줄 설명을 붙입니다.
type Item = { href: string; label: string; desc: string; icon: string };
const GROUPS: { id: string; label: string; items: Item[] }[] = [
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
const home: Item = { href: "/", label: "홈", desc: "처음 화면", icon: "M4 11l8-7 8 7M6 10v9h4v-5h4v5h4v-9" };
const direct: Item[] = [
  { href: "/guide", label: "가이드", desc: "근거 있는 스킨케어 정보", icon: "M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h10" },
  { href: "/me", label: "내 루틴", desc: "4주 루틴과 오늘 할 일", icon: "M4 12h4l3-7 3 14 3-7h3" },
  { href: "/plus", label: "플러스", desc: "더 꼼꼼한 관리 기능(준비 중)", icon: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" },
];

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="20" height="20" rx="6" fill="none" stroke="#1C2430" strokeWidth="2" />
        <path d="M6 11.5l3.2 3.2L16 7.8" fill="none" stroke="#E8B800" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[19px] font-extrabold tracking-[-0.04em]">정함</span>
    </span>
  );
}

export default function Header() {
  const path = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState<string | null>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => setOpen(null), [path]);
  // 바깥을 누르거나 Esc를 누르면 닫습니다
  useEffect(() => {
    const out = (e: MouseEvent) => bar.current && !bar.current.contains(e.target as Node) && setOpen(null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", out);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  const on = (h: string) => (h === "/" ? path === "/" : !!path?.startsWith(h));
  const tab = (active: boolean) => `flex items-center gap-1 rounded-lg px-3 py-2 text-[14.5px] ${active ? "font-bold text-ink" : "text-steel hover:text-ink"}`;
  return (
    <header ref={bar} className="sticky top-0 z-30 border-b border-line/70 bg-white/95 backdrop-blur">
      <div className="page flex h-14 items-center justify-between sm:h-16">
        <div className="flex items-center gap-2">
          <Link href="/" aria-label="정함 홈" className="mr-3">
            <Logo />
          </Link>
          <nav aria-label="주 메뉴" className="hidden items-center sm:flex">
            <Link href="/" className={tab(on("/"))} aria-current={on("/") ? "page" : undefined}>
              {home.label}
            </Link>
            {GROUPS.map((g) => (
              <div key={g.id} className="relative">
                <button type="button" aria-expanded={open === g.id} aria-haspopup="true" onClick={() => setOpen(open === g.id ? null : g.id)} className={tab(g.items.some((m) => on(m.href)) || open === g.id)}>
                  {g.label}
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={`transition-transform ${open === g.id ? "rotate-180" : ""}`}>
                    <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {open === g.id && (
                  <ul className="absolute left-0 top-full z-40 mt-2 w-[320px] rounded-2xl border border-line bg-white p-2 shadow-[0_16px_40px_-12px_rgba(28,36,48,0.25)]">
                    {g.items.map((m) => (
                      <li key={m.href}>
                        <Link href={m.href} className={`flex items-start gap-3 rounded-xl px-3 py-3 ${on(m.href) ? "bg-fog" : "hover:bg-fog"}`}>
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink text-lemon">
                            <Icon d={m.icon} />
                          </span>
                          <span>
                            <span className="block text-[15px] font-bold">{m.label}</span>
                            <span className="block text-[13px] leading-5 text-steel">{m.desc}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {direct.map((n) => (
              <Link key={n.href} href={n.href} className={tab(on(n.href))}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1 text-[14px]">
          {cloudEnabled && (
            <Link href="/login" className={`hidden rounded-lg px-3 py-2 sm:block ${on("/login") ? "font-bold text-ink" : "text-steel hover:text-ink"}`}>
              {user ? "계정" : "로그인"}
            </Link>
          )}
          <Link href="/check?scan=1" className="rounded-[10px] bg-ink px-3.5 py-2 font-bold text-white hover:bg-ink/85">
            사진 진단
          </Link>
          <button type="button" aria-label="메뉴" aria-expanded={open === "menu"} onClick={() => setOpen(open === "menu" ? null : "menu")} className="flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-fog sm:hidden">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d={open === "menu" ? "M4 4l12 12M16 4L4 16" : "M3 6h14M3 10h14M3 14h14"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </button>
        </div>
      </div>

      {open === "menu" && (
        <div className="page max-h-[calc(100vh-56px)] overflow-y-auto border-t border-line/70 pb-5 pt-3 sm:hidden">
          {GROUPS.map((g) => (
            <section key={g.id} className="mb-3">
              <h2 className="px-1 pb-1.5 text-[12px] font-bold text-mist">{g.label}</h2>
              <ul className="grid gap-1">
                {g.items.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} className={`flex items-center gap-3 rounded-xl px-2 py-2.5 ${on(m.href) ? "bg-fog" : ""}`}>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink text-lemon">
                        <Icon d={m.icon} />
                      </span>
                      <span>
                        <span className="block text-[15.5px] font-bold leading-tight">{m.label}</span>
                        <span className="block text-[12.5px] text-steel">{m.desc}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h2 className="px-1 pb-1.5 text-[12px] font-bold text-mist">바로가기</h2>
            <ul className="grid grid-cols-2 gap-2">
              {[home, ...direct, ...(cloudEnabled ? [{ href: "/login", label: user ? "계정" : "로그인", desc: "", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0" }] : [])].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-3 text-[15px] font-bold ${on(n.href) ? "border-ink" : "border-line"}`}>
                    <Icon d={n.icon} className="shrink-0" />
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </header>
  );
}
