"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

export function ManifestMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups: Array<() => void> = [];
    const context = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      const modeLabel = root.querySelector<HTMLElement>("[data-motion='mode-label']");
      const panel = root.querySelector<HTMLElement>("[data-motion='panel']");
      if (modeLabel) intro.from(modeLabel, { opacity: 0, y: -18, duration: 0.4 });
      if (panel) intro.from(panel, { opacity: 0, x: 22, scale: 0.985, duration: 0.55 }, "-=0.25");

      gsap.utils.toArray<HTMLElement>("[data-motion='field-group']").forEach((element, index) => {
        gsap.from(element, {
          opacity: 0,
          x: index % 2 === 0 ? -14 : 14,
          y: 6,
          duration: 0.4,
          delay: index * 0.06,
          ease: "power2.out",
        });
      });

      root.querySelectorAll<HTMLElement>("[data-motion='hover']").forEach((element) => {
        const lift = gsap.quickTo(element, "y", { duration: 0.2, ease: "power2.out" });
        const scaleX = gsap.quickTo(element, "scaleX", { duration: 0.2, ease: "power2.out" });
        const scaleY = gsap.quickTo(element, "scaleY", { duration: 0.2, ease: "power2.out" });
        const enter = () => { lift(-3); scaleX(1.015); scaleY(1.015); };
        const leave = () => { lift(0); scaleX(1); scaleY(1); };
        element.addEventListener("mouseenter", enter);
        element.addEventListener("mouseleave", leave);
        cleanups.push(() => { element.removeEventListener("mouseenter", enter); element.removeEventListener("mouseleave", leave); });
      });
    }, root);
    return () => { cleanups.forEach((cleanup) => cleanup()); context.revert(); };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
