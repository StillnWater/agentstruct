import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  id,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
  id?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" ? "mx-auto text-center" : "text-left",
      )}
    >
      <p
        id={id}
        className="font-mono text-[11px] font-semibold tracking-[0.22em] text-aqua-dim uppercase"
      >
        {eyebrow}
      </p>
      <h2 className="mt-4 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-mist sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 text-base leading-relaxed text-mist-dim sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
