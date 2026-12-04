"use client";
// 마이정함: 프로필(닉네임·사진·한 줄 고민·기본 정보), 내 피부 타입·고민, 지금 쓰는 제품, 최근 스캔, 찜·비교, 맞는/안 맞는 제품을 한곳에서 봅니다.
import { useEffect, useState } from "react";
import Link from "next/link";
import ProductThumb from "@/components/ProductThumb";
import Avatar from "@/components/Avatar";
import ProfileEditor from "@/components/ProfileEditor";
import { useProfile } from "@/components/useProfile";
import { MY_NAME } from "@/lib/nav";
import { useAuth } from "@/lib/auth";
import { cloudEnabled } from "@/lib/supabase";
import { byId, categoryLabel, concernLabel, type Product } from "@/lib/model";
import { skinTypeLabel, skinTypeOf, type Answers } from "@/lib/quiz";
import { SIGNAL_LABEL, toPct, type ScanSignals } from "@/lib/scan";
import { CONCERN_HUE, HUE } from "@/lib/tone";
import { loadAnswers, loadCompare, loadFitMarks, loadMine, loadSaved, loadScans, loadWish, type FitMark, type ScanRecord, type Saved } from "@/lib/store";

type Data = { a: Answers | null; saved: Saved | null; mine: string[]; scans: ScanRecord[]; wish: string[]; cmp: string[]; marks: Record<string, FitMark> };
const EMPTY: Data = { a: null, saved: null, mine: [], scans: [], wish: [], cmp: [], marks: {} };
const pick = (ids: string[]) => ids.map((id) => byId.get(id)).filter(Boolean) as Product[];
const SKIN_UNKNOWN = "피부 타입 모름";
const SHAVE: Record<string, string> = { daily: "매일 면도", few: "주 몇 번 면도", rare: "면도 거의 안 함" };
const SENS: Record<string, string> = { often: "자주 따가움", sometimes: "가끔 따가움", rarely: "잘 안 따가움" };

