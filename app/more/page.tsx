"use client";
import { useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { LINKS, SUBJECT_COLORS } from "@/lib/brand";
import { dayKey, daysUntil, hm } from "@/lib/utils";
import { toast } from "@/lib/toast";
import Icon from "@/components/Icon";
import InstallButton from "@/components/InstallButton";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card p-5"><h2 className="font-display font-bold text-lg mb-3">{title}</h2>{children}</section>;
}

export default function More() {
  const st = useApp();
  const { days, subjects, exams, bySubject, settings } = st;
  const [subName, setSubName] = useState(""), [subColor, setSubColor] = useState(SUBJECT_COLORS[0]);
  const [exTitle, setExTitle] = useState(""), [exDate, setExDate] = useState(""), [exSub, setExSub] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString("ar-EG", { weekday: "short" }), m: days[dayKey(d)]?.m ?? 0 };
  });
  const max = Math.max(60, ...week.map((w) => w.m));
  const totalMin = Object.values(days).reduce((a, d) => a + d.m, 0), totalSess = Object.values(days).reduce((a, d) => a + d.s, 0);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([st.exportData()], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `shola-backup-${dayKey()}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const importJson = async (f?: File) => {
    if (!f) return;
    if (!confirm("الاستيراد هيستبدل بياناتك الحالية. متأكد؟")) return;
    toast(st.importData(await f.text()) ? "اتستورد النسخة الاحتياطية" : "الملف غير صالح");
    if (file.current) file.current.value = "";
  };
  const num = (k: "work" | "short" | "long" | "goal", label: string, min: number, maxV: number) => (
    <label className="block"><span className="text-sm text-cream/60">{label}</span>
      <input type="number" className="input mt-1" min={min} max={maxV} value={settings[k]} onChange={(e) => { const v = Math.round(Number(e.target.value)); if (v >= min && v <= maxV) st.setSettings({ [k]: v }); }} /></label>
  );
  const toggle = (k: "sound" | "vibrate" | "autoNext", label: string) => (
    <label className="flex items-center justify-between py-2"><span>{label}</span>
      <input type="checkbox" className="w-5 h-5 accent-orange-500" checked={settings[k]} onChange={(e) => st.setSettings({ [k]: e.target.checked })} /></label>
  );

  return (
    <div className="space-y-5">
      <h1 className="font-display font-extrabold text-3xl">المزيد</h1>

      <Card title="إحصائيات آخر 7 أيام">
        <div className="flex items-end gap-2 h-36" dir="ltr">
          {week.map((w, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
              <span className="text-[10px] text-cream/50">{w.m || ""}</span>
              <div className="w-full rounded-t-md bg-ember" style={{ height: `${Math.max(3, (w.m / max) * 100)}%`, opacity: w.m ? 1 : 0.25 }} />
              <span className="text-[10px] text-cream/60">{w.label}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-cream/60 mt-4">إجمالي التركيز: <b className="text-cream">{hm(totalMin)}</b> في <b className="text-cream">{totalSess}</b> جلسة</p>
        {subjects.some((s) => bySubject[s.id]) && (
          <ul className="mt-3 space-y-1.5">{subjects.filter((s) => bySubject[s.id]).sort((a, b) => bySubject[b.id] - bySubject[a.id]).map((s) => (
            <li key={s.id} className="flex items-center gap-2 text-sm"><span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} /><span className="flex-1">{s.name}</span><b>{hm(bySubject[s.id])}</b></li>
          ))}</ul>
        )}
      </Card>

      <Card title="المواد">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (subName.trim()) { st.addSubject(subName.trim(), subColor); setSubName(""); } }}>
          <input className="input" placeholder="اسم المادة" value={subName} onChange={(e) => setSubName(e.target.value)} maxLength={40} aria-label="اسم المادة" />
          <button className="btn btn-ember" aria-label="إضافة مادة"><Icon name="plus" size={18} /></button>
        </form>
        <div className="flex gap-2 mt-3">{SUBJECT_COLORS.map((c) => <button key={c} onClick={() => setSubColor(c)} aria-label={c} className="w-8 h-8 rounded-full border-2" style={{ background: c, borderColor: subColor === c ? "#F6EFE7" : "transparent" }} />)}</div>
        <ul className="mt-3 space-y-2">{subjects.map((s) => (
          <li key={s.id} className="flex items-center gap-3 bg-coal rounded-xl p-3"><span className="w-3 h-3 rounded-full" style={{ background: s.color }} /><span className="flex-1">{s.name}</span>
            <button onClick={() => confirm(`تحذف مادة ${s.name}؟`) && st.removeSubject(s.id)} aria-label="حذف" className="text-cream/40 hover:text-red-400"><Icon name="trash" size={18} /></button></li>
        ))}</ul>
      </Card>

      <Card title="الامتحانات">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (exTitle.trim() && exDate) { st.addExam(exTitle.trim(), exDate, exSub || undefined); setExTitle(""); setExDate(""); } }}>
          <input className="input" placeholder="اسم الامتحان" value={exTitle} onChange={(e) => setExTitle(e.target.value)} maxLength={80} aria-label="اسم الامتحان" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" className="input" value={exDate} onChange={(e) => setExDate(e.target.value)} aria-label="تاريخ الامتحان" />
            <select className="input" value={exSub} onChange={(e) => setExSub(e.target.value)} aria-label="المادة"><option value="">بدون مادة</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </div>
          <button className="btn btn-ember w-full">إضافة امتحان</button>
        </form>
        <ul className="mt-3 space-y-2">{[...exams].sort((a, b) => a.date.localeCompare(b.date)).map((e) => {
          const d = daysUntil(e.date);
          return <li key={e.id} className="flex items-center gap-3 bg-coal rounded-xl p-3"><span className="flex-1">{e.title}</span>
            <b className={d < 0 ? "text-cream/40" : d <= 7 ? "text-gold" : ""}>{d < 0 ? "عدّى" : d === 0 ? "النهارده" : `${d} يوم`}</b>
            <button onClick={() => st.removeExam(e.id)} aria-label="حذف" className="text-cream/40 hover:text-red-400"><Icon name="trash" size={18} /></button></li>;
        })}</ul>
      </Card>

      <Card title="الإعدادات">
        <div className="grid grid-cols-2 gap-3">{num("work", "التركيز (دقيقة)", 1, 120)}{num("short", "راحة قصيرة", 1, 60)}{num("long", "راحة طويلة", 1, 90)}{num("goal", "هدف اليوم (دقيقة)", 10, 720)}</div>
        <div className="mt-3 divide-y divide-line">{toggle("sound", "صوت التنبيه")}{toggle("vibrate", "اهتزاز")}{toggle("autoNext", "ابدأ المرحلة التالية تلقائياً")}</div>
      </Card>

      <Card title="التطبيق والنسخ الاحتياطي">
        <InstallButton />
        <p className="text-sm text-cream/60 mt-4 leading-relaxed">بياناتك محفوظة على جهازك بس. لو غيّرت الجهاز أو مسحت بيانات المتصفح هتضيع، فاعمل نسخة احتياطية من وقت للتاني.</p>
        <div className="flex flex-wrap gap-3 mt-3">
          <button className="btn btn-ghost" onClick={exportJson}>تصدير نسخة احتياطية</button>
          <button className="btn btn-ghost" onClick={() => file.current?.click()}>استيراد نسخة</button>
          <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} />
          <button className="btn btn-ghost text-red-400" onClick={() => confirm("هتمسح كل بياناتك نهائياً. متأكد؟") && st.resetAll()}>مسح كل البيانات</button>
        </div>
      </Card>

      <footer className="text-center text-sm text-cream/50 pb-4">
        <p>تطوير: مسلم إبراهيم</p>
        <p className="flex justify-center gap-4 mt-1">{Object.entries(LINKS).map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer" className="hover:text-ember capitalize">{k}</a>)}</p>
      </footer>
    </div>
  );
}
