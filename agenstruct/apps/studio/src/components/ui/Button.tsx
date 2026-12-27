import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
type ButtonSize = "md" | "lg";
/** Shape is opt-in: the default "pill" preserves the existing
 *  rendering for the nine studio usages of this component. Landing
 *  CTAs use "rect" (deliberate 10px corners, not a capsule) per the
 *  redesign plan — the studios never pass `shape`. */
type ButtonShape = "pill" | "rect";

const variants: Record<ButtonVariant, string> = {
  // Baby Pink CTA — used sparingly, exactly as in the reference:
  // one pink action per primary view.
  primary:
    "bg-pink text-ink hover:bg-[#ff9add]",
  // Aqua outline — the secondary action.
  secondary:
    "border border-aqua/40 bg-aqua/5 text-aqua hover:border-aqua/70 hover:bg-aqua/10",
  ghost:
    "text-mist-dim hover:text-mist hover:bg-white/5 border border-transparent",
  // Tertiary text action — no border, no background; the arrow is
  // part of the children. Underline grows on hover.
  link: "text-aqua-dim underline-offset-4 hover:text-mist hover:underline",
};

const shapes: Record<ButtonShape, string> = {
  pill: "rounded-full",
  rect: "rounded-[10px]",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  CommonProps & { href?: undefined };
type AnchorProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  CommonProps & { href: string };

/** Single button component for every CTA on the site. Rendered as an
 *  anchor when `href` is given, otherwise as a button. */
export function Button(props: ButtonProps | AnchorProps) {
  const {
    variant = "primary",
    size = "md",
    shape = "pill",
    className,
    children,
    ...rest
  } = props;
  const classes = cn(
    "inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    shapes[shape],
    sizes[size],
    className,
  );
  if ("href" in rest && typeof rest.href === "string") {
    const { href, ...anchorRest } = rest as AnchorProps;
    return (
      <a href={href} className={classes} {...anchorRest}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...(rest as ButtonProps)}>
      {children}
    </button>
  );
}
