"use client";
import { useEffect } from "react";
import { useApp, type Mode } from "@/lib/store";
import { useNow } from "@/lib/useNow";
import { unlockAudio } from "@/lib/sound";
import { dayKey, fmt } from "@/lib/utils";

const MODES: { id: Mode; label: string; color: string }[] = [
  { id: "work", label: "تركيز", color: "#FF6A1A" }, { id: "short", label: "راحة قصيرة", color: "#5FD3A5" }, { id: "long", label: "راحة طويلة", color: "#8B7CFF" },
];

export default function Focus() {
  const { timer, settings, subjects, days, startTimer, pauseTimer, resetTimer, setMode, setTimerSubject } = useApp();
  const running = !!timer.endAt;
  const now = useNow(running);
  const total = settings[timer.mode] * 60;
  const rem = running ? Math.max(0, Math.ceil((timer.endAt! - now) / 1000)) : timer.left;
  const color = MODES.find((m) => m.id === timer.mode)!.color;
  const R = 118, C = 2 * Math.PI * R;
  const today = days[dayKey()] ?? { m: 0, s: 0 };

  useEffect(() => {
    if (!running) return;
    let lock: any;
    const req = () => (navigator as any).wakeLock?.request("screen").then((l: any) => (lock = l)).catch(() => {});
    req();
    const vis = () => { if (document.visibilityState === "visible") req(); };
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); lock?.release?.(); };
  }, [running]);

  const start = () => {
    unlockAudio();
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    startTimer();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="card p-1 grid grid-cols-3 w-full max-w-md" role="tablist">
        {MODES.map((m) => (
          <button key={m.id} role="tab" aria-selected={timer.mode === m.id} disabled={running} onClick={() => setMode(m.id)}
            className={`py-2.5 rounded-2xl font-bold text-sm transition-colors ${timer.mode === m.id ? "text-coal" : "text-cream/60"}`} style={timer.mode === m.id ? { background: m.color } : undefined}>
            {m.label}<span className="block text-[11px] opacity-70">{settings[m.id]} د</span>
          </button>
        ))}
      </div>

      <div className="relative w-[min(78vw,320px)] aspect-square">
        <svg viewBox="0 0 260 260" className="w-full h-full -rotate-90" aria-hidden>
          <circle cx="130" cy="130" r={R} fill="none" stroke="#332C27" strokeWidth="14" />
          <circle cx="130" cy="130" r={R} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (rem / total)} style={{ transition: "stroke-dashoffset .3s linear" }} />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display font-extrabold text-6xl tabular-nums" dir="ltr" aria-live="off">{fmt(rem)}</p>
            <p className="font-bold mt-1" style={{ color }}>{timer.mode === "work" ? "وقت التركيز" : "وقت الراحة"}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        {running ? <button className="btn btn-ghost px-8 text-lg" onClick={pauseTimer}>إيقاف مؤقت</button> : <button className="btn btn-ember px-10 text-lg" onClick={start}>{rem < total ? "استكمال" : "ابدأ"}</button>}
        <button className="btn btn-ghost" onClick={resetTimer}>إعادة</button>
      </div>

      {timer.mode === "work" && (
        <div className="w-full max-w-md">
          <p className="text-sm text-cream/60 mb-2">بتذاكر إيه؟</p>
          <div className="scroll-x flex gap-2 pb-1">
            <button onClick={() => setTimerSubject(undefined)} className={`shrink-0 px-3 py-1.5 rounded-full border text-sm font-bold ${!timer.subjectId ? "bg-cream text-coal border-cream" : "border-line text-cream/70"}`}>بدون مادة</button>
            {subjects.map((s) => (
              <button key={s.id} onClick={() => setTimerSubject(s.id)} className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-bold ${timer.subjectId === s.id ? "bg-cream text-coal border-cream" : "border-line text-cream/70"}`}>
                <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />{s.name}
              </button>
            ))}
          </div>
          {subjects.length === 0 && <p className="text-xs text-cream/40 mt-2">أضف موادك من تبويب المزيد علشان تتابع وقت كل مادة.</p>}
        </div>
      )}

      <p className="text-cream/60 text-sm">النهارده: {today.s} جلسة · {today.m} دقيقة تركيز</p>
    </div>
  );
}
