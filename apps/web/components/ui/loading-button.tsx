"use client";

import { LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";

import { Button } from "@/components/ui/button";

type LoadingButtonProps = React.ComponentProps<typeof Button> & {
  loading?: boolean;
};

function LoadingButton({
  children,
  disabled,
  loading = false,
  ...props
}: LoadingButtonProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Button aria-busy={loading} disabled={disabled || loading} {...props}>
      <AnimatePresence initial={false}>
        {loading ? (
          <motion.span
            animate={{ opacity: 1, width: 16, x: 0 }}
            className="inline-flex overflow-hidden"
            exit={{ opacity: 0, width: 0, x: reduceMotion ? 0 : -4 }}
            initial={{ opacity: 0, width: 0, x: reduceMotion ? 0 : -4 }}
            transition={{
              duration: reduceMotion ? 0 : 0.12,
              ease: "easeOut",
            }}
          >
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          </motion.span>
        ) : null}
      </AnimatePresence>
      <span>{children}</span>
    </Button>
  );
}

export { LoadingButton };
