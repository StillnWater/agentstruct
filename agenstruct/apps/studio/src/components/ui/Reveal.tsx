"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Fade-and-rise reveal on scroll. Respects reduced motion by
 *  rendering children with no animation. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  // min-w-0 stops grid blowout: without it a grid item cannot shrink
  // below its content's min-content width (e.g. a <pre> code block),
  // which caused 26px horizontal overflow on mobile.
  if (reduceMotion) {
    return <div className={className ? `min-w-0 ${className}` : "min-w-0"}>{children}</div>;
  }
  return (
    <motion.div
      className={className ? `min-w-0 ${className}` : "min-w-0"}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