function Card({ title, action, children, className = "" }: { title: string; action?: { href: string; label: string }; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-[24px] border-2 border-ink bg-white p-5 shadow-[4px_4px_0_0_#1C2430] sm:p-6 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[19px] font-extrabold tracking-[-0.03em]">{title}</h2>
        {action && (
          <Link href={action.href} className="shrink-0 rounded-full bg-fog px-3 py-1.5 text-[12.5px] font-bold hover:bg-lemon">
            {action.label} ›
          </Link>
        )}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line px-4 py-6 text-center">
      <p className="text-[14px] text-steel">{text}</p>
      <Link href={href} className="btn-primary mt-3 h-10 px-5 text-[14px]">{cta}</Link>
    </div>
  );
}

function ProductRow({ list, tag }: { list: Product[]; tag?: string }) {
  return (
    <ul className="grid gap-2">
      {list.map((p) => (
        <li key={p.id}>
          <Link href={`/p/${p.id}/`} className="flex items-center gap-3 rounded-2xl border border-line p-2.5 hover:border-ink">
            <ProductThumb p={p} size={48} />
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] text-steel">{categoryLabel[p.category]} · {p.brand}</span>
              <span className="block truncate text-[14.5px] font-bold">{p.name}</span>
            </span>
            {tag && <span className="shrink-0 text-[12px] font-bold text-steel">{tag}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function MyPage() {
  const { user } = useAuth();
  const [d, setD] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const profile = useProfile();
  useEffect(() => {
    const read = () => {
      const a = loadAnswers();
      setD({ a, saved: loadSaved(), mine: [...loadMine(), ...((a?.mine ?? []).map((x) => x.id).filter(Boolean) as string[])], scans: loadScans(), wish: loadWish(), cmp: loadCompare(), marks: loadFitMarks() });
      setReady(true);
    };
    read();
    window.addEventListener("jh-store", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("jh-store", read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const { a, saved, scans, wish, cmp, marks } = d;
  const last = scans[scans.length - 1];
  const diagType = a && a.feel ? skinTypeLabel[skinTypeOf(a)] : last ? skinTypeLabel[last.skinType] : null;
  // 프로필에서 직접 고른 값을 우선하고, 없으면 진단 결과를 보여 준다
  const type = profile.skinType === "unknown" ? SKIN_UNKNOWN : profile.skinType ? skinTypeLabel[profile.skinType] : diagType;
  const concerns = profile.worries?.length ? profile.worries : a?.concerns ?? [];
  const nick = profile.nickname;
  const noProfile = !profile.nickname && !profile.bio && !profile.age && !profile.avatar;
  const routine = pick(saved?.ids ?? []);
  const using = pick(d.mine.filter((id) => !(saved?.ids ?? []).includes(id)));
  const good = pick(Object.keys(marks).filter((id) => marks[id] === "good"));
  const bad = pick(Object.keys(marks).filter((id) => marks[id] === "bad"));
  const top = last ? (Object.entries(toPct(last.signals, last.v)) as [keyof ScanSignals, number][]).sort((x, y) => y[1] - x[1]).slice(0, 4) : [];

  const tiles = [
    { href: "/saved", n: wish.length, label: "찜한 제품" },
    { href: "/compare", n: cmp.length, label: "비교함" },
    { href: "/products?view=good", n: good.length, label: "나와 맞는" },
    { href: "/products?view=bad", n: bad.length, label: "안 맞는" },
  ];

  return (
    <div className="-mb-24 bg-[#E9EEF4] pb-24">
      <div className="page max-w-[980px] pb-16 pt-8 sm:pt-12">
        {/* 프로필 */}
        <section className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-9">
          <div aria-hidden="true" className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-lemon/20" />
          <div className="relative flex items-start gap-4 sm:gap-5">
            <Avatar src={profile.avatar} name={nick} size={84} className="!rounded-[26px] ring-4 ring-lemon" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-lemon">{MY_NAME}</p>
              <h1 className="mt-0.5 truncate text-[26px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[34px]">
                {ready ? (nick ?? (user ? "닉네임을 정해 주세요" : type ? `${type} 피부` : "프로필을 만들어 보세요")) : "\u00a0"}
              </h1>
              {profile.bio ? (
                <p className="mt-1.5 text-[15px] leading-6 text-white/85">&ldquo;{profile.bio}&rdquo;</p>
              ) : (
                ready && <p className="mt-1.5 text-[14px] text-white/55">요즘 피부 고민을 한 줄로 남겨 보세요</p>
              )}
            </div>
            <button type="button" onClick={() => setEditing(!editing)} aria-expanded={editing} className="hidden shrink-0 rounded-full bg-lemon px-4 py-2 text-[13.5px] font-extrabold text-ink hover:bg-lemon-deep sm:block">
              {editing ? "닫기" : "수정하기"}
            </button>
          </div>

          {ready && (
            <div className="relative mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[12.5px] font-bold text-white/60">기본 정보</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[13.5px] font-bold">
                  <span className="rounded-full bg-white/12 px-3 py-1">{profile.age ?? "나이대 미입력"}</span>
                  <span className="rounded-full bg-white/12 px-3 py-1">{type ? (type === SKIN_UNKNOWN ? type : `${type} 피부`) : "피부 타입 미입력"}</span>
                  {a?.shave && <span className="rounded-full bg-white/12 px-3 py-1">{SHAVE[a.shave]}</span>}
                  {a?.sensitive && <span className="rounded-full bg-white/12 px-3 py-1">{SENS[a.sensitive]}</span>}
                </div>
              </div>
              <div>
                <p className="text-[12.5px] font-bold text-white/60">지금 걱정되는 것</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {concerns.length ? (
                    concerns.map((c) => (
                      <span key={c} className={`rounded-full px-3 py-1 text-[13.5px] font-bold ${HUE[CONCERN_HUE[c]].chip}`}>{concernLabel[c]}</span>
                    ))
                  ) : (
                    <span className="text-[14px] text-white/55">아직 없습니다</span>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="relative mt-6 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setEditing(!editing)} aria-expanded={editing} className="btn-primary h-11 px-5 text-[14px] sm:hidden">
              {editing ? "닫기" : noProfile ? "프로필 만들기" : "수정하기"}
            </button>
            {ready && noProfile && (
              <button type="button" onClick={() => setEditing(true)} className="btn-primary hidden h-11 px-5 text-[14px] sm:inline-flex">프로필 만들기</button>
            )}
            <Link href="/check?scan=1" className="btn h-11 border-2 border-white/30 px-5 text-[14px] text-white hover:border-white">{a ? "진단 다시 하기" : "사진으로 진단하기"}</Link>
            {cloudEnabled && !user && (
              <Link href="/login" className="inline-flex h-11 items-center rounded-full bg-white/12 px-4 text-[13.5px] font-bold hover:bg-white/20">로그인하고 닉네임·기록 이어 쓰기 ›</Link>
            )}
          </div>
          <p className="relative mt-4 text-[12.5px] text-white/50">{user ? "로그인됨 · 기록이 기기 사이에 이어집니다" : "이 기기에 저장됨 · 로그인하면 다른 기기에서도 이어집니다"}</p>
        </section>

        {editing && <ProfileEditor initial={profile} onClose={() => setEditing(false)} />}

        {/* 바로가기 타일 */}
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map((t) => (
            <li key={t.label}>
              <Link href={t.href} className="block rounded-2xl border-2 border-ink bg-lemon px-4 py-4 transition-transform hover:-translate-y-0.5">
                <span className="block text-[30px] font-extrabold leading-none tabular-nums tracking-[-0.04em]">{ready ? t.n : "-"}</span>
                <span className="mt-1.5 block text-[13.5px] font-bold">{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Card title="지금 바르는 제품" action={{ href: "/mine", label: routine.length || using.length ? "수정하기" : "제품 검사" }}>
            {routine.length || using.length ? (
              <div className="grid gap-4">
                {routine.length > 0 && (
                  <div>
                    <p className="mb-2 text-[12.5px] font-bold text-steel">내 루틴 · 바르는 순서</p>
                    <ProductRow list={routine} />
                  </div>
                )}
                {using.length > 0 && (
                  <div>
                    <p className="mb-2 text-[12.5px] font-bold text-steel">쓰고 있다고 입력한 제품</p>
                    <ProductRow list={using} />
                  </div>
                )}
              </div>
            ) : (
              <Empty text="아직 등록한 제품이 없습니다. 지금 쓰는 제품을 넣으면 맞는지 검사해 드립니다." href="/mine" cta="쓰는 제품 검사하기" />
            )}
          </Card>

          <Card title="최근 피부 스캔" action={{ href: "/scan", label: "다시 스캔·기록" }}>
            {last ? (
              <div>
                <p className="text-[12.5px] text-steel">{last.at} · AI 추정, 참고용 · 기록 {scans.length}회</p>
                <ul className="mt-3 grid gap-3">
                  {top.map(([k, v]) => (
                    <li key={k}>
                      <div className="flex items-baseline justify-between text-[13.5px]">
                        <span className="font-bold">{SIGNAL_LABEL[k]}</span>
                        <span className="tabular-nums text-steel">{v}%</span>
                      </div>
                      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-fog">
                        <div className="h-full rounded-full bg-lemon-deep" style={{ width: `${Math.max(3, v)}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Empty text="아직 스캔 기록이 없습니다. 사진 한 장이면 보이는 고민이 숫자로 나옵니다." href="/check?scan=1" cta="사진으로 스캔하기" />
            )}
          </Card>

          <Card title="찜한 제품" action={{ href: "/saved", label: "수정하기" }}>
            {wish.length ? (
              <div>
                <ProductRow list={pick(wish).slice(0, 4)} />
                <div className="mt-3 flex gap-2">
                  <Link href="/compare" className="btn-dark h-10 flex-1 text-[13.5px]">비교함 {cmp.length}개 보기</Link>
                  <Link href="/products?view=wish" className="btn-ghost h-10 flex-1 text-[13.5px]">제품 목록에서</Link>
                </div>
              </div>
            ) : (
              <Empty text="제품 카드의 ♡를 누르면 여기에 모입니다. 같은 종류끼리 비교도 할 수 있습니다." href="/products" cta="제품 보러 가기" />
            )}
          </Card>

          <Card title="내 제품 기록" action={{ href: "/products?view=good", label: "수정하기" }}>
            {good.length || bad.length ? (
              <div className="grid gap-4">
                {good.length > 0 && (
                  <div>
                    <p className="mb-2 text-[12.5px] font-extrabold text-tag-green-fg">👍 나와 맞는 제품 {good.length}</p>
                    <ProductRow list={good.slice(0, 3)} />
                  </div>
                )}
                {bad.length > 0 && (
                  <div>
                    <p className="mb-2 text-[12.5px] font-extrabold text-tag-red-fg">👎 안 맞는 제품 {bad.length}</p>
                    <ProductRow list={bad.slice(0, 3)} />
                  </div>
                )}
                <p className="text-[12.5px] leading-5 text-steel">이 기록을 바탕으로, 제품 목록에서 안 맞았던 성분이 든 제품에는 &lsquo;비추&rsquo;가 표시됩니다.</p>
              </div>
            ) : (
              <Empty text="제품 상세에서 '나와 맞아요 / 안 맞아요'를 눌러 두면 새 제품을 고를 때 참고합니다." href="/products" cta="제품에서 기록하기" />
            )}
          </Card>
        </div>

        <p className="mt-6 text-[12.5px] leading-5 text-steel">진단은 정함 추천을 위한 참고값입니다. 사진은 저장하지 않고 추정값만 남깁니다.{user ? " 로그인한 동안 기록은 클라우드에 저장됩니다." : ""}</p>
      </div>
    </div>
  );
}
