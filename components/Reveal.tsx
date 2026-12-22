"use client";

import { useEffect } from "react";

export function Reveal() {
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
      observer.disconnect();
      items.forEach((item) => item.classList.remove("waiting", "revealed"));
    };
  }, []);
  return null;
}
