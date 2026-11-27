"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { toast } from "@/lib/toast";
import Icon from "@/components/Icon";
import SubjectChip from "@/components/SubjectChip";

export default function Notes() {
  const { notes, subjects, saveNote, removeNote } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [q, setQ] = useState("");
  const sub = (id?: string) => subjects.find((s) => s.id === id);
  const list = notes.filter((n) => !q || (n.title + n.content).toLowerCase().includes(q.toLowerCase()));

  const open = (id: string) => {
    const n = notes.find((x) => x.id === id);
    setEditing(id); setTitle(n?.title ?? ""); setContent(n?.content ?? ""); setSubjectId(n?.subjectId ?? "");
  };
  const fresh = () => { setEditing("new"); setTitle(""); setContent(""); setSubjectId(""); };
  const close = () => setEditing(null);
  const save = () => {
    if (!content.trim()) return toast("اكتب محتوى الملاحظة الأول");
    saveNote({ id: editing && editing !== "new" ? editing : undefined, title: title.trim() || "ملاحظة بدون عنوان", content: content.trim(), subjectId: subjectId || undefined });
    toast("اتحفظت الملاحظة");
    close();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-3xl">ملاحظات</h1>
        <button className="btn btn-ember" onClick={fresh}><Icon name="plus" size={18} />جديدة</button>
      </div>
      <div className="md:grid md:grid-cols-[1fr_1.2fr] md:gap-5">
        <section className={editing !== null ? "hidden md:block" : ""}>
          <input className="input mb-3" placeholder="ابحث في الملاحظات..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
          {list.length === 0 ? <p className="text-center text-cream/50 py-10">{notes.length ? "مفيش نتائج." : "لسه معندكش ملاحظات."}</p> : (
            <ul className="space-y-2">
              {list.map((n) => (
                <li key={n.id}>
                  <button onClick={() => open(n.id)} className={`card w-full text-start p-4 ${editing === n.id ? "border-ember" : ""}`}>
                    <p className="font-bold truncate">{n.title}</p>
                    <p className="text-sm text-cream/60 line-clamp-2 mt-1 break-words">{n.content}</p>
                    <div className="flex items-center gap-2 mt-2"><SubjectChip subject={sub(n.subjectId)} /><span className="text-xs text-cream/40">{new Date(n.updatedAt).toLocaleDateString("ar-EG")}</span></div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={editing === null ? "hidden md:block" : ""}>
          {editing === null ? <div className="card p-8 text-center text-cream/50 hidden md:block">اختار ملاحظة أو ابدأ واحدة جديدة.</div> : (
            <div className="card p-4 space-y-3">
              <button className="md:hidden flex items-center gap-1 text-sm text-cream/60 font-bold" onClick={close}><Icon name="back" size={16} />رجوع</button>
              <input className="input font-bold" placeholder="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} aria-label="العنوان" />
              <select className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} aria-label="المادة">
                <option value="">بدون مادة</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <textarea className="input min-h-[40vh] leading-loose" placeholder="اكتب هنا..." value={content} onChange={(e) => setContent(e.target.value)} aria-label="المحتوى" />
              <div className="flex gap-3">
                <button className="btn btn-ember flex-1" onClick={save}>حفظ</button>
                {editing !== "new" && <button className="btn btn-ghost" onClick={() => { if (confirm("تحذف الملاحظة دي؟")) { removeNote(editing); close(); } }} aria-label="حذف"><Icon name="trash" size={18} /></button>}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
