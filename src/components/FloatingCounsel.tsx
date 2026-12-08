"use client";
// 어디서든 고민 상담으로 갈 수 있는 떠 있는 버튼. 상담·진단·결과·로그인·운영자 화면에서는 숨긴다(선택지를 가리지 않게).
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function FloatingCounsel() {
  const path = usePathname();
  if (["/counsel", "/admin", "/check", "/login", "/result"].some((h) => path?.startsWith(h))) return null;
  return (
    <Link
      href="/counsel/"
      aria-label="내 고민 상담하기"
      className="fixed bottom-20 right-4 z-30 flex items-center gap-2 whitespace-nowrap rounded-full bg-ink px-6 py-4 text-[18px] font-bold text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.55)] transition-transform hover:-translate-y-0.5 lg:bottom-6 lg:right-6"
    >
      <span aria-hidden="true" className="text-[22px]">💬</span> 고민 상담
    </Link>
  );
}
