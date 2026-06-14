import { memo, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "../hooks/useReducedMotion";
import { DURATION, EASE } from "../lib/motion";

type MetricTone = "blue" | "success" | "muted" | "amber" | "danger";

type MetricProps = {
  label: string;
  value: number;
  tone?: MetricTone;
};

const toneColors: Record<MetricTone, string> = {
  blue: "bg-blue",
  success: "bg-green",
  muted: "bg-gray-500",
  amber: "bg-amber",
  danger: "bg-red",
};

const toneGlow: Record<MetricTone, string> = {
  blue: "shadow-[0_0_0_4px_rgba(0,113,227,0.10)]",
  success: "shadow-[0_0_0_4px_rgba(52,199,89,0.10)]",
  muted: "shadow-[0_0_0_4px_rgba(98,106,120,0.10)]",
  amber: "shadow-[0_0_0_4px_rgba(255,149,0,0.10)]",
  danger: "shadow-[0_0_0_4px_rgba(255,59,48,0.10)]",
};

const toneIconClass: Record<MetricTone, string> = {
  blue: "text-blue",
  success: "text-green",
  muted: "text-gray-500",
  amber: "text-amber",
  danger: "text-red",
};

function useCountUp(target: number, durationMs: number, reduce: boolean): number {
  const [value, setValue] = useState(reduce ? target : 0);
  const fromRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduce) {
      setValue(target);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(from + (target - from) * eased);
      setValue(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      fromRef.current = target;
    };
  }, [target, durationMs, reduce]);

  return value;
}

function Metric({ label, value, tone = "blue" }: MetricProps) {
  const colorClass = toneColors[tone];
  const reduce = useReducedMotion();
  const display = useCountUp(value, DURATION.slow * 2, reduce);

  return (
    <article
      className={[
        "metric-card relative overflow-hidden rounded-2xl",
        "bg-panel backdrop-blur-3xl border border-white/60 shadow-sm",
        "p-5 grid gap-3 min-h-[140px]",
        "transition-[transform,box-shadow,border-color] duration-300 ease-apple",
        "hover:-translate-y-1 hover:shadow-md hover:border-white/80",
        toneGlow[tone],
      ].join(" ")}
    >
      <div
        className={[
          "relative z-10 w-8 h-8 rounded-lg flex items-center justify-center",
          "bg-gradient-to-br from-white/40 to-transparent",
          "shadow-inner",
        ].join(" ")}
        aria-hidden="true"
      >
        <span className={`block w-3 h-3 rounded-sm ${colorClass}`} />
      </div>
      <div className="relative z-10">
        <span className="block mb-1 text-xs font-medium text-muted">{label}</span>
        <strong className={["block text-3xl font-bold leading-none text-ink tabular-nums tracking-tight", toneIconClass[tone]].join(" ")}>
          {display.toLocaleString()}
        </strong>
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/80 to-transparent opacity-60"
        aria-hidden="true"
      />
    </article>
  );
}

export default memo(Metric);
