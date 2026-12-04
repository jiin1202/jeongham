import Link from "next/link";
import type { Metadata } from "next";
import PlusInterest from "./PlusInterest";

export const metadata: Metadata = { title: "정함 플러스, 준비 중입니다 | 정함", description: "기본 기능은 계속 무료이고, 더 꼼꼼한 관리 기능은 정함 플러스로 준비하고 있습니다." };

const FREE = ["사진·질문 진단과 루틴 추천", "제품 939개 비교와 더 싼 대안", "아침·저녁 체크와 피부 기록", "코치의 먼저 연락(로그인한 사용자에게만)", "고민 상담, 쓰는 제품 검사"];
const PLUS = [
  { t: "4주 변화 리포트", d: "첫 사진과 4주 뒤 사진, 줄어든 특징을 한 장으로 정리해 저장하고 공유합니다." },
  { t: "맞춤 코치 알림", d: "알림 시간과 강도를 직접 정하고, 루틴을 여러 개 관리합니다." },
  { t: "스캔 기록 무제한 보관", d: "재스캔 결과를 계속 쌓아 몇 달의 변화를 한눈에 봅니다." },
  { t: "재구매 최저가 알림", d: "다 쓸 때쯤 같은 제품이나 더 싼 대안이 있으면 알려 줍니다." },
];

export default function PlusPage() {
  return (
    <div className="page max-w-[900px] pb-20 pt-10 sm:pt-16">
      <p className="text-[14px] font-bold text-lemon-deep">정함 플러스 · 준비 중</p>
      <h1 className="mt-2 text-[34px] font-extrabold leading-[1.15] tracking-[-0.045em] sm:text-[48px]">
        기본은 계속 무료입니다.
        <br />
        더 챙기고 싶을 때만 플러스입니다.
      </h1>
      <p className="mt-5 max-w-xl text-[16px] leading-7 text-steel">진단, 추천, 비교, 루틴 체크는 앞으로도 무료로 둡니다. 계속 쓰는 사람에게 더 필요한 기능만 유료로 준비하고 있습니다. 구매 링크에 수수료를 붙이지 않는 원칙은 그대로입니다.</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-line p-6">
          <h2 className="text-[20px] font-extrabold tracking-[-0.03em]">무료</h2>
          <p className="mt-1 text-[14px] text-steel">지금 바로 모두 사용할 수 있습니다.</p>
          <ul className="mt-5 space-y-3">
            {FREE.map((f) => (
              <li key={f} className="flex gap-2.5 text-[15.5px] leading-6">
                <span aria-hidden="true" className="mt-0.5 font-extrabold text-lemon-deep">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border-2 border-ink bg-ink p-6 text-white">
          <h2 className="text-[20px] font-extrabold tracking-[-0.03em]">
            플러스 <span className="ml-1 rounded-full bg-lemon px-2.5 py-0.5 align-middle text-[12px] font-bold text-ink">준비 중</span>
          </h2>
          <p className="mt-1 text-[14px] text-white/60">무료 기능에 더해 아래를 준비합니다.</p>
          <ul className="mt-5 space-y-4">
            {PLUS.map((f) => (
              <li key={f.t}>
                <p className="text-[16px] font-bold">{f.t}</p>
                <p className="mt-0.5 text-[14px] leading-6 text-white/65">{f.d}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <PlusInterest features={PLUS.map((f) => f.t)} />

      <p className="mt-10 text-[14px] text-steel">
        브랜드 협업 계획은 <Link href="/partners/" className="font-semibold text-ink underline underline-offset-4">여기</Link>, 추천 기준은 <Link href="/standard/" className="font-semibold text-ink underline underline-offset-4">추천 기준</Link>에 공개해 두었습니다.
      </p>
    </div>
  );
}
