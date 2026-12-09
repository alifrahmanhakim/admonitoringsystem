"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  type DeckContextMode,
  generateAiRecommendation,
} from "@/lib/ai-recommendation";
import type { AdRecord } from "@/lib/sop-types";

interface AiRecommendationDeckProps {
  record: AdRecord;
  context: DeckContextMode;
  compact?: boolean;
}

export function AiRecommendationDeck({
  record,
  context,
  compact = false,
}: AiRecommendationDeckProps) {
  const [expanded, setExpanded] = useState(!compact);
  const [activeKnowledgeId, setActiveKnowledgeId] = useState<string>(
    "k-casr39"
  );

  const ai = generateAiRecommendation(record, context);
  const activeKnowledge =
    ai.knowledgeDeck.find((k) => k.id === activeKnowledgeId) ??
    ai.knowledgeDeck[0];

  const contextLabel =
    context === "workflow"
      ? "Pre-Workflow AI Advisor"
      : context === "tracker"
      ? "AI AD Tracker Advisor"
      : "AI Living File Audit";

  return (
    <section
      aria-label="DGCA DKPPU AI Recommendation and Guardrails"
      className="no-print border border-[#B9CCE3] bg-[#F4F8FC] transition-all"
    >
      {/* Header Bar */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#EAF2FA] cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 bg-[var(--cobalt-700)] px-2 py-0.5 font-mono-code text-[10.5px] font-semibold text-white">
            <Compass className="h-3 w-3" />
            <span>{contextLabel}</span>
          </span>
          <span className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
            {ai.headline}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden border border-[#B9CCE3] bg-white px-2 py-0.5 font-mono-code text-[10px] font-medium text-[var(--cobalt-700)] sm:inline-block">
            {ai.confidenceLabel}
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-[var(--cobalt-700)]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--cobalt-700)]" />
          )}
        </div>
      </button>

      {/* Expanded Deck Body */}
      {expanded && (
        <div className="animate-toast-slide space-y-3.5 border-t border-[#D3E1F1] bg-white/85 px-4 py-3.5 text-[12.5px]">
          {/* Recommendation + Next Best Action */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="leading-relaxed text-[var(--ink-primary)]">
                {ai.recommendation}
              </p>
            </div>
            <div className="border border-[#C9DAEE] bg-[#F4F8FC] px-3 py-2 lg:col-span-4">
              <div className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[var(--cobalt-700)]">
                Recommended Next Action
              </div>
              <p className="mt-0.5 text-[12px] font-medium text-[var(--ink-primary)]">
                {ai.nextBestAction}
              </p>
            </div>
          </div>

          {/* Guardrails Strip */}
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 font-mono-code text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--cobalt-700)]" />
              <span>DKPPU Regulatory Guardrails (Automated)</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {ai.guardrails.map((g) => (
                <div
                  key={g.id}
                  className={`border p-2.5 text-[11.5px] ${
                    g.status === "pass"
                      ? "border-[#B6D9C7] bg-[#F2FAF6]"
                      : g.status === "attention"
                      ? "border-[#E6CEA5] bg-[#FBF3E6]"
                      : "border-[#B9CCE3] bg-[#F4F8FC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {g.label}
                    </span>
                    {g.status === "pass" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1A5C41]" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[var(--ochre-700)]" />
                    )}
                  </div>
                  <div className="mt-0.5 font-mono-code text-[10px] text-[var(--ink-muted)]">
                    Ref: {g.ruleRef}
                  </div>
                  <p className="mt-1 leading-snug text-[var(--ink-secondary)]">
                    {g.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Knowledge Deck (Referensi DGCA / DKPPU) */}
          <div className="border-t border-[var(--rule-hairline)] pt-3">
            <div className="mb-2 flex items-center gap-1.5 font-mono-code text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--cobalt-700)]" />
              <span>Indonesian AD Knowledge Deck (DGCA / DKPPU)</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ai.knowledgeDeck.map((item) => {
                const isActive = item.id === activeKnowledge.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveKnowledgeId(item.id)}
                    className={`border px-2.5 py-1 font-mono-code text-[11px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "border-[var(--cobalt-700)] bg-[var(--cobalt-700)] text-white"
                        : "border-[var(--rule-strong)] bg-[var(--paper-canvas)] text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                    }`}
                  >
                    {item.code}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-3 py-2.5 text-[12px]">
              <div className="font-semibold text-[var(--ink-primary)]">
                {activeKnowledge.title}
              </div>
              <p className="mt-0.5 leading-relaxed text-[var(--ink-secondary)]">
                {activeKnowledge.summary}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
