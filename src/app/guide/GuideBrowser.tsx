"use client";
import { useState } from "react";
import Link from "next/link";
import GuideCover from "@/components/GuideCover";
import { GUIDE_META, TOPICS, guides, type GuideTopic } from "@/data/guides";
import { HUE } from "@/lib/tone";

export default function GuideBrowser() {
  const [topic, setTopic] = useState<GuideTopic | "all">("all");
  const list = guides.filter((g) => topic === "all" || GUIDE_META[g.slug]?.topic === topic);
  const [first, ...rest] = list;
  const chip = (on: boolean) => `shrink-0 rounded-full px-4 py-2 text-[16px] font-semibold transition-colors ${on ? "bg-ink text-white" : "bg-fog text-steel hover:text-ink"}`;
  return (
    <>
      <div className="-mx-5 mt-7 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="주제">
        <div className="flex w-max gap-1.5 sm:w-auto sm:flex-wrap">
          <button type="button" aria-pressed={topic === "all"} onClick={() => setTopic("all")} className={chip(topic === "all")}>전체 {guides.length}</button>
          {TOPICS.map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={chip(topic === t)}>
              {t} {guides.filter((g) => GUIDE_META[g.slug]?.topic === t).length}
            </button>
          ))}
        </div>
      </div>

      {first && (
        <Link href={`/guide/${first.slug}/`} className="group mt-6 grid overflow-hidden rounded-[22px] border border-line bg-white transition-colors hover:border-ink sm:grid-cols-[1.1fr_1fr]">
          <GuideCover slug={first.slug} big className="aspect-[16/10] sm:aspect-auto sm:min-h-[260px]" />
          <span className="flex flex-col justify-center p-6 sm:p-8">
            <Tag slug={first.slug} />
            <span className="mt-3 text-[24px] font-extrabold leading-snug tracking-[-0.035em] group-hover:underline sm:text-[33px]">{first.title}</span>
            <span className="mt-2 text-[17px] leading-7 text-steel">{first.summary}</span>
            <span className="mt-4 text-[15px] text-mist">{first.minutes}분 읽기</span>
          </span>
        </Link>
      )}

      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {rest.map((g) => (
          <li key={g.slug}>
            <Link href={`/guide/${g.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-white transition-colors hover:border-ink">
              <GuideCover slug={g.slug} className="aspect-[16/9]" />
              <span className="flex flex-1 flex-col p-5">
                <Tag slug={g.slug} />
                <span className="mt-2.5 text-[21px] font-bold leading-snug tracking-[-0.025em] group-hover:underline">{g.title}</span>
                <span className="mt-1.5 text-[16px] leading-6 text-steel">{g.summary}</span>
                <span className="mt-auto pt-3 text-[14px] text-mist">{g.minutes}분 읽기</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Tag({ slug }: { slug: string }) {
  const m = GUIDE_META[slug];
  if (!m) return null;
  return <span className={`self-start rounded-md px-2 py-0.5 text-[13.5px] font-bold ${HUE[m.hue].chip}`}>{m.topic}</span>;
}
