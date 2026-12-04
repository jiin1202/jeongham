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
            <h1 className="text-[60px] font-extrabold leading-[1.08] tracking-[-0.05em] sm:text-[96px]">
              비교는 끝.
              <br />
              루틴은 <span className="text-lemon">정함.</span>
            </h1>
            <p className="mt-6 text-[22px] font-bold tracking-[-0.03em] text-white sm:text-[30px]">
              <span className="text-lemon">정함</span>이 정해주니까, 고민은 끝.
            </p>
            <p className="mt-4 max-w-md text-[16px] leading-7 text-white/70">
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
            { t: "사진 한 장이면, 피부 타입 확인 끝", d: "얼굴만 찍으면 번들거림·붉은기·트러블을 읽고 질문을 미리 채워 줍니다." },
            { t: "비교는 정함이 합니다", d: "제품 939개 전성분을 대신 읽고, 단계마다 딱 하나만 골라 줍니다." },
            { t: "안 까먹게 정함이 챙깁니다", d: "며칠 빠지면 먼저 말을 걸고, 2주 뒤 다시 찍으면 뭐가 달라졌는지 보여 줍니다." },
          ].map((s, i) => (
            <li key={s.t}>
              <span className="text-[44px] font-extrabold leading-none tracking-[-0.05em] text-lemon-deep">{i + 1}</span>
              <h3 className="mt-3 text-[22px] font-extrabold leading-snug tracking-[-0.03em]">{s.t}</h3>
              <p className="mt-2 text-[16px] leading-7 text-steel">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 차별점 */}
      <section className="border-y border-line bg-fog/60">
        <div className="page py-16 sm:py-24">
          <h2 className="max-w-2xl text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[38px]">
            다른 곳은 &lsquo;뭘 살지&rsquo;에서 끝납니다.
            <br />
            정함은 사고 나서도 곁에 있습니다.
          </h2>
          <ul className="mt-10 divide-y divide-line border-y border-line bg-white">
            {[
              { t: "귀찮아서 빠지면, 정함이 먼저 연락합니다", d: "며칠 건너뛰면 가볍게 다시 시작하게 알려 주고, 따가우면 쉬라고 말해 줍니다. 먼저 연락은 로그인한 사용자에게만 갑니다." },
              { t: "광고비로 순위를 바꾸지 않습니다", d: "구매 링크에 수수료를 붙이지 않고, 비슷한데 더 싼 제품이 있으면 같이 보여 줍니다. 추천은 내 피부로만 정합니다." },
              { t: "멀쩡한 건 버리지 않아도 됩니다", d: "지금 쓰는 제품부터 검사해서 바꿀 것만 바꿉니다. 화장대를 새로 채울 필요가 없습니다." },
              { t: "남자 피부, 하루 3분 기준", d: "면도한 날 관리, 최소 단계 루틴. 20대 남자가 실제로 할 수 있는 만큼만 정합니다." },
            ].map((x) => (
              <li key={x.t} className="grid gap-1 px-5 py-5 sm:grid-cols-[340px_1fr] sm:gap-10 sm:px-8">
                <h3 className="text-[20px] font-extrabold leading-snug tracking-[-0.03em]">{x.t}</h3>
                <p className="text-[16px] leading-7 text-steel">{x.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 조사 근거 */}
      <section className="page py-16 sm:py-24">
        <p className="text-[24px] font-extrabold tracking-[-0.03em] sm:text-[32px]">20대 남성에게 물어봤습니다</p>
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
              루틴은 정함이 정하고,
              <br />
              안 까먹게 <span className="text-lemon">정함이 해줍니다</span>
            </h2>
            <p className="mt-4 max-w-md text-[16px] leading-7 text-white/70">면접·발표 같은 날짜만 넣으면 그날에 맞춰 주차별 할 일을 챙겨 드립니다. 트러블 케어는 최소 4주는 써 봐야 알 수 있어서 4주 단위로 짰습니다.</p>
            <Link href="/check" className="btn-primary mt-8 h-14 px-8 text-[16px]">
              내 루틴 정하기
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

      {/* 무료·플러스 */}
      <section className="page py-16 sm:py-20">
        <div className="grid gap-6 rounded-[24px] bg-fog p-7 sm:grid-cols-[1.4fr_1fr] sm:items-center sm:p-10">
          <div>
            <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[34px]">기본은 계속 무료입니다.</h2>
            <p className="mt-3 max-w-lg text-[16px] leading-7 text-steel">진단, 추천, 비교, 루틴 체크는 무료입니다. 4주 변화 리포트처럼 더 꼼꼼히 챙기고 싶을 때만 정함 플러스를 준비하고 있습니다.</p>
          </div>
          <Link href="/plus" className="btn-dark h-14 justify-self-start px-8 text-[16px] sm:justify-self-end">
            정함 플러스 보기
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="page py-16 text-center sm:py-24">
        <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[38px]">비교는 정함이 합니다. 사진 한 장만 찍으면 됩니다.</h2>
        <p className="mt-3 text-[15px] text-steel">추천 기준은 모두 공개합니다. 광고비 받고 순위를 바꾸지 않습니다.</p>
        <Link href="/check?scan=1" className="btn-dark mt-8 h-14 px-9 text-[16px]">
          사진으로 시작
        </Link>
      </section>
    </>
  );
}
