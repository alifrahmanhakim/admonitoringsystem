"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutList,
  Plane,
  Plus,
  Radar,
  RotateCcw,
} from "lucide-react";
import { PM_STATUS_SEQUENCE, REGULATORY_META, SOP_STEPS } from "@/lib/sop-data";
import { getStatusToken } from "@/lib/status-styles";
import type {
  ActorRole,
  AdRecord,
  Form3901Data,
  Form3902Data,
  ImsisStatus,
  SopStepNumber,
} from "@/lib/sop-types";
import { WorkflowLayerStage } from "./WorkflowLayerStage";
import { AiRecommendationDeck } from "./AiRecommendationDeck";
import { SearchableSelect } from "./SearchableSelect";

interface SopFlowchartViewProps {
  records: AdRecord[];
  selectedId: string;
  onSelectId: (id: string) => void;
  activeRole: ActorRole;
  onOpenNewAd: () => void;
  onInputToImsis: (id: string) => void;
  onAdvanceDisposition: (id: string) => void;
  onSubmitForm3901: (id: string, data: Omit<Form3901Data, "decision">) => void;
  onVerifyDecision: (
    id: string,
    decision: "ya" | "tidak",
    reviewer: string,
    rejectionNote?: string
  ) => void;
  onConfirmAdoption: (id: string) => void;
  onSaveForm3902: (id: string, data: Form3902Data) => void;
  onSignForm3902: (id: string) => void;
  onPublishToImsis: (id: string, portalUrl: string, livingFileRef: string) => void;
  onOpenDocumentPreview: (id: string) => void;
  onResetDemoRecord: (id: string) => void;
}

const SHORT_LAYER_LABELS: Record<SopStepNumber, string> = {
  1: "Collect AD",
  2: "IMSIS Input",
  3: "Disposition",
  4: "Form 39-01",
  5: "Adopt?",
  6: "Determine",
  7: "Form 39-02",
  8: "Sign AD",
  9: "Publish",
};

function getEffectiveActiveLayer(record: AdRecord): SopStepNumber {
  if (
    record.currentStep === 8 &&
    record.status === "Signed" &&
    record.form3902?.signedAt
  ) {
    return 9;
  }
  return record.currentStep;
}

