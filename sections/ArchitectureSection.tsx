"use client";

import React from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { SignatureWorkflow } from "@/components/SignatureWorkflow";

export function ArchitectureSection() {
  return (
    <section id="architecture" className="relative py-16 sm:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          category="SYSTEMS & ORCHESTRATION"
          title="Production AI Architecture"
          subtitle="How I design, evaluate, and orchestrate end-to-end multimodal pipelines and autonomous agent graphs from raw ingestion to verified production APIs."
          align="center"
        />

        <div className="mt-10 flex justify-center">
          <div className="w-full max-w-5xl">
            <SignatureWorkflow />
          </div>
        </div>
      </div>
    </section>
  );
}
