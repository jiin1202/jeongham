import AiPhoto from "@/components/AiPhoto";
import { GUIDE_META } from "@/data/guides";
import { HUE } from "@/lib/tone";

/** 가이드 표지: 주제 색 타일 + 이모지. AI 이미지가 있으면 그 위에 사진을 덮습니다. */
export default function GuideCover({ slug, className = "", big = false }: { slug: string; className?: string; big?: boolean }) {
  const m = GUIDE_META[slug];
  if (!m) return null;
  return (
    <div className={`relative overflow-hidden ${HUE[m.hue].chip} ${className}`}>
      <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center ${big ? "text-[72px]" : "text-[44px]"}`}>{m.emoji}</span>
      {m.local ? <AiPhoto name={slug} src={`/guide/${slug}.webp`} alt={m.local} className="absolute inset-0 h-full w-full" /> : m.photo && <AiPhoto name={m.photo} imgClassName="object-[50%_18%]" className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
