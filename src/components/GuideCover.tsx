import AiPhoto from "@/components/AiPhoto";
import { GUIDE_META } from "@/data/guides";
import { HUE } from "@/lib/tone";

/** 가이드 표지: 주제 색 타일 + 이모지. AI 이미지가 있으면 그 위에 사진을 덮습니다. */
export default function GuideCover({ slug, className = "", big = false }: { slug: string; className?: string; big?: boolean }) {
  const m = GUIDE_META[slug];
  if (!m) return null;
  return (
    <div className={`relative overflow-hidden ${HUE[m.hue].chip} ${className}`}>
      <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center ${big ? "text-[88px]" : "text-[56px]"}`}>{m.emoji}</span>
      <span aria-hidden="true" className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/40" />
      <span aria-hidden="true" className="absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-white/30" />
      {m.local ? <AiPhoto name={slug} src={`/guide/${slug}.webp`} alt={m.local} className="absolute inset-0 h-full w-full" /> : m.photo && <AiPhoto name={m.photo} imgClassName="object-[50%_18%]" className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
