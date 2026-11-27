export const toast = (msg: string) => { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("shola-toast", { detail: msg })); };
