import Link from "next/link";
import type { Metadata } from "next";
import PlusInterest from "./PlusInterest";
import Brand from "@/components/Brand";

export const metadata: Metadata = { title: "정함 플러스, 준비 중입니다 | 정함", description: "기본 기능은 계속 무료이고, 내 피부 기록을 계속 쌓는 기능은 월 1,900원(예정)의 정함 플러스로 준비하고 있습니다." };

const FREE = ["사진·질문 진단과 루틴 추천", "제품 939개 비교와 더 싼 대안", "아침·저녁 체크와 피부 기록", "코치의 먼저 연락(로그인한 사용자에게만)", "고민 상담, 쓰는 제품 검사"];

const PLUS = [
  { t: "재구매 최저가 알림", d: "다 쓸 때쯤 같은 제품이나 더 싼 대안이 있으면 알려 줍니다.", icon: "M12 3v18M16 7.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 2.6 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3" },
  { t: "언제든 피부 고민을 나누는 맞춤 코치", d: "알림만 받는 게 아니라, 궁금하거나 불안할 때 언제든 코치에게 피부 고민을 털어놓고 내 기록을 바탕으로 답을 받습니다.", icon: "M5 5h14v10H9l-4 4z" },
  { t: "피부 사진 기록, 계속 보관", d: "스캔 결과를 횟수 제한 없이 쌓아 몇 달 동안의 변화를 한눈에 봅니다.", icon: "M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M9 10h.01M15 10h.01M9 15c1.5 1.2 4.5 1.2 6 0" },
  { t: "나와 맞는 제품·안 맞는 제품 기록", d: "써 본 제품이 맞았는지 안 맞았는지, 어떤 성분이 좋았고 어떤 성분에서 따가웠는지 그대로 남겨 둡니다.", icon: "M5 12l4 4 10-10M4 5h6M4 19h6" },
  { t: "새 제품 볼 때, 내 경험으로 알려 주는 비추", d: "새 화장품을 찾을 때 내가 안 맞았던 성분이 들어 있으면 “과거에 안 좋았던 성분이 있어 비추합니다”라고 알려 줍니다. 맞았던 성분은 우선 추천합니다.", icon: "M12 4l9 16H3zM12 10v4M12 17h.01" },
];

export default function PlusPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-ink text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-lemon/15 blur-3xl" />
        <div className="page relative pb-14 pt-12 sm:pb-20 sm:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-lemon px-3 py-1 text-[15px] font-extrabold text-ink">
            <Brand /> 플러스 · 준비 중
          </p>
          <h1 className="mt-4 max-w-3xl text-[36px] font-extrabold leading-[1.12] tracking-[-0.045em] sm:text-[60px]">
            기본은 계속 무료입니다.
            <br />
            내 피부 기록은 <span className="text-lemon">플러스</span>에 남깁니다.
          </h1>
          <p className="mt-5 max-w-xl text-[18px] leading-7 text-white/70">진단, 추천, 비교, 루틴 체크는 앞으로도 무료로 둡니다. 계속 쓰는 사람에게 필요한 기능만 유료로 준비하고 있습니다. 구매 링크에 수수료를 붙이지 않는 원칙은 그대로입니다.</p>
          <div className="mt-8 flex flex-wrap items-end gap-x-3 gap-y-1">
            <p className="text-[56px] font-extrabold leading-none tabular-nums tracking-[-0.05em] text-lemon sm:text-[72px]">월 1,900원</p>
            <p className="pb-2 text-[16px] text-white/60">예정 가격 · 아직 결제할 수 없습니다</p>
          </div>
        </div>
      </section>

      <div className="page pb-20 pt-12">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
          <section className="self-start rounded-[24px] border border-line p-6 sm:p-7">
            <h2 className="text-[26px] font-extrabold tracking-[-0.03em]">무료</h2>
            <p className="mt-1 text-[16px] text-steel">지금 바로 모두 사용할 수 있습니다.</p>
            <ul className="mt-5 space-y-3">
              {FREE.map((f) => (
                <li key={f} className="flex gap-2.5 text-[17.5px] leading-6">
                  <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lemon text-[13.5px] font-extrabold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[24px] bg-ink p-6 text-white sm:p-7">
            <h2 className="text-[26px] font-extrabold tracking-[-0.03em]">
              플러스 <span className="ml-1 rounded-full bg-lemon px-2.5 py-0.5 align-middle text-[13.5px] font-bold text-ink">준비 중</span>
            </h2>
            <p className="mt-1 text-[16px] text-white/60">무료 기능에 더해 아래를 준비합니다.</p>
            <ul className="mt-5 grid gap-3">
              {PLUS.map((f) => (
                <li key={f.t} className="flex gap-4 rounded-2xl bg-white/[0.07] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lemon text-ink">
                    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={f.icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>
                    <span className="block text-[16.5px] font-bold">{f.t}</span>
                    <span className="mt-1 block text-[16px] leading-6 text-white/65">{f.d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <PlusInterest features={PLUS.map((f) => f.t)} />

        <p className="mt-10 text-[16px] text-steel">
          브랜드 협업 계획은 <Link href="/partners/" className="font-semibold text-ink underline underline-offset-4">여기</Link>, 추천 기준은 <Link href="/standard/" className="font-semibold text-ink underline underline-offset-4">추천 기준</Link>에 공개해 두었습니다.
        </p>
      </div>
    </div>
  );
}
