"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, AlertCircle, Loader2, Mail, Copy, Check } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolioData";
import { SpotlightCard } from "@/components/SpotlightCard";

export function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "unconfigured">("idle");
  const [responseMessage, setResponseMessage] = useState<string>("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  const handleCopyEmail = async () => {
    clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopyStatus("copied");
      copyTimer.current = setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setResponseMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.status === 200) {
        setStatus("success");
        setResponseMessage(data.message || "Message sent successfully!");
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else if (res.status === 503 || data.code === "UNCONFIGURED_EMAIL_PROVIDER") {
        setStatus("unconfigured");
        setResponseMessage(data.message);
      } else {
        setStatus("error");
        setResponseMessage(data.error || "Failed to submit message. Please try direct email.");
      }
    } catch (err) {
      setStatus("error");
      setResponseMessage("Network error occurred. Please contact via direct email.");
    }
  };

  return (
    <SpotlightCard className="p-6 sm:p-8">
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 mb-6 border-b border-slate-800">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Direct Transmission</h3>
          <p className="text-xs text-slate-400 mt-0.5">Send a project briefing or interview inquiry</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-300 bg-slate-800/80 hover:bg-slate-700 transition-colors border border-slate-700/80 shadow-sm"
          title="Copy Email Address"
        >
          {copyStatus === "copied" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-sky-400" />}
          <span>{copyStatus === "copied" ? "Copied" : "Copy Email"}</span>
        </motion.button>
      </div>

      {copyStatus === "failed" && (
        <p role="status" className="mb-4 text-sm text-slate-300">
          Copy this address manually <span className="select-all break-all text-sky-300">{PERSONAL_INFO.email}</span>
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-xs font-mono text-slate-300 mb-1.5">
              Your Name <span className="text-sky-400">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Alex Morgan"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-mono text-slate-300 mb-1.5">
              Email <span className="text-sky-400">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="alex@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="subject" className="block text-xs font-mono text-slate-300 mb-1.5">
            Subject <span className="text-sky-400">*</span>
          </label>
          <input
            id="subject"
            type="text"
            required
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="AI Engineering Role / Project Collaboration"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all outline-none"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-xs font-mono text-slate-300 mb-1.5">
            Message <span className="text-sky-400">*</span>
          </label>
          <textarea
            id="message"
            required
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Describe the opportunity, scope, or technical challenge..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all outline-none resize-none"
          />
        </div>

        {/* Status Alerts with AnimatePresence */}
        <AnimatePresence>
          {status === "success" && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 flex items-start gap-2.5 text-xs text-emerald-300 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Message Delivered!</p>
                <p className="mt-0.5 text-slate-300">{responseMessage}</p>
              </div>
            </motion.div>
          )}

          {status === "unconfigured" && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-3.5 rounded-xl bg-amber-950/70 border border-amber-500/50 flex items-start gap-2.5 text-xs text-amber-200 shadow-sm"
            >
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Notice: Production Mailer in Demo Mode</p>
                <p className="mt-0.5 text-slate-300">
                  {responseMessage} Direct email link:{" "}
                  <a
                    href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(formData.subject || "AI Engineering Opportunity")}&body=${encodeURIComponent(formData.message)}`}
                    className="text-sky-400 underline font-semibold hover:text-sky-300"
                  >
                    Click here to email {PERSONAL_INFO.email}
                  </a>
                </p>
              </div>
            </motion.div>
          )}

          {status === "error" && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/50 flex items-start gap-2.5 text-xs text-red-300 shadow-sm"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Submission Issue</p>
                <p className="mt-0.5 text-slate-300">{responseMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={status === "loading"}
          className="w-full py-3 px-6 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Transmitting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </>
          )}
        </motion.button>
      </form>
    </SpotlightCard>
  );
}
