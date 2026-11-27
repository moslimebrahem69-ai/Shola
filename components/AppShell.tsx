"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";
import { BRAND } from "@/lib/brand";
import Icon from "./Icon";
import TimerEngine from "./TimerEngine";
import Toaster from "./Toaster";
import MiniTimer from "./MiniTimer";

const NAV = [
  { href: "/", label: "اليوم", icon: "home" }, { href: "/focus", label: "تركيز", icon: "timer" },
  { href: "/tasks", label: "المهام", icon: "check" }, { href: "/notes", label: "ملاحظات", icon: "note" },
  { href: "/more", label: "المزيد", icon: "more" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    useApp.persist.rehydrate();
    setReady(true);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  if (!ready) return <div className="min-h-dvh grid place-items-center text-ember"><Icon name="flame" size={56} /></div>;

  return (
    <div className="min-h-dvh md:flex">
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col gap-2 p-5 border-e border-line sticky top-0 h-dvh">
        <div className="flex items-center gap-2 text-ember mb-6">
          <Icon name="flame" size={30} />
          <span className="font-display font-extrabold text-2xl text-cream">{BRAND.name}</span>
        </div>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors ${active(n.href) ? "bg-ember text-coal" : "hover:bg-panel text-cream/80"}`}>
            <Icon name={n.icon} />{n.label}
          </Link>
        ))}
        <p className="mt-auto text-xs text-cream/50 leading-relaxed">{BRAND.tagline}</p>
      </aside>

      <main className="flex-1 min-w-0 w-full max-w-4xl mx-auto px-4 md:px-8 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-panel/95 backdrop-blur border-t border-line grid grid-cols-5 pb-[env(safe-area-inset-bottom)]" aria-label="التنقل">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold ${active(n.href) ? "text-ember" : "text-cream/60"}`} aria-current={active(n.href) ? "page" : undefined}>
            <Icon name={n.icon} />{n.label}
          </Link>
        ))}
      </nav>

      <MiniTimer />
      <Toaster />
      <TimerEngine />
    </div>
  );
}
