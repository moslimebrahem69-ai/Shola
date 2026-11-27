import type { Subject } from "@/lib/store";

export default function SubjectChip({ subject }: { subject?: Subject }) {
  if (!subject) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2 py-0.5 rounded-full border border-line">
      <span className="w-2 h-2 rounded-full" style={{ background: subject.color }} />{subject.name}
    </span>
  );
}
