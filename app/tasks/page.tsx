"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { daysUntil } from "@/lib/utils";
import Icon from "@/components/Icon";
import SubjectChip from "@/components/SubjectChip";

type F = "all" | "active" | "done";

function Due({ due, done }: { due?: string; done: boolean }) {
  if (!due) return null;
  const d = daysUntil(due);
  const late = d < 0 && !done;
  const label = d < 0 ? `متأخرة ${-d} يوم` : d === 0 ? "النهارده" : d === 1 ? "بكرة" : `بعد ${d} يوم`;
  return <span className={`text-xs font-bold ${late ? "text-red-400" : d <= 1 && !done ? "text-gold" : "text-cream/50"}`}>{label}</span>;
}

export default function Tasks() {
  const { tasks, subjects, addTask, toggleTask, removeTask } = useApp();
  const [text, setText] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState<F>("all");
  const shown = tasks.filter((t) => (filter === "all" ? true : filter === "done" ? t.done : !t.done));
  const sub = (id?: string) => subjects.find((s) => s.id === id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addTask(text.trim(), subjectId || undefined, due || undefined);
    setText(""); setDue("");
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display font-extrabold text-3xl">المهام</h1>
      <form onSubmit={submit} className="card p-4 space-y-3">
        <input className="input" placeholder="مهمة جديدة... مثال: حل 20 مسألة تفاضل" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} aria-label="نص المهمة" />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} aria-label="المادة">
            <option value="">بدون مادة</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} aria-label="الموعد" />
        </div>
        <button className="btn btn-ember w-full"><Icon name="plus" size={18} />إضافة</button>
      </form>

      <div className="flex gap-2">
        {([["all", "الكل"], ["active", "قيد التنفيذ"], ["done", "مكتملة"]] as [F, string][]).map(([id, l]) => (
          <button key={id} onClick={() => setFilter(id)} className={`px-4 py-1.5 rounded-full text-sm font-bold border ${filter === id ? "bg-cream text-coal border-cream" : "border-line text-cream/70"}`}>{l}</button>
        ))}
      </div>

      {shown.length === 0 ? <p className="text-center text-cream/50 py-10">مفيش مهام هنا.</p> : (
        <ul className="space-y-2">
          {shown.map((t) => (
            <li key={t.id} className="card p-3 flex items-center gap-3">
              <button onClick={() => toggleTask(t.id)} role="checkbox" aria-checked={t.done} aria-label="إنجاز المهمة"
                className={`w-7 h-7 rounded-lg border-2 grid place-items-center shrink-0 ${t.done ? "bg-ember border-ember text-coal" : "border-line"}`}>{t.done && <Icon name="check" size={16} />}</button>
              <div className="flex-1 min-w-0">
                <p className={`break-words ${t.done ? "line-through text-cream/40" : ""}`}>{t.text}</p>
                <div className="flex flex-wrap items-center gap-2 mt-1"><SubjectChip subject={sub(t.subjectId)} /><Due due={t.due} done={t.done} /></div>
              </div>
              <button onClick={() => removeTask(t.id)} aria-label="حذف" className="p-2 text-cream/40 hover:text-red-400"><Icon name="trash" size={18} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
