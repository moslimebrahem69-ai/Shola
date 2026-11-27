"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { dayKey, uid } from "./utils";

export type Mode = "work" | "short" | "long";
export type Subject = { id: string; name: string; color: string };
export type Task = { id: string; text: string; done: boolean; subjectId?: string; due?: string; createdAt: number };
export type Note = { id: string; title: string; content: string; subjectId?: string; updatedAt: number };
export type Exam = { id: string; title: string; date: string; subjectId?: string };
export type Settings = { work: number; short: number; long: number; goal: number; sound: boolean; vibrate: boolean; autoNext: boolean };
export type Timer = { mode: Mode; endAt: number | null; left: number; subjectId?: string };
export type Data = {
  subjects: Subject[]; tasks: Task[]; notes: Note[]; exams: Exam[];
  days: Record<string, { m: number; s: number }>; bySubject: Record<string, number>; settings: Settings; timer: Timer;
};

const defaults: Data = {
  subjects: [], tasks: [], notes: [], exams: [], days: {}, bySubject: {},
  settings: { work: 25, short: 5, long: 15, goal: 120, sound: true, vibrate: true, autoNext: false },
  timer: { mode: "work", endAt: null, left: 25 * 60 },
};

type Actions = {
  addSubject: (name: string, color: string) => void; removeSubject: (id: string) => void;
  addTask: (text: string, subjectId?: string, due?: string) => void; toggleTask: (id: string) => void; removeTask: (id: string) => void;
  saveNote: (n: { id?: string; title: string; content: string; subjectId?: string }) => void; removeNote: (id: string) => void;
  addExam: (title: string, date: string, subjectId?: string) => void; removeExam: (id: string) => void;
  setSettings: (p: Partial<Settings>) => void;
  setMode: (m: Mode) => void; setTimerSubject: (id?: string) => void;
  startTimer: () => void; pauseTimer: () => void; resetTimer: () => void; completeTimer: () => Mode;
  exportData: () => string; importData: (raw: string) => boolean; resetAll: () => void;
};

export const useApp = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...defaults,
      addSubject: (name, color) => set((s) => ({ subjects: [...s.subjects, { id: uid(), name, color }] })),
      removeSubject: (id) => set((s) => ({
        subjects: s.subjects.filter((x) => x.id !== id),
        tasks: s.tasks.map((t) => (t.subjectId === id ? { ...t, subjectId: undefined } : t)),
        notes: s.notes.map((n) => (n.subjectId === id ? { ...n, subjectId: undefined } : n)),
        exams: s.exams.map((e) => (e.subjectId === id ? { ...e, subjectId: undefined } : e)),
        timer: s.timer.subjectId === id ? { ...s.timer, subjectId: undefined } : s.timer,
      })),
      addTask: (text, subjectId, due) => set((s) => ({ tasks: [{ id: uid(), text, done: false, subjectId, due: due || undefined, createdAt: Date.now() }, ...s.tasks] })),
      toggleTask: (id) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      saveNote: (n) => set((s) => {
        if (n.id && s.notes.some((x) => x.id === n.id)) return { notes: s.notes.map((x) => (x.id === n.id ? { ...x, ...n, id: x.id, updatedAt: Date.now() } : x)) };
        return { notes: [{ id: uid(), title: n.title, content: n.content, subjectId: n.subjectId, updatedAt: Date.now() }, ...s.notes] };
      }),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      addExam: (title, date, subjectId) => set((s) => ({ exams: [...s.exams, { id: uid(), title, date, subjectId }] })),
      removeExam: (id) => set((s) => ({ exams: s.exams.filter((e) => e.id !== id) })),
      setSettings: (p) => set((s) => {
        const settings = { ...s.settings, ...p };
        return { settings, timer: s.timer.endAt ? s.timer : { ...s.timer, left: settings[s.timer.mode] * 60 } };
      }),
      setMode: (m) => set((s) => ({ timer: { ...s.timer, mode: m, endAt: null, left: s.settings[m] * 60 } })),
      setTimerSubject: (id) => set((s) => ({ timer: { ...s.timer, subjectId: id } })),
      startTimer: () => { const { timer } = get(); if (!timer.endAt) set({ timer: { ...timer, endAt: Date.now() + timer.left * 1000 } }); },
      pauseTimer: () => { const { timer } = get(); if (timer.endAt) set({ timer: { ...timer, left: Math.max(1, Math.ceil((timer.endAt - Date.now()) / 1000)), endAt: null } }); },
      resetTimer: () => set((s) => ({ timer: { ...s.timer, endAt: null, left: s.settings[s.timer.mode] * 60 } })),
      completeTimer: () => {
        const s = get(), fin = s.timer.mode;
        let days = s.days, bySubject = s.bySubject, next: Mode = "work";
        if (fin === "work") {
          const k = dayKey(), cur = days[k] ?? { m: 0, s: 0 };
          days = { ...days, [k]: { m: cur.m + s.settings.work, s: cur.s + 1 } };
          if (s.timer.subjectId) bySubject = { ...bySubject, [s.timer.subjectId]: (bySubject[s.timer.subjectId] ?? 0) + s.settings.work };
          next = days[k].s % 4 === 0 ? "long" : "short";
        }
        const left = s.settings[next] * 60;
        set({ days, bySubject, timer: { ...s.timer, mode: next, left, endAt: s.settings.autoNext ? Date.now() + left * 1000 : null } });
        return fin;
      },
      exportData: () => {
        const { subjects, tasks, notes, exams, days, bySubject, settings } = get();
        return JSON.stringify({ app: "shola", v: 1, exportedAt: Date.now(), data: { subjects, tasks, notes, exams, days, bySubject, settings } });
      },
      importData: (raw) => {
        try {
          const d = JSON.parse(raw);
          if (d?.app !== "shola" || typeof d.data !== "object" || !d.data) return false;
          const x = d.data, arr = (v: unknown) => (Array.isArray(v) ? v : []), obj = (v: unknown) => (v && typeof v === "object" ? (v as any) : {});
          set({ subjects: arr(x.subjects), tasks: arr(x.tasks), notes: arr(x.notes), exams: arr(x.exams), days: obj(x.days), bySubject: obj(x.bySubject),
            settings: { ...defaults.settings, ...obj(x.settings) }, timer: defaults.timer });
          return true;
        } catch { return false; }
      },
      resetAll: () => set({ ...defaults }),
    }),
    { name: "shola-v1", skipHydration: true, version: 1 }
  )
);
