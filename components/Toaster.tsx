"use client";
import { useEffect, useState } from "react";

export default function Toaster() {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  useEffect(() => {
    const h = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems((p) => [...p, { id, msg: String((e as CustomEvent).detail) }]);
      setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 3500);
    };
    window.addEventListener("shola-toast", h);
    return () => window.removeEventListener("shola-toast", h);
  }, []);
  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-0 z-[60] flex flex-col items-center gap-2 pointer-events-none px-4" role="status" aria-live="polite">
      {items.map((t) => <div key={t.id} className="pop card px-4 py-3 font-bold shadow-xl border-ember">{t.msg}</div>)}
    </div>
  );
}
