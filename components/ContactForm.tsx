"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { Check, Copy, Send } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolioData";

const fields = ["name", "email", "subject", "message"] as const;

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string; href?: string }>();
  const [copy, setCopy] = useState("Copy email");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopy("Copied");
    } catch {
      setCopy(PERSONAL_INFO.email);
    }
    timer.current = setTimeout(() => setCopy("Copy email"), 4500);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    const href =
      PERSONAL_INFO.socials.email +
      "?subject=" +
      encodeURIComponent(String(body.subject)) +
      "&body=" +
      encodeURIComponent(body.message + "\n\n" + body.name + "\n" + body.email);
    setPending(true);
    setResult(undefined);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        form.reset();
        setResult({ ok: true, message: "Thanks for getting in touch. Your message was sent." });
      } else if (response.status === 400) {
        setResult({ ok: false, message: "Please check your email and fill in all four fields." });
      } else {
        setResult({ ok: false, message: "The form is temporarily unavailable.", href });
      }
    } catch {
      setResult({ ok: false, message: "I couldn’t connect to the mail service.", href });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="contact-form" data-reveal>
      {fields.map((key) => (
        <label key={key} htmlFor={key}>
          {key === "name" ? "Your name" : key}
          {key === "message" ? (
            <textarea name={key} id={key} required rows={4} readOnly={pending} />
          ) : (
            <input
              name={key}
              id={key}
              type={key === "email" ? "email" : "text"}
              autoComplete={key === "subject" ? "off" : key}
              required
              readOnly={pending}
            />
          )}
        </label>
      ))}
      <div className="form-actions">
        <button type="submit" className="action light" disabled={pending}>
          <Send size={16} />
          {pending ? "Sending…" : "Send message"}
        </button>
        <button type="button" className="copy-email" onClick={copyEmail}>
          {copy === "Copied" ? <Check size={16} /> : <Copy size={16} />}
          <span aria-live="polite">{copy}</span>
        </button>
      </div>
      {result && (
        <p role="status" className={result.ok ? "sent" : ""}>
          {result.message}{" "}
          {result.href && (
            <a className="accent-link" href={result.href}>
              Open your email app with this message
            </a>
          )}
        </p>
      )}
    </form>
  );
}
