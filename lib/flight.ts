import { planetRenderer } from "./planet";

function smooth(from: number, to: number, value: number) {
  const p = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return p * p * (3 - 2 * p);
}

// Keep normal document scrolling. Only the camera is sticky, so anchors,
// keyboard navigation and the rest of the page follow the native scroll.
export function flightTrack(hero: HTMLElement, paused: boolean) {
  const camera = hero.querySelector<HTMLElement>(".flight-camera")!;
  const shell = hero.querySelector<HTMLElement>(".intro-shell")!;
  const lens = hero.querySelector<HTMLElement>(".flight-lens")!;
  const stage = hero.querySelector<HTMLElement>(".orbital-stage")!;
  const stars = hero.querySelector<HTMLCanvasElement>(".starfield")!;
  const sky = hero.querySelector<HTMLCanvasElement>(".flyby")!;
  const globe = hero.querySelector<HTMLCanvasElement>(".planet")!;
  const ctx = sky.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 540px)");
  let planet: ReturnType<typeof planetRenderer>;
  let nativeDensity = 1,
    slow = false,
    scrollAt = 0,
    checked = false,
    w = 0,
    h = 0,
    focusX = 0,
    focusY = 0,
    raf = 0,
    last = 0,
    elapsed = 0;
  let inView = false,
    enabled = false;
  let seed = 991;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tunnel = Array.from({ length: 1050 }, () => {
    const a = 2 * Math.PI * random(),
      r = 0.06 + random() * 0.88;
    return { x: r * Math.cos(a), y: r * Math.sin(a), z: random(), hue: random(), size: random() ** 3 };
  });

  function resize() {
    enabled = !!ctx && motion.matches && !paused;
    hero.classList.toggle("flying", enabled);
    lens.style.height = shell.offsetHeight + "px";
    camera.style.transform = "none";
    camera.style.opacity = "1";
    lens.classList.remove("accelerating");
    stars.style.opacity = "1";
    shell.style.removeProperty("--depart");
    shell.style.removeProperty("--controls");
    shell.classList.remove("departed");
    const bounds = camera.getBoundingClientRect(),
      helmet = stage.getBoundingClientRect();
    w = lens.clientWidth;
    h = lens.clientHeight;
    lens.style.top = Math.min(0, window.innerHeight - h) + "px";
    focusX = ((helmet.left - bounds.left + helmet.width * 0.305) * w) / bounds.width;
    focusY = ((helmet.top - bounds.top + helmet.height * 0.226) * h) / bounds.height;
    camera.style.transformOrigin = focusX + "px " + focusY + "px";
    const resolution = Math.min(devicePixelRatio, 1.5, 1520 / w, 1060 / h);
    if (enabled && w && h) {
      sky.width = Math.round(w * resolution);
      sky.height = Math.round(h * resolution);
      nativeDensity = Math.min(resolution, 1160 / w, 860 / h);
      globe.width = Math.round(w * nativeDensity);
      globe.height = Math.round(h * nativeDensity);
      ctx!.setTransform(resolution, 0, 0, resolution, 0, 0);
    }
    wake();
  }

  function preparePlanet() {
    if (checked || !enabled || !inView || document.hidden) return;
    planet = planetRenderer(globe);
    checked = true;
  }
  function draw(now: number) {
    raf = 0;
    window.clearTimeout(idle);
    if (!enabled || !inView || !w || !h || document.hidden) return;
    // On a short display, first let the visitor reach the last control.
    const viewport = Math.min(h, window.innerHeight);
    const distance = Math.max(0, window.scrollY - (h - viewport));
    const t = Math.min(1.55, distance / viewport);
    const approach = smooth(0.018, 0.53, t);
    const jump = smooth(0.23, 0.53, t);
    const arrival = smooth(0.47, 0.92, t);
    const warp = smooth(0.2, 0.49, t) * (1 - smooth(0.5, 0.78, t));
    const x = focusX + (w * 0.5 - focusX) * approach,
      y = focusY + (h * 0.434 - focusY) * approach;
    camera.style.transform = `translate3d(${x - focusX}px,${y - focusY}px,0) scale(${1 + 2.7 * approach ** 2})`;
    camera.style.opacity = String(1 - smooth(0.335, 0.54, t));
    stars.style.opacity = String(1 - smooth(0.085, 0.23, t));
    lens.classList.toggle("accelerating", t > 0.17);
    shell.style.setProperty(
      "--depart",
      String(w <= 720 ? smooth(0.04, 0.285, t) : smooth(0.055, 0.345, t)),
    );
    shell.style.setProperty("--distance", Math.min(h * 0.45, distance) + "px");
    shell.style.setProperty("--controls", String(1 - smooth(0.08, 0.29, t)));
    shell.classList.toggle("departed", t >= (w <= 720 ? 0.285 : 0.345));
    sky.style.opacity = String(smooth(0.115, 0.39, t));
    globe.style.opacity = String(smooth(0.205, 0.435, t));
    if (t < 0.115) return;
    // Depth determines apparent speed. Project both ends of each exposure
    // at different camera distances, then shorten it again on arrival.
    // Ease the load during a fast pass on devices that are missing frames.
    // Restore full resolution as soon as the scroll gesture settles.
    if (last && now - last > 54 && now - last < 850 && now - scrollAt < 60) slow = true;
    const dt = Math.min(0.08, (now - last) * 0.001);
    last = now;
    elapsed += dt;
    const c = ctx!;
    c.clearRect(0, 0, w, h);
    const frame = Math.max(w, h);
    const aperture = frame * (0.066 + 0.83 * jump);
    c.save();
    if (jump < 1) {
      c.beginPath();
      c.arc(x, y, aperture, 0, Math.PI * 2);
      c.clip();
    }
    const travel = (approach * 0.31 + arrival * 0.28 + elapsed * 0.012 + t * 0.21) % 1;
    const length = warp * (w < 720 ? 0.125 : 0.19);
    const count = w < 720 ? 590 : tunnel.length;
    for (let i = 0; i < count; i++) {
      const star = tunnel[i];
      const z = (star.z - travel + 3) % 1;
      const scale = (0.038 + 0.52 * jump) * frame;
      const speed = scale / (z + 0.09);
      const sx = x + star.x * speed,
        sy = y + star.y * speed;
      if (sx < -w * 0.55 || sx > w * 1.55 || sy < -h * 0.55 || sy > h * 1.55) continue;
      const brightness = (1 - z * z) * (0.34 + 0.66 * star.size);
      c.globalAlpha = brightness * (0.78 + 0.22 * Math.sin(elapsed * 2 + star.x * 45));
      const color = star.hue > 0.73 ? "#ff7626" : star.hue > 0.4 ? "#ffd9aa" : "#fff9f2";
      if (warp > 0.03) {
        const tail = scale / (z + 0.09 + length);
        c.strokeStyle = color;
        c.lineWidth = 0.38 + star.size * (1.8 - z);
        c.beginPath();
        c.moveTo(x + star.x * tail, y + star.y * tail);
        c.lineTo(sx, sy);
        c.stroke();
      } else {
        const width = 0.55 + star.size * 1.85;
        c.fillStyle = color;
        c.fillRect(sx, sy, width, width);
      }
    }
    c.restore();

    if (t > 0.205) {
      preparePlanet();
      const radius = h * (0.041 + 0.094 * jump) + Math.max(w * 0.8, h * 0.7) * arrival;
      const top =
        y - h * 0.039 - h * 0.135 * jump + h * 0.145 * arrival + Math.max(0, t - 0.8) * h * 0.67;
      const angle =
        -0.85 + 0.92 * jump + (w < 720 ? 0.04 : 0.18) * arrival + 0.04 * Math.sin(elapsed * 0.64);
      if (planet) {
        const density = slow && now - scrollAt < 160 ? nativeDensity * 0.54 : nativeDensity;
        if (globe.width !== Math.round(w * density)) {
          globe.width = Math.round(w * density);
          globe.height = Math.round(h * density);
        }
        planet.draw(x, top + radius, radius, angle, 0.21 * t + elapsed * 0.009);
      } else {
        // Non-WebGL compositing path for power-saving and older devices.
        c.save();
        c.globalAlpha = smooth(0.205, 0.435, t);
        c.beginPath();
        c.arc(x, top + radius, radius, 0, Math.PI * 2);
        c.shadowBlur = 35;
        c.shadowColor = "#fa4813";
        const shade = c.createRadialGradient(x, top + radius, 0, x, top + radius, radius);
        shade.addColorStop(0, "#050507");
        shade.addColorStop(0.83, "#100908");
        shade.addColorStop(0.98, "#58220a");
        shade.addColorStop(1, "#ff8c3f");
        c.fillStyle = shade;
        c.fill();
        c.strokeStyle = "#ffce90";
        c.lineWidth = 2;
        c.stroke();
        const lx = x + radius * Math.sin(angle),
          ly = top + radius * (1 - Math.cos(angle));
        const glow = c.createRadialGradient(lx, ly, 0, lx, ly, 110);
        glow.addColorStop(0, "#fffcd8");
        glow.addColorStop(0.12, "#ff9a2a");
        glow.addColorStop(1, "#ff460000");
        c.fillStyle = glow;
        c.fillRect(lx - 110, ly - 110, 220, 220);
        c.restore();
      }
    }
    if (t < 1.48) idle = window.setTimeout(wake, 42);
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  // Render on scroll at display speed, but cap the stationary sky at 24fps.
  let idle = 0;
  function scroll() {
    scrollAt = performance.now();
    window.clearTimeout(idle);
    wake();
  }
  const box = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) wake();
  });
  box.observe(shell);
  visibility.observe(lens);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", wake);
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", resize);
  resize();
  // Compile after the opening animation, outside the critical scroll path.
  const warmup = window.setTimeout(preparePlanet, 1900);
  return () => {
    window.clearTimeout(warmup);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", wake);
    document.removeEventListener("visibilitychange", wake);
    motion.removeEventListener("change", resize);
    box.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(raf);
    window.clearTimeout(idle);
    planet?.dispose();
  };
}
