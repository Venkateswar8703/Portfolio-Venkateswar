"use client";

import { useEffect, useRef, useState } from "react";
import { Github, Linkedin, Menu, X } from "lucide-react";
import { PERSONAL_INFO, NAV_LINKS } from "@/data/portfolioData";

const primary = ["#hero", "#about", "#projects", "#experience", "#skills"];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#hero");
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    function scroll() {
      const current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.33).pop();
      const id = current?.id ?? "hero";
      setActive(
        id === "architecture"
          ? "#about"
          : ["education", "achievements"].includes(id)
            ? "#experience"
            : "#" + id,
      );
      setScrolled(window.scrollY > 28);
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    const resize = () => {
      if (innerWidth >= 950) setOpen(false);
      scroll();
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  const links = [{ name: "Home", href: "#hero" }, ...NAV_LINKS];
  return (
    <header className={`topbar ${scrolled ? "stuck" : ""} ${open ? "opened" : ""}`} ref={bar}>
      <div className="shell bar-row">
        <a
          href="#hero"
          className="vr"
          aria-label="Venkateswar Reddy home"
          onClick={() => setOpen(false)}
        >
          <svg viewBox="0 0 60 36" fill="currentColor" aria-hidden="true">
            <path d="M0 3h9l7.6 19.2L26 3h9L20 33h-8zM38 3h9c13 0 14 16 3.8 20l6.4 10h-9.7l-8-14.9h6c5.8 0 6-7.6.2-7.6H34.3z" />
            <path fill="#ff661d" d="M35 15h8l-9 18h-8z" />
          </svg>
        </a>
        <nav className="desktop-nav" aria-label="Main">
          {primary.map((href) => (
            <a key={href} href={href} aria-current={active === href ? "location" : undefined}>
              {links.find((l) => l.href === href)?.name}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a
            className="social github"
            href={PERSONAL_INFO.socials.github}
            aria-label="GitHub profile"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github />
          </a>
          <a
            className="social"
            href={PERSONAL_INFO.socials.linkedin}
            title="LinkedIn"
            aria-label="LinkedIn profile (opens in a new tab)"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin />
          </a>
          <a href="#contact" className="talk" onClick={() => setOpen(false)}>
            Let’s talk
          </a>
          <button
            ref={toggle}
            aria-label="Toggle navigation"
            className="menu-toggle"
            aria-controls="mobile-links"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav aria-label="Mobile" id="mobile-links" hidden={!open} className="mobile-links shell">
        {links.map(({ name, href }) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
        <a href={PERSONAL_INFO.resumePath} download onClick={() => setOpen(false)}>
          Download résumé
        </a>
      </nav>
    </header>
  );
}
