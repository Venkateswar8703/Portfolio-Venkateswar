"use client";

import { useEffect, useRef } from "react";
import { flightTrack } from "@/lib/flight";

// The scene is layered, so the horizon, orbital instruments, and foreground
// move at different rates without changing the shape of the portrait.
export function OrbitScene({ paused }: { paused: boolean }) {
  const field = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  useEffect(() => {
    const canvas = field.current!;
    const hero = canvas.closest("section")!;
    const disposeFlight = flightTrack(hero, paused);
    if (paused) {
      ["--sky-offset", "--pilot-offset", "--orbit-offset", "--glint"].forEach((prop) =>
        hero.style.removeProperty(prop),
      );
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return disposeFlight;
    let seed = 1093;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const stars = Array.from({ length: 410 }, () => ({
      x: random(),
      y: random() * 0.78,
      r: 0.34 + random() ** 5 * 1.3,
      twinkle: random() * 6.28,
    }));
    const embers = Array.from({ length: 97 }, () => ({
      x: random(),
      y: random(),
      depth: 0.15 + 0.85 * random(),
      phase: random() * 6.28,
    }));
    let w = 0,
      h = 0,
      raf = 0,
      last = 0,
      visible = true;
    let x = 0,
      y = 0,
      goalX = 0,
      goalY = 0;
    function resize() {
      const dpr = Math.min(1.65, window.devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse" || paused) return;
      goalX = e.clientX / w - 0.5;
      goalY = e.clientY / h - 0.5;
    }
    function leave() {
      goalX = goalY = 0;
    }
    function draw(now: number) {
      raf = 0;
      if (
        !visible ||
        document.hidden ||
        (hero.classList.contains("flying") && window.scrollY > h * 0.23 + Math.max(h - innerHeight, 0))
      )
        return;
      const dt = Math.min(0.06, (now - last) * 0.001);
      if (dt < 0.022 && !paused) {
        wake();
        return;
      }
      last = now;
      if (!paused) time.current += dt;
      const t = time.current,
        ease = 1 - Math.exp(-dt * 5);
      x += (goalX - x) * ease;
      y += (goalY - y) * ease;
      const scroll = paused ? 0 : Math.min(window.scrollY, h) * 0.22;
      // Let the parallax settle so a stationary pointer stops invalidating styles.
      if (Math.abs(goalX - x) < 0.0001) x = goalX;
      if (Math.abs(goalY - y) < 0.0001) y = goalY;
      const c = ctx!;
      c.clearRect(0, 0, w, h);
      c.fillStyle = "#ffe3ca";
      for (const star of stars) {
        c.globalAlpha = (0.5 + 0.28 * Math.sin(t * 1.4 + star.twinkle)) * (star.x < 0.48 ? 0.44 : 1);
        const sx = star.x * w - 18 * x * star.r,
          sy = star.y * h - 18 * y * star.r + scroll * 0.3;
        c.fillRect(sx, sy, star.r, star.r);
      }
      // A brief meteor passes high over the horizon every few seconds.
      for (let i = 0; i < 3; i++) {
        const f = (t + 2.9 * i) % 9;
        if (f > 1.35) continue;
        const mx = w * (0.49 + 0.22 * i) - f * 182,
          my = h * (0.14 + 0.085 * i) + f * 84;
        const trail = c.createLinearGradient(mx, my, mx + 112, my - 52);
        trail.addColorStop(0, "#ffdab0");
        trail.addColorStop(0.2, "#ff8a44a8");
        trail.addColorStop(1, "#ff762400");
        c.globalAlpha = 0.8 * Math.sin((f * Math.PI) / 1.35);
        c.strokeStyle = trail;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(mx, my);
        c.lineTo(mx + 112, my - 52);
        c.stroke();
      }
      c.fillStyle = "#ff9046";
      for (const spark of embers) {
        const { depth: z, phase } = spark;
        const life = (spark.y + t * (0.022 + 0.076 * z)) % 1;
        const sx = spark.x * w + Math.sin(phase + t * 0.72) * 16 * z + life * 70 * z + x * z * 65;
        const sy = h * (1 - life * 0.74) + 9 * Math.cos(t + phase) + scroll * 0.13 * z;
        const size = (0.5 + 1.6 * z) * (w < 720 ? 0.68 : 1);
        c.globalAlpha =
          (sx < w * 0.45 ? 0.27 : 1) * Math.sin(Math.PI * life) * (0.6 + 0.35 * Math.sin(t * 3 + phase));
        c.beginPath();
        c.ellipse(sx, sy, size * 0.54, size * 1.25, 0.58, 0, Math.PI * 2);
        c.fill();
        if (z > 0.69) {
          c.globalAlpha *= 0.12;
          c.beginPath();
          c.arc(sx, sy, size * 2.45, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      // Update only these layers. Text and the navigation stay stationary.
      if (!paused) {
        hero.style.setProperty(
          "--sky-offset",
          `translate3d(${-x * 13}px,${scroll * 0.23 - y * 10}px,0)`,
        );
        hero.style.setProperty(
          "--orbit-offset",
          `translate3d(${-x * 34}px,${scroll * 0.14 - y * 28}px,0)`,
        );
        hero.style.setProperty(
          "--pilot-offset",
          `translate3d(${x * 32 + 4 * Math.sin(t * 0.58)}px,${y * 23 + scroll * 0.04 + 7 * Math.sin(t * 0.93)}px,0)`,
        );
        hero.style.setProperty("--glint", String(1 + x * 0.95));
        wake();
      }
    }
    function wake() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      hero.classList.toggle("out-of-view", !visible);
      if (visible) wake();
    });
    const sizeObserver = new ResizeObserver(resize);
    observer.observe(hero);
    sizeObserver.observe(canvas);
    window.addEventListener("scroll", wake, { passive: true });
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", wake);
    resize();
    return () => {
      disposeFlight();
      cancelAnimationFrame(raf);
      sizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", wake);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [paused]);

  return (
    <div className="flight-track" aria-hidden="true">
      <div className="flight-lens">
        <div className="flight-camera">
          <div className="terrain" aria-hidden="true" />
          <div className="orbital-stage" aria-hidden="true">
            <div className="orbit-position">
              <div className="solar-ring" />
              <svg className="astrolabe" viewBox="-330 -330 660 660" fill="none" stroke="currentColor">
                <g className="ring-fast">
                  <circle r="251" strokeWidth="2" strokeDasharray="22 390 112 88 5 5 5 5 5 183" />
                  <circle r="274" opacity=".8" strokeDasharray="1 6" strokeWidth="5" />
                  <circle cy="-251" r="4" fill="#ffd48a" className="satellite" />
                  <circle cx="274" r="4" fill="currentColor" />
                </g>
                <g className="ring-slow">
                  <circle r="297" opacity=".34" strokeWidth=".9" />
                  <circle r="297" strokeWidth="3" strokeDasharray="60 410 18 465 78 200 4 6 4 6 4 610" />
                  <circle r="317" opacity=".62" strokeWidth="9" strokeDasharray="1 48.8" />
                  <circle cx="-297" r="5" stroke="none" fill="currentColor" className="satellite" />
                  <circle cx="-297" r="10" opacity=".65" />
                </g>
              </svg>
            </div>
            <div className="pilot-position">
              <div className="explorer">
                <div className="sun-flare" />
                <div className="visor-reflection" />
              </div>
            </div>
          </div>
        </div>
        <canvas aria-hidden="true" className="starfield" ref={field} />
        <canvas className="flyby" />
        <canvas className="planet" />
      </div>
    </div>
  );
}
