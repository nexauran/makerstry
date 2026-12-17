"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function GlobalMotionSystem() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);

  // 1. Route-change top shimmer bar
  useEffect(() => {
    const startTimer = setTimeout(() => setNavigating(true), 0);
    const endTimer = setTimeout(() => setNavigating(false), 480);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [pathname]);

  // 2. Continuous Scroll Progress Bar
  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateProgress = () => {
      const el = progressRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [pathname]);

  // 3. Multi-variant Scroll Reveals (fade-up, blur-in, zoom-in, slide-left/right)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const selector =
      "main section, main article, main h1, main h2, main .grid > a, main .grid > div, [data-reveal]";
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
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    elements.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportH * 0.94) {
        el.classList.add("ms-revealed");
        return;
      }

      // Assign varied motion presets by element role
      const tag = el.tagName.toLowerCase();
      if (tag === "h1" || tag === "h2") {
        el.dataset.motion = "blur";
      } else if (tag === "article" || el.parentElement?.classList.contains("grid")) {
        el.dataset.motion = idx % 3 === 0 ? "zoom" : idx % 3 === 1 ? "up" : "blur";
      } else {
        el.dataset.motion = idx % 2 === 0 ? "up" : "zoom";
      }

      el.style.setProperty("--ms-delay", `${Math.min((idx % 5) * 55, 220)}ms`);
      el.classList.add("ms-pending");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  // 4. Subtle 3D Pointer Tilt on Cards (desktop fine-pointer devices only)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const cards = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main article, main .grid > a, [data-tilt]"
      )
    );
    if (cards.length === 0) return;

    const cleanups: Array<() => void> = [];

    for (const card of cards) {
      const onMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) return;
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 5).toFixed(2);
        const ry = (x * 5).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      };
      const onLeave = () => {
        card.style.transform = "";
      };
      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseleave", onLeave);
      cleanups.push(() => {
        card.removeEventListener("mousemove", onMove);
        card.removeEventListener("mouseleave", onLeave);
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, [pathname]);

  return (
    <>
      {/* Continuous Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-[105] h-[2.5px] bg-transparent"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#2B7EA8] via-[#8EC5FF] to-[#3B2418] transition-transform duration-75"
        />
      </div>

      {/* Route Transition Shimmer */}
      {navigating && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 right-0 z-[110] h-[3px] overflow-hidden"
        >
          <div className="h-full w-full bg-gradient-to-r from-[#3B2418] via-[#8EC5FF] to-[#3B2418] animate-route-shimmer" />
        </div>
      )}

      {/* Ambient Floating Studio Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 -left-24 w-72 h-72 rounded-full blur-[110px] opacity-25 animate-ambient-float"
          style={{ background: "radial-gradient(circle, #8EC5FF 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-[-8rem] right-[-6rem] w-80 h-80 rounded-full blur-[120px] opacity-20 animate-ambient-float-reverse"
          style={{ background: "radial-gradient(circle, #D8A84A 0%, transparent 70%)" }}
        />
      </div>
    </>
  );
}
