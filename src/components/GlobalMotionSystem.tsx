"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function GlobalMotionSystem() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  // Subtle top shimmer bar on route transitions
  useEffect(() => {
    const startTimer = setTimeout(() => setNavigating(true), 0);
    const endTimer = setTimeout(() => setNavigating(false), 450);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [pathname]);

  // Site-wide scroll reveal for sections & cards below the fold
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const selector = "main section, main article, [data-reveal]";
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (elements.length === 0) return;

    const viewportH = window.innerHeight || 900;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.classList.add("ms-revealed");
            el.classList.remove("ms-pending");
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      // Keep above-the-fold elements immediately visible
      if (rect.top < viewportH * 0.92) {
        el.classList.add("ms-revealed");
        return;
      }
      el.style.setProperty("--ms-delay", `${Math.min((idx % 4) * 55, 165)}ms`);
      el.classList.add("ms-pending");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  if (!navigating) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[110] h-[3px] overflow-hidden"
    >
      <div className="h-full w-full bg-gradient-to-r from-[#3B2418] via-[#8EC5FF] to-[#3B2418] animate-route-shimmer" />
    </div>
  );
}
