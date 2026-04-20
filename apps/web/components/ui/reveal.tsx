"use client";

import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from "motion/react";
import { cn } from "@/lib/utils";

const revealVariants = {
  page: {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
  },
  panel: {
    hidden: { opacity: 0, y: 12, scale: 0.98 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
  error: {
    hidden: { opacity: 0, y: -6 },
    visible: { opacity: 1, y: 0 },
  },
  state: {
    hidden: { opacity: 0, scale: 0.98 },
    visible: { opacity: 1, scale: 1 },
  },
} satisfies Record<string, Variants>;

const revealDurations = {
  page: 0.42,
  panel: 0.34,
  error: 0.18,
  state: 0.22,
} as const;

const revealDelays = {
  none: 0,
  sm: 0.08,
  md: 0.14,
} as const;

type RevealProps = HTMLMotionProps<"div"> & {
  variant?: keyof typeof revealVariants;
  delay?: keyof typeof revealDelays;
};

export function Reveal({
  children,
  className,
  delay = "none",
  variant = "panel",
  ...props
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      animate="visible"
      className={cn(className)}
      data-slot="reveal"
      initial={reduceMotion ? false : "hidden"}
      transition={{
        delay: reduceMotion ? 0 : revealDelays[delay],
        duration: reduceMotion ? 0 : revealDurations[variant],
        ease: "easeOut",
      }}
      variants={revealVariants[variant]}
      {...props}
    >
      {children}
    </motion.div>
  );
}
