import type { Mode, Settings } from "./store";
import { beep } from "./sound";
import { toast } from "./toast";

export function notifyDone(fin: Mode, s: Settings) {
  const msg = fin === "work" ? "خلّصت جلسة التركيز! خد استراحة." : "الراحة خلصت، يلا نرجع للتركيز.";
  toast(msg);
  if (s.sound) beep();
  if (s.vibrate && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate([300, 150, 300]);
  try {
    if ("Notification" in window && Notification.permission === "granted") new Notification("شعلة", { body: msg, icon: "/icons/icon-192.png" });
  } catch {}
}
