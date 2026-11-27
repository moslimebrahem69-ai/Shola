"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { QUOTES } from "@/lib/brand";
import { calcStreak, dayKey, daysUntil, hm } from "@/lib/utils";
import Icon from "@/components/Icon";
import SubjectChip from "@/components/SubjectChip";

export default function Today() {
  const { days, tasks, exams, subjects, settings } = useApp();
  const today = days[dayKey()] ?? { m: 0, s: 0 };
  const pct = Math.min(100, Math.round((today.m / settings.goal) * 100));
  const streak = calcStreak(days);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "صباح الهمة" : hour < 18 ? "مساء الإنجاز" : "مذاكرة ليلية موفقة";
  const quote = QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length];
  const open = tasks.filter((t) => !t.done).sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999")).slice(0, 4);
  const exam = exams.filter((e) => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];
  const sub = (id?: string) => subjects.find((s) => s.id === id);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display font-extrabold text-3xl">{greet}</h1>
        <p className="text-cream/60 mt-1">{quote}</p>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <p className="text-sm text-cream/60 flex items-center gap-1.5"><span className="text-ember"><Icon name="flame" size={18} /></span>سلسلة الأيام</p>
          <p className="font-display font-extrabold text-4xl mt-1">{streak}<span className="text-base font-bold text-cream/60 ms-1">يوم</span></p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-cream/60">جلسات النهارده</p>
          <p className="font-display font-extrabold text-4xl mt-1">{today.s}</p>
        </div>
      </section>

      <section className="card p-5">
        <div className="flex justify-between items-end">
          <div><p className="text-sm text-cream/60">هدف التركيز اليومي</p><p className="font-display font-bold text-xl mt-1">{hm(today.m)} <span className="text-cream/50 text-base">من {hm(settings.goal)}</span></p></div>
          <span className="font-display font-extrabold text-2xl text-ember">{pct}%</span>
        </div>
        <div className="h-3 rounded-full bg-coal mt-3 overflow-hidden"><div className="h-full bg-ember rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
        <Link href="/focus" className="btn btn-ember w-full mt-4">ابدأ جلسة تركيز</Link>
      </section>

      {exam && (
        <section className="card p-5 flex items-center justify-between gap-3">
          <div><p className="text-sm text-cream/60">أقرب امتحان</p><p className="font-bold text-lg mt-0.5">{exam.title}</p><SubjectChip subject={sub(exam.subjectId)} /></div>
          <div className="text-center"><p className="font-display font-extrabold text-4xl text-gold">{daysUntil(exam.date)}</p><p className="text-xs text-cream/60">{daysUntil(exam.date) === 0 ? "النهارده" : "يوم متبقي"}</p></div>
        </section>
      )}

      <section className="card p-5">
        <div className="flex justify-between items-center mb-3"><h2 className="font-display font-bold text-lg">أقرب المهام</h2><Link href="/tasks" className="text-sm text-ember font-bold">كل المهام</Link></div>
        {open.length === 0 ? <p className="text-cream/50 py-3">مفيش مهام مفتوحة. أضف أول مهمة من تبويب المهام.</p> : (
          <ul className="space-y-2">{open.map((t) => (
            <li key={t.id} className="flex items-center gap-3 bg-coal rounded-xl p-3"><span className="w-2 h-2 rounded-full bg-ember shrink-0" /><span className="flex-1 truncate">{t.text}</span><SubjectChip subject={sub(t.subjectId)} /></li>
          ))}</ul>
        )}
      </section>
    </div>
  );
}
