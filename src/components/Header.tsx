"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { cloudEnabled } from "@/lib/supabase";

import { GROUPS, HOME as home, DIRECT as direct, MY_NAME } from "@/lib/nav";
import Avatar from "./Avatar";
import { useProfile } from "./useProfile";
import NavIcon from "./NavIcon";

const Icon = NavIcon;

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="9" fill="#FFE347" />
        <path d="M8 15.5l4.6 4.6L22 10" fill="none" stroke="#1C2430" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[26px] font-extrabold leading-none tracking-[-0.05em]">정함</span>
    </span>
  );
}

export default function Header() {
  const path = usePathname();
  const { user } = useAuth();
  const profile = useProfile();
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
  const tab = (active: boolean) => `flex items-center gap-1 rounded-lg px-3 py-2 text-[16.5px] ${active ? "font-bold text-ink" : "text-steel hover:text-ink"}`;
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
                            <span className="block text-[17px] font-bold">{m.label}</span>
                            <span className="block text-[15px] leading-5 text-steel">{m.desc}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {direct.map((n) =>
              n.href === "/plus" ? (
                <Link key={n.href} href={n.href} className={`ml-1 flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[16px] font-extrabold ${on(n.href) ? "bg-ink text-lemon" : "bg-lemon text-ink hover:bg-lemon-deep"}`}>
                  <span aria-hidden="true">★</span>
                  {n.label}
                </Link>
              ) : (
                <Link key={n.href} href={n.href} className={tab(on(n.href))}>
                  {n.label}
                </Link>
              ),
            )}
          </nav>
        </div>
        <div className="flex items-center gap-1 text-[16px]">
          <Link href="/my" aria-label={MY_NAME} className={`flex items-center gap-1.5 rounded-full border-2 py-1 pl-1 pr-1 font-bold sm:pr-3.5 ${on("/my") ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink"}`}>
            <Avatar src={profile.avatar} name={profile.nickname} size={28} />
            <span className="hidden max-w-[110px] truncate sm:inline">{profile.nickname ?? MY_NAME}</span>
          </Link>
          {cloudEnabled && (
            <Link href="/login" className={`hidden rounded-lg px-3 py-2 lg:block ${on("/login") ? "font-bold text-ink" : "text-steel hover:text-ink"}`}>
              {user ? "계정" : "로그인"}
            </Link>
          )}
          <Link href="/check?scan=1" className="whitespace-nowrap rounded-[10px] bg-ink px-3.5 py-2 font-bold text-white hover:bg-ink/85">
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
              <h2 className="px-1 pb-1.5 text-[13.5px] font-bold text-mist">{g.label}</h2>
              <ul className="grid gap-1">
                {g.items.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} className={`flex items-center gap-3 rounded-xl px-2 py-2.5 ${on(m.href) ? "bg-fog" : ""}`}>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink text-lemon">
                        <Icon d={m.icon} />
                      </span>
                      <span>
                        <span className="block text-[17.5px] font-bold leading-tight">{m.label}</span>
                        <span className="block text-[14px] text-steel">{m.desc}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h2 className="px-1 pb-1.5 text-[13.5px] font-bold text-mist">바로가기</h2>
            <ul className="grid grid-cols-2 gap-2">
              {[home, { href: "/my", label: MY_NAME, desc: "", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0" }, ...direct, ...(cloudEnabled ? [{ href: "/login", label: user ? "계정" : "로그인", desc: "", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0" }] : [])].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-3 text-[17px] font-bold ${n.href === "/plus" ? "border-lemon-deep bg-lemon" : on(n.href) ? "border-ink" : "border-line"}`}>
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
