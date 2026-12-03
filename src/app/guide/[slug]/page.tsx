import Link from "next/link";
import GuideCover from "@/components/GuideCover";
import { HUE } from "@/lib/tone";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GUIDE_META, guideBySlug, guides } from "@/data/guides";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = guideBySlug.get(params.slug);
  return g ? { title: `${g.title} | 정함`, description: g.summary } : {};
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = guideBySlug.get(params.slug);
  if (!g) notFound();
  const m = GUIDE_META[g.slug];
  const others = guides.filter((x) => x.slug !== g.slug && (!m || GUIDE_META[x.slug]?.topic === m.topic)).concat(guides.filter((x) => x.slug !== g.slug)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
  return (
    <article className="page max-w-[680px] pb-10 pt-10 sm:pt-14">
      <Link href="/guide/" className="text-[13px] text-steel hover:text-ink">← 가이드 전체</Link>
      {m && <GuideCover slug={g.slug} big className="mt-4 aspect-[16/9] rounded-[22px]" />}
      <div className="mt-6 flex items-center gap-2">
        {m && <span className={`rounded-md px-2 py-0.5 text-[12px] font-bold ${HUE[m.hue].chip}`}>{m.topic}</span>}
        <span className="text-[13px] text-mist">{g.minutes}분 읽기</span>
      </div>
      <h1 className="h1 mt-3">{g.title}</h1>
      <p className="mt-4 text-[17px] leading-8 text-steel">{g.summary}</p>
      <div className="mt-10 space-y-8 text-[16px] leading-8">
        {g.body.map((b, i) => (
          <section key={i}>
            {b.h && (
              <h2 className="mb-2 flex items-center gap-2 text-[20px] font-bold tracking-[-0.02em]">
                {m && <span aria-hidden="true" className={`h-5 w-1.5 rounded-full ${HUE[m.hue].dot}`} />}
                {b.h}
              </h2>
            )}
            {b.p && <p>{b.p}</p>}
            {b.list && (
              <ul className="mt-1 space-y-2">
                {b.list.map((l) => (
                  <li key={l} className="relative pl-5 before:absolute before:left-0 before:top-[0.8em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-ink">{l}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      {g.cta && <Link href={g.cta.href} className="btn-primary mt-12">{g.cta.label}</Link>}
      <section className="mt-12 border-t border-line pt-6">
        <h2 className="text-[14px] font-bold">출처 ({(g.checked ?? "2026-11-17").replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, mo, d) => `${y}년 ${Number(mo)}월 ${Number(d)}일`)} 확인)</h2>
        <ul className="mt-2 space-y-1 text-[13.5px] text-steel">
          {g.sources.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">{s.title}</a></li>
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] text-mist">이 글은 일반적인 정보이고 진료를 대신하지 않습니다.</p>
      </section>
      <section className="mt-12">
        <h2 className="text-[16px] font-bold">다른 가이드</h2>
        <ul className="mt-3 space-y-2 text-[15px]">
          {others.map((o) => <li key={o.slug}><Link href={`/guide/${o.slug}/`} className="hover:underline">{o.title}</Link></li>)}
        </ul>
      </section>
    </article>
  );
}
