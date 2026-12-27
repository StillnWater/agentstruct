import { cn } from "@/lib/utils";

type BadgeTone = "aqua" | "aqua-dim" | "pink" | "neutral";

const tones: Record<BadgeTone, string> = {
  aqua: "border-aqua/30 bg-aqua/10 text-aqua",
  "aqua-dim": "border-aqua/20 bg-aqua/[0.06] text-aqua-dim",
  pink: "border-pink/30 bg-pink/10 text-pink",
  neutral: "border-white/15 bg-white/5 text-mist-dim",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
