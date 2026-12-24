"use client";

import { useRef, useEffect } from "react";

// Trail the native pointer only while it's moving. Stop requesting frames
// when the tail catches up, and leave text fields and touch screens alone.
export function Comet() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const hero = document.getElementById("hero")!;
    const fine = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const links = Array.from(el.children) as HTMLElement[];
    const points = links.map(() => ({ x: 0, y: 0 }));
    let x = 0,
      y = 0,
      frame = 0,
      previous = 0;
    function hide() {
      cancelAnimationFrame(frame);
      frame = previous = 0;
      el.hidden = true;
    }
    function update(now: number) {
      const dt = Math.min(45, now - previous || 16);
      previous = now;
      const spring = 1 - Math.exp(-dt * 0.058);
      let a = x,
        b = y;
      for (let i = 0; i < links.length; i++) {
        const p = points[i];
        p.x += (a - p.x) * spring;
        p.y += (b - p.y) * spring;
        const dx = p.x - a,
          dy = p.y - b;
        const length = Math.min(42, Math.hypot(dx, dy));
        links[i].style.transform =
          `translate3d(${a}px,${b}px,0) rotate(${Math.atan2(dy, dx)}rad) scaleX(${length})`;
        a = p.x;
        b = p.y;
      }
      if (Math.hypot(a - x, b - y) < 1) {
        hide();
        return;
      }
      frame = requestAnimationFrame(update);
    }
    function move(e: PointerEvent) {
      if (
        !fine.matches ||
        e.pointerType !== "mouse" ||
        (e.target instanceof Element && e.target.closest("input,textarea,dialog")) ||
        hero.classList.contains("paused")
      ) {
        hide();
        return;
      }
      if (!frame) {
        for (const p of points) {
          p.x = x;
          p.y = y;
        }
        if (!previous && Math.hypot(x - e.clientX, y - e.clientY) > 130) {
          x = e.clientX;
          y = e.clientY;
          return;
        }
        el.hidden = false;
        frame = requestAnimationFrame(update);
      }
      x = e.clientX;
      y = e.clientY;
    }
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    fine.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      fine.removeEventListener("change", hide);
    };
  }, []);
  return (
    <div ref={ref} className="comet" hidden aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <i key={i} style={{ opacity: 0.8 - i * 0.098 }} />
      ))}
    </div>
  );
}
