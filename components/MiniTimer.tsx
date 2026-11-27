"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { fmt } from "@/lib/utils";

export default function MiniTimer() {
  const path = usePathname();
  const t = useApp((s) => s.timer);
  const now = useNow(!!t.endAt);
  if (!t.endAt || path === "/focus") return null;
  return (
    <Link href="/focus" className="fixed z-40 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 start-4 card px-4 py-2 flex items-center gap-2 font-display font-bold border-ember shadow-xl">
      <span className="w-2 h-2 rounded-full bg-ember animate-pulse" />
      {fmt(Math.max(0, Math.ceil((t.endAt - now) / 1000)))}
    </Link>
  );
}
