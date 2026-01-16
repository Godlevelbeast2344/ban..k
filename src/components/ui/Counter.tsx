"use client";

import { useEffect, useRef } from "react";
import { useMotionValue, useSpring, motion, useTransform } from "framer-motion";

export default function Counter({ value, precision = 2 }: { value: number; precision?: number }) {
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 100,
  });

  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  const displayValue = useTransform(springValue, (latest) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(latest);
  });

  return <motion.span>{displayValue}</motion.span>;
}
