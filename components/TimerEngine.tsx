"use client";
import { useEffect } from "react";
import { useApp } from "@/lib/store";
import { notifyDone } from "@/lib/notify";
import { fmt } from "@/lib/utils";

export default function TimerEngine() {
  useEffect(() => {
    const tick = () => {
      const { timer, completeTimer, settings } = useApp.getState();
      if (timer.endAt && Date.now() >= timer.endAt) notifyDone(completeTimer(), settings);
      const t = useApp.getState().timer;
      document.title = t.endAt ? `${fmt(Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000)))} — شعلة` : "شعلة | نظام المذاكرة";
    };
    tick();
    const id = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, []);
  return null;
}
