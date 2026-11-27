let ctx: AudioContext | null = null;
export function unlockAudio() {
  try {
    const C = window.AudioContext || (window as any).webkitAudioContext;
    ctx = ctx ?? new C();
    if (ctx.state === "suspended") ctx.resume();
  } catch {}
}
export function beep() {
  if (!ctx) return;
  [880, 1100, 880].forEach((f, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * 0.25;
    o.frequency.value = f; g.gain.value = 0.15;
    o.connect(g); g.connect(ctx!.destination);
    o.start(t); o.stop(t + 0.18);
  });
}
