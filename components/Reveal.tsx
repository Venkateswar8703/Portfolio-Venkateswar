"use client";

import { useEffect } from "react";

export function Reveal() {
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    // Keep the ambient loops idle while their section is off screen.
    const loops = document.querySelectorAll(".tech-ribbon, .bio, .pipeline, .work, .toolkit, .contact");
    const visibility = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) =>
          target.classList.toggle("idle", !isIntersecting),
        );
      },
      { rootMargin: "80px" },
    );
    loops.forEach((item) => visibility.observe(item));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    const items = document.querySelectorAll("[data-reveal]");
    items.forEach((item) => {
      item.classList.add("waiting");
      observer.observe(item);
    });
    return () => {
      visibility.disconnect();
      loops.forEach((item) => item.classList.remove("idle"));
      observer.disconnect();
      items.forEach((item) => item.classList.remove("waiting", "revealed"));
    };
  }, []);
  return null;
}
