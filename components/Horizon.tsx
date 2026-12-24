"use client";
import { useEffect, useRef } from "react";
import { planetRenderer } from "@/lib/planet";

export function Horizon() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const section = canvas.closest("section")!;
    const hero = document.querySelector("#hero")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      active = false,
      time = 0,
      last = 0,
      timer = 0,
      checked = false;
    let surface: ReturnType<typeof planetRenderer>;
    function render(now: number) {
      frame = 0;
      window.clearTimeout(timer);
      if (!active || document.hidden) return;
      if (!checked) {
        surface = planetRenderer(canvas);
        checked = true;
        if (!surface) canvas.parentElement?.classList.add("sky-fallback");
      }
      if (!surface) return;
      const { width: w, height: h, top } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      const resolution = Math.min(1.45, devicePixelRatio, 1440 / w);
      const width = Math.round(w * resolution),
        height = Math.round(h * resolution);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const still = hero.classList.contains("paused") || reduced.matches;
      if (!still) time += Math.min(0.1, (now - last) / 1000);
      last = now;
      const position = still ? 1 : Math.min(1, Math.max(0, (innerHeight - top) / h));
      const radius = Math.max(520, w * 1.08);
      const angle = 0.14 - 0.19 * position + Math.sin(time * 0.43) * 0.042;
      surface.draw(
        w * (w <= 720 ? 0.46 : 0.29),
        radius + h * (0.88 - 0.31 * position),
        radius,
        angle,
        0.18 + position * 0.15 + time * 0.013,
      );
      if (!still) timer = window.setTimeout(wake, 60);
    }
    function wake() {
      if (!frame && active) frame = requestAnimationFrame(render);
    }
    const visible = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        wake();
      },
      { rootMargin: "70px" },
    );
    visible.observe(canvas);
    const resize = new ResizeObserver(wake);
    resize.observe(section);
    const observePause = new MutationObserver(wake);
    observePause.observe(hero, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    reduced.addEventListener("change", wake);
    return () => {
      visible.disconnect();
      resize.disconnect();
      observePause.disconnect();
      reduced.removeEventListener("change", wake);
      window.removeEventListener("scroll", wake);
      document.removeEventListener("visibilitychange", wake);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      surface?.dispose();
    };
  }, []);
  return (
    <div aria-hidden="true" className="homecoming">
      <div className="night-sky" />
      <i />
      <i />
      <i />
      <canvas ref={ref} />
    </div>
  );
}
