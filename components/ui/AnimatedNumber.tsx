"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

export function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previousValue = useRef(value);

  useLayoutEffect(() => {
    if (!ref.current) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current.textContent = value.toLocaleString("pt-BR");
      previousValue.current = value;
      return;
    }

    const counter = { value: previousValue.current };
    const tween = gsap.to(counter, {
      value,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => {
        if (ref.current) {
          ref.current.textContent = Math.round(counter.value).toLocaleString("pt-BR");
        }
      },
      onComplete: () => {
        previousValue.current = value;
      },
    });

    return () => {
      tween.kill();
    };
  }, [value]);

  return <span ref={ref}>{value.toLocaleString("pt-BR")}</span>;
}