export function SopFlowchartView({
  records,
  selectedId,
  onSelectId,
  activeRole,
  onOpenNewAd,
  onInputToImsis,
  onAdvanceDisposition,
  onSubmitForm3901,
  onVerifyDecision,
  onConfirmAdoption,
  onSaveForm3902,
  onSignForm3902,
  onPublishToImsis,
  onOpenDocumentPreview,
  onResetDemoRecord,
}: SopFlowchartViewProps) {
  const activeRecord =
    records.find((r) => r.id === selectedId) ?? records[0];

  const [viewMode, setViewMode] = useState<"layered" | "overview">("layered");
  const [expandedDoneStep, setExpandedDoneStep] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const countByStep = useMemo(() => {
    const map: Record<number, AdRecord[]> = {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
      7: [],
      8: [],
      9: [],
    };
    for (const r of records) {
      if (r.status === "Closed") continue;
      map[r.currentStep].push(r);
    }
    return map;
  }, [records]);

  if (!activeRecord) return null;

  const effectiveStep = getEffectiveActiveLayer(activeRecord);
  const isClosed = activeRecord.status === "Closed";
  const isPublished = activeRecord.status === "Published";
  const statusToken = getStatusToken(activeRecord.status);

  const completedSteps = SOP_STEPS.filter((s) => {
    if (isPublished) return s.step <= 8;
    if (isClosed) return s.step <= 5;
    return s.step < effectiveStep;
  });

  const nextStepMeta =
    !isPublished && !isClosed && effectiveStep < 9
      ? SOP_STEPS.find((s) => s.step === effectiveStep + 1)
      : undefined;

  const progressPct = isPublished
    ? 100
    : isClosed
    ? Math.round((5 / 9) * 100)
    : Math.round(((effectiveStep - 1) / 8) * 100);

  function triggerNotify(msg: string) {
    setToastMessage(msg);
    setExpandedDoneStep(null);
  }

  return (
    <div className="space-y-4">
      {/* Top Friendly Control Strip + 9-Layer Journey Rail */}
      <section className="hairline-card">
        <div className="flex flex-col gap-3 border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
              Active Dossier
            </label>
            <SearchableSelect
              value={activeRecord.id}
              onChange={(val) => {
                onSelectId(val);
                setExpandedDoneStep(null);
                setToastMessage(null);
              }}
              options={records.map((r) => ({
                value: r.id,
                label: `${r.foreignAdNumber} · ${r.aircraftOrProduct}`,
                sublabel: `${r.imsisTicket} · Discipline: ${r.discipline}`,
                badge: r.status,
                keywords: `${r.authority} ${r.subject} ${r.form3902?.dgcaAdNumber ?? ""}`,
              }))}
              searchPlaceholder="Search AD number, aircraft, status, or discipline..."
              ariaLabel="Select active AD dossier"
              className="w-full sm:w-[390px]"
              menuWidthClass="min-w-[390px]"
              monoTrigger
            />
            <span
              className={`border px-2 py-0.5 text-[11px] font-semibold ${statusToken.bg} ${statusToken.text} ${statusToken.border}`}
            >
              {activeRecord.status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle */}
            <div className="inline-flex border border-[var(--rule-strong)] bg-white p-0.5 text-[11.5px]">
              <button
                type="button"
                onClick={() => setViewMode("layered")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  viewMode === "layered"
                    ? "bg-[var(--cobalt-700)] text-white"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Layer by Flow</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("overview")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  viewMode === "overview"
                    ? "bg-[var(--cobalt-700)] text-white"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>9-Layer Overview</span>
              </button>
            </div>

            {(isPublished || isClosed) && (
              <button
                type="button"
                onClick={() => {
                  onResetDemoRecord(activeRecord.id);
                  triggerNotify(
                    `Simulation for ${activeRecord.foreignAdNumber} restarted from Layer 1`
                  );
                }}
                className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenNewAd}
              className="inline-flex items-center gap-1.5 bg-[var(--cobalt-700)] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Start New AD</span>
            </button>
          </div>
        </div>

        {/* Horizontal 9-Layer Journey Stepper with Animated Progress Line */}
        <div className="bg-white px-4 py-3.5 sm:px-5">
          <div className="relative overflow-x-auto pb-1">
            <div className="relative min-w-[700px]">
              {/* Track bar */}
              <div className="absolute top-[13px] right-6 left-6 h-[2px] bg-[var(--rule-hairline)]">
                <div
                  className={`h-full transition-all duration-500 ease-out ${
                    isClosed ? "bg-[#4C5562]" : "bg-[var(--cobalt-700)]"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="relative grid grid-cols-9 gap-1">
                {SOP_STEPS.map((s) => {
                  const done = isPublished
                    ? true
                    : isClosed
                    ? s.step <= 5
                    : s.step < effectiveStep;
                  const active = !isPublished && !isClosed && s.step === effectiveStep;
                  const lockedClosed = isClosed && s.step > 5;

                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => {
                        if (done && viewMode === "layered") {
                          setExpandedDoneStep(
                            expandedDoneStep === s.step ? null : s.step
                          );
                        }
                      }}
                      className={`flex flex-col items-center text-center ${
                        done ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full font-mono-code text-[11px] font-semibold transition-all duration-300 ${
                          done
                            ? isClosed && s.step === 5
                              ? "bg-[#4C5562] text-white"
                              : "bg-[#1A5C41] text-white"
                            : active
                            ? "animate-focus-ripple border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-700)] text-white scale-110"
                            : lockedClosed
                            ? "border border-[var(--rule-hairline)] bg-[#F3F2EE] text-[var(--ink-muted)] opacity-50"
                            : "border border-[var(--rule-strong)] bg-white text-[var(--ink-muted)]"
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : s.step}
                      </span>
                      <span
                        className={`mt-1.5 text-[10.5px] leading-tight ${
                          active
                            ? "font-semibold text-[var(--cobalt-700)]"
                            : done
                            ? "font-medium text-[var(--ink-primary)]"
                            : "text-[var(--ink-muted)]"
                        }`}
                      >
                        {SHORT_LAYER_LABELS[s.step]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transition Feedback Banner */}
      {toastMessage && (
        <div
          key={toastMessage}
          className="animate-toast-slide flex items-center justify-between gap-3 border border-[#9FC9B3] bg-[#EAF4EF] px-4 py-2.5 text-[12.5px] text-[#1A5C41]"
        >
          <div className="flex items-center gap-2 font-medium">
            <span className="animate-check-pop inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1A5C41] text-white">
              <Check className="h-3 w-3" strokeWidth={2.5} />
            </span>
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="font-mono-code text-[11px] underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Main Content: Left PM Live Swimlane (3 cols) + Center Layered Infographic Canvas (9 cols) */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Left Program Manager Live IMSIS Monitor (mirrors PDF left swimlane) */}
        <aside className="hairline-card lg:col-span-3 lg:sticky lg:top-[140px]">
          <div className="border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-4 py-3">
            <div className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
              Program Manager
            </div>
            <p className="text-[11px] text-[var(--ink-secondary)]">
              Monitors IMSIS status in real time
            </p>
          </div>

          <div className="p-3.5">
            <ol className="relative space-y-1.5">
              {PM_STATUS_SEQUENCE.map((st, idx) => {
                const stepNum = (idx + 2) as SopStepNumber;
                const isFinal = st === "Published";
                const isDone = isPublished
                  ? !isFinal
                  : isClosed
                  ? stepNum <= 5
                  : activeRecord.currentStep > stepNum;
                const isCurrent =
                  (!isClosed && activeRecord.status === st) ||
                  (isPublished && isFinal);

                return (
                  <li
                    key={st}
                    className={`flex items-center justify-between rounded-full border px-3 py-1.5 text-[11.5px] transition-all duration-300 ${
                      isFinal && isCurrent
                        ? "border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-700)] font-semibold text-white"
                        : isCurrent
                        ? "border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-100)] font-semibold text-[var(--cobalt-700)] translate-x-1"
                        : isDone
                        ? "border-[#B6D9C7] bg-[#F2FAF6] font-medium text-[#1A5C41]"
                        : isClosed && stepNum > 5
                        ? "border-[var(--rule-hairline)] bg-[#F5F4F0] text-[var(--ink-muted)] opacity-45"
                        : "border-[var(--rule-hairline)] bg-white text-[var(--ink-secondary)]"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {isDone ? (
                        <Check className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                      ) : (
                        <span className="font-mono-code text-[10px] opacity-65">
                          {stepNum}
                        </span>
                      )}
                      <span>{st}</span>
                    </span>
                    {isCurrent && (
                      <span className="font-mono-code text-[9.5px] uppercase">
                        {isFinal ? "FINAL" : "LIVE"}
                      </span>
                    )}
                  </li>
                );
              })}

              {isClosed && (
                <li className="mt-2 flex items-center justify-between rounded-full border-2 border-[#4C5562] bg-[#4C5562] px-3 py-1.5 text-[11.5px] font-semibold text-white">
                  <span>Closed (Not Adopted)</span>
                  <span className="font-mono-code text-[9.5px]">FINAL</span>
                </li>
              )}
            </ol>

            <div className="mt-4 border-t border-[var(--rule-hairline)] pt-3 text-[11px] text-[var(--ink-muted)] space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono-code text-[var(--ink-primary)] font-semibold">
                <Plane className="h-3.5 w-3.5 text-[var(--cobalt-700)]" />
                <span>{activeRecord.foreignAdNumber}</span>
              </div>
              <div className="font-medium text-[var(--ink-secondary)]">
                {activeRecord.aircraftOrProduct}
              </div>
              <div className="flex items-center gap-1.5 font-mono-code text-[10.5px]">
                <Radar className="h-3 w-3 text-[var(--cobalt-700)]" />
                <span>{activeRecord.authority} -&gt; PK Register</span>
              </div>
              <div>PM: {activeRecord.programManager}</div>
            </div>
          </div>
        </aside>

        {/* Right / Main Layered Infographic Canvas (9 cols) */}
        <section className="lg:col-span-9">
          {viewMode === "layered" ? (
            <div className="space-y-0">
              {/* 1. Completed Layers Stack (compact expandable ribbons) */}
              {completedSteps.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    <span>Completed Layers ({completedSteps.length}) · Click to view summary</span>
                    <span className="font-mono-code text-[#1A5C41]">Verified</span>
                  </div>

                  {completedSteps.map((stepMeta) => {
                    const isOpen = expandedDoneStep === stepMeta.step;
                    const stepAudit = [...activeRecord.auditTrail]
                      .reverse()
                      .find((a) => a.step === stepMeta.step);

                    return (
                      <div
                        key={stepMeta.step}
                        className="layer-card-done transition-all duration-200"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDoneStep(isOpen ? null : stepMeta.step)
                          }
                          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#F1F8F4] cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A5C41] text-white">
                              <Check className="h-3 w-3" strokeWidth={2.5} />
                            </span>
                            <span className="font-mono-code text-[11px] font-semibold text-[#1A5C41]">
                              LAYER {stepMeta.step}
                            </span>
                            <span className="text-[13px] font-semibold text-[var(--ink-primary)]">
                              {stepMeta.title}
                            </span>
                            <span className="hidden text-[12px] text-[var(--ink-muted)] sm:inline">
                              · {stepMeta.actor}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {stepMeta.imsisStatus && (
                              <span className="hidden border border-[#B6D9C7] bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#1A5C41] sm:inline-block">
                                {stepMeta.imsisStatus}
                              </span>
                            )}
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-[var(--ink-muted)]" />
                            )}
                          </div>
                        </button>

                        {isOpen && (
                          <div className="animate-toast-slide border-t border-[#D6E8DD] bg-white px-4 py-3 text-[12px] text-[var(--ink-secondary)]">
                            <p className="text-[var(--ink-primary)]">
                              {stepAudit?.summary ?? stepMeta.detail}
                            </p>
                            {stepAudit && (
                              <p className="mt-1 font-mono-code text-[11px] text-[var(--ink-muted)]">
                                {stepAudit.actor} ({stepAudit.role}) · {stepAudit.timestamp}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Animated SVG Pipe Connecting Completed Stack -> Active Layer */}
                  <AnimatedFlowPipe active />
                </div>
              )}

              {/* 2. PRE-WORKFLOW AI RECOMMENDATION & GUARDRAILS DECK */}
              <div className="mb-3">
                <AiRecommendationDeck record={activeRecord} context="workflow" />
              </div>

              {/* 3. SPOTLIGHT ACTIVE INFOGRAPHIC LAYER */}
              <WorkflowLayerStage
                key={`${activeRecord.id}-${activeRecord.currentStep}-${activeRecord.status}-${Boolean(
                  activeRecord.form3902?.signedAt
                )}`}
                record={activeRecord}
                activeRole={activeRole}
                onInputToImsis={onInputToImsis}
                onAdvanceDisposition={onAdvanceDisposition}
                onSubmitForm3901={onSubmitForm3901}
                onVerifyDecision={onVerifyDecision}
                onConfirmAdoption={onConfirmAdoption}
                onSaveForm3902={onSaveForm3902}
                onSignForm3902={onSignForm3902}
                onPublishToImsis={onPublishToImsis}
                onOpenDocumentPreview={onOpenDocumentPreview}
                onResetDemoRecord={onResetDemoRecord}
                onNotify={triggerNotify}
              />

              {/* 3. Next Layer Preview Below (Teaser of upcoming flow) */}
              {nextStepMeta && (
                <div>
                  <AnimatedFlowPipe active={false} />
                  <div
                    className={`px-4 py-3.5 transition-opacity ${
                      nextStepMeta.needsConfirmation
                        ? "sop-dashed bg-white/75"
                        : "border border-[var(--rule-hairline)] bg-white/75"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center border border-[var(--rule-strong)] bg-[var(--paper-canvas)] font-mono-code text-[11px] font-semibold text-[var(--ink-muted)]">
                          {nextStepMeta.step}
                        </span>
                        <div>
                          <div className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                            NEXT LAYER
                          </div>
                          <div className="text-[13px] font-semibold text-[var(--ink-secondary)]">
                            {nextStepMeta.step}. {nextStepMeta.title} · {nextStepMeta.actor}
                          </div>
                        </div>
                      </div>
                      {nextStepMeta.imsisStatus && (
                        <span className="border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
                          Target status: {nextStepMeta.imsisStatus}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Overview Mode: All 9 Layers with live queue counts & one-click switch */
            <div className="hairline-card p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[var(--ink-primary)]">
                    9-Layer Overview &amp; Active AD Queue
                  </h2>
                  <p className="text-[12px] text-[var(--ink-secondary)]">
                    Click any AD dossier below to run it directly in Layer-by-Flow mode
                  </p>
                </div>
                <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                  {REGULATORY_META.draftDate}
                </span>
              </div>

              <div className="space-y-2">
                {SOP_STEPS.map((s) => {
                  const queued = countByStep[s.step] ?? [];
                  return (
                    <div
                      key={s.step}
                      className={`p-3.5 ${
                        s.needsConfirmation
                          ? "sop-dashed bg-white"
                          : "border border-[var(--rule-hairline)] bg-white"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center bg-[var(--paper-subtle)] font-mono-code text-[11.5px] font-bold text-[var(--ink-primary)]">
                            {s.step}
                          </span>
                          <div>
                            <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                              {s.title}
                              {s.formCode && (
                                <span className="ml-2 font-mono-code text-[11px] text-[var(--cobalt-700)]">
                                  [{s.formCode}]
                                </span>
                              )}
                            </div>
                            <div className="text-[11.5px] text-[var(--ink-secondary)]">
                              {s.actor} · {s.detail}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-code text-[11px] font-semibold text-[var(--ink-muted)]">
                          {queued.length} dossiers
                        </span>
                      </div>

                      {queued.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--rule-hairline)] pt-2.5">
                          {queued.map((rec) => (
                            <button
                              key={rec.id}
                              type="button"
                              onClick={() => {
                                onSelectId(rec.id);
                                setViewMode("layered");
                              }}
                              className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] bg-[var(--paper-canvas)] px-2.5 py-1 text-[11.5px] transition-colors hover:border-[var(--cobalt-700)] hover:bg-[var(--cobalt-100)]/60 cursor-pointer"
                            >
                              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                                {rec.foreignAdNumber}
                              </span>
                              <span className="text-[var(--ink-muted)]">
                                ({rec.discipline})
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function AnimatedFlowPipe({ active }: { active: boolean }) {
  return (
    <div className="flex justify-center py-1" aria-hidden="true">
      <svg width="24" height="34" viewBox="0 0 24 34" fill="none">
        <line
          x1="12"
          y1="0"
          x2="12"
          y2="27"
          stroke={active ? "#174B87" : "#C4C0B6"}
          strokeWidth="2"
          className={active ? "animate-flow-dash" : ""}
        />
        <path
          d="M7 23L12 29L17 23"
          stroke={active ? "#174B87" : "#C4C0B6"}
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    </div>
  );
}
