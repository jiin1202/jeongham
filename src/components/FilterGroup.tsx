"use client";
import { useState, type ReactNode } from "react";

/** 눌러서 여닫는 필터 묶음. 접혀 있어도 고른 값은 한 줄로 보여 줍니다. */
export default function FilterGroup({ title, summary, count = 0, hint, children }: { title: string; summary?: string; count?: number; hint?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line last:border-b-0">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 py-3.5 text-left">
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-[16.5px] font-bold">
            {title}
            {count > 0 && <span className="rounded-full bg-ink px-1.5 text-[12.5px] font-bold leading-[18px] text-white">{count}</span>}
          </span>
          {!open && summary && <span className="mt-0.5 block truncate text-[14px] text-steel">{summary}</span>}
        </span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={`shrink-0 text-steel transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="pb-4">
          {hint && <p className="mb-2 text-[13.5px] text-mist">{hint}</p>}
          <div className="flex flex-wrap gap-1.5">{children}</div>
        </div>
      )}
    </div>
  );
}
