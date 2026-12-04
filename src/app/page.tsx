import Link from "next/link";
import ProductThumb from "@/components/ProductThumb";
import FitLine from "@/components/FitLine";
import { products } from "@/lib/model";
import { buildRoutine } from "@/lib/engine";
import type { Answers } from "@/lib/quiz";

// 히어로 예시: 실제 엔진이 고른 복합성·트러블 루틴(빌드 시점 계산)
const SAMPLE: Answers = { feel: "tzone", concerns: ["trouble", "oil"], sensitive: "sometimes", shave: "few", current: "few", steps: "min", sunPain: "sticky", budget: 80000 };

export default function Home() {
  const routine = buildRoutine(SAMPLE);
  const picked = routine.picks.map((x) => x.product);

  return (
    <>
      {/* Hero */}
      <section className="bg-ink text-white">
        <div className="page grid grid-cols-[minmax(0,1fr)] gap-12 pb-16 pt-12 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-24">
          <div>
            <p className="text-[14px] font-bold text-lemon">비교는 끝. 루틴은 정함.</p>
            <h1 className="mt-4 text-[42px] font-extrabold leading-[1.1] tracking-[-0.05em] sm:text-[64px]">
              사진 한 장이면
              <br />
              오늘 밤 바를 것까지
              <br />
              <span className="text-lemon">정해집니다.</span>
            </h1>
            <p className="mt-6 max-w-md text-[16px] leading-7 text-white/70">
              보이는 고민은 사진으로, 나머지는 질문 3개로. 올리브영 {products.length}개 제품 중 내 피부와 예산에 맞는 루틴을 하나로 정합니다.
            </p>
            <div className="mt-9 grid gap-3 sm:flex">
              <Link href="/check?scan=1" className="btn-primary h-14 px-8 text-[16px]">
                사진으로 시작
              </Link>
              <Link href="/check" className="btn h-14 border-2 border-white/25 px-7 text-[16px] text-white hover:border-white">
                질문만으로 시작
              </Link>
            </div>
            <p className="mt-4 text-[12.5px] text-white/50">로그인 없이 무료입니다. 사진은 저장하지 않고, AI가 추정하는 참고값입니다.</p>
          </div>

          <div className="rounded-[24px] bg-white p-5 text-ink shadow-[0_24px_64px_-16px_rgba(0,0,0,0.5)] sm:p-6" aria-label="추천 예시">
            <p className="text-[12.5px] font-bold text-steel">예시 · 복합성, 트러블·번들거림, 3단계</p>
            <p className="mt-1 text-[26px] font-extrabold tabular-nums tracking-[-0.03em]">{routine.total.toLocaleString()}원</p>
            <ol className="mt-4 space-y-3">
              {picked.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-bold text-white">{i + 1}</span>
                  <ProductThumb p={p} size={44} priority />
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-bold">
                      {p.brand} {p.name}
                    </span>
                    <FitLine p={p} className="mt-0.5" />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 어떻게 */}
      <section className="page py-16 sm:py-24" aria-labelledby="how-h">
        <h2 id="how-h" className="text-[28px] font-extrabold tracking-[-0.04em] sm:text-[38px]">
          1분이면 정해집니다
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-3">
          {[
            { t: "찍고, 3개만 답합니다", d: "사진은 보이는 고민을 보고, 질문은 피부 느낌·고민·예산만 뭅니다. 더 정확하게 하고 싶으면 마지막에 5개를 더 답합니다." },
            { t: "대신 비교합니다", d: "전성분에서 고민에 맞는 성분과 자극 성분을 찾아 단계마다 하나씩만 고릅니다." },
            { t: "산 뒤 4주를 챙깁니다", d: "매일 체크하면 AI 코치가 먼저 말을 걸고, 2주 뒤 다시 찍으면 뭐가 줄었는지 비교합니다." },
          ].map((s, i) => (
            <li key={s.t}>
              <span className="text-[44px] font-extrabold leading-none tracking-[-0.05em] text-lemon-deep">{i + 1}</span>
              <h3 className="mt-3 text-[19px] font-bold tracking-[-0.02em]">{s.t}</h3>
              <p className="mt-2 text-[15px] leading-7 text-steel">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 차별점 */}
      <section className="border-y border-line bg-fog/60">
        <div className="page py-16 sm:py-24">
          <h2 className="max-w-2xl text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[38px]">
            보통 &lsquo;뭘 살지&rsquo;에서 끝납니다.
            <br />
            정함은 산 뒤 4주까지 합니다.
          </h2>
          <ul className="mt-10 divide-y divide-line border-y border-line bg-white">
            {[
              { t: "어디서 사든 중립", d: "구매 링크에 수수료를 붙이지 않습니다. 비슷한데 더 싼 제품이 있으면 같이 보여줍니다." },
              { t: "지금 쓰는 것부터", d: "쓰는 제품과 순서를 검사해서 바꿀 것만 바꿉니다. 멀쩡한 걸 다 버리라고 하지 않습니다." },
              { t: "20~30대 남자 기준", d: "면도한 날 관리, 최소 단계 루틴, 하루 3분. 화장대를 채우라는 얘기는 안 합니다." },
            ].map((x) => (
              <li key={x.t} className="grid gap-1 px-5 py-5 sm:grid-cols-[220px_1fr] sm:gap-8 sm:px-7">
                <h3 className="text-[17px] font-bold tracking-[-0.02em]">{x.t}</h3>
                <p className="text-[15px] leading-7 text-steel">{x.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 조사 근거 */}
      <section className="page py-16 sm:py-24">
        <p className="text-[14px] font-bold text-steel">20대 남성에게 물어봤습니다</p>
        <div className="mt-6 grid gap-8 sm:grid-cols-3">
          {[
            { v: "48%", d: "제품이 너무 많아 비교가 어렵다" },
            { v: "32%", d: "내 피부 타입을 모르겠다" },
            { v: "32%", d: "귀찮아서 쓰다가 그만뒀다" },
          ].map((x) => (
            <div key={x.d}>
              <p className="text-[56px] font-extrabold leading-none tabular-nums tracking-[-0.05em]">{x.v}</p>
              <p className="mt-3 text-[15px] leading-6 text-steel">{x.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-[12px] leading-5 text-mist">정함 자체 설문, 2026년 11월 16일부터 11월 20일(금)까지, 20대 남성 대상 편의표본, 중간 집계 기준</p>
      </section>

      {/* 4주 플랜 */}
      <section className="bg-ink text-white">
        <div className="page grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[38px]">
              면접까지 4주 남았다면,
              <br />
              지금 시작하면 딱 맞습니다
            </h2>
            <p className="mt-4 max-w-md text-[16px] leading-7 text-white/70">트러블 케어는 최소 4주는 써봐야 알 수 있습니다. 날짜만 넣으면 그날에 맞춰 주차별 할 일을 챙겨드립니다.</p>
            <Link href="/check" className="btn-primary mt-8 h-14 px-8 text-[16px]">
              4주 루틴 정하기
            </Link>
          </div>
          <ol className="grid gap-2">
            {[
              ["1주", "바르는 습관부터", "아침·저녁 체크, 첫 피부 사진"],
              ["2주", "성분에 적응하기", "센 성분은 이틀에 한 번 저녁에만"],
              ["3주", "필요하면 하나 더", "팩이나 패치를 주 1~2회"],
              ["4주", "결과 확인", "첫 주 사진과 비교"],
            ].map(([w, t, d]) => (
              <li key={w} className="flex items-center gap-4 rounded-[14px] bg-white/[0.07] px-5 py-4">
                <span className="w-9 shrink-0 text-[15px] font-extrabold text-lemon">{w}</span>
                <span>
                  <span className="block text-[15.5px] font-bold">{t}</span>
                  <span className="block text-[13.5px] text-white/60">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="page py-16 text-center sm:py-24">
        <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[38px]">비교는 그만하고, 정하십시오.</h2>
        <p className="mt-3 text-[15px] text-steel">추천 기준은 모두 공개합니다. 광고비 받고 순위를 바꾸지 않습니다.</p>
        <Link href="/check?scan=1" className="btn-dark mt-8 h-14 px-9 text-[16px]">
          사진으로 시작
        </Link>
      </section>
    </>
  );
}
