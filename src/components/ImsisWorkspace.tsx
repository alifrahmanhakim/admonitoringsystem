"use client";

import { useState } from "react";
import { INITIAL_AD_RECORDS, REGULATORY_META } from "@/lib/sop-data";
import type {
  ActorRole,
  AdRecord,
  Form3901Data,
  Form3902Data,
} from "@/lib/sop-types";
import { ImsisTrackerView } from "./ImsisTrackerView";
import { LivingFileView } from "./LivingFileView";
import { NewAdModal, type NewAdInput } from "./NewAdModal";
import { SopFlowchartView } from "./SopFlowchartView";
import { type ActiveTab, TopBar } from "./TopBar";

function nowTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function ImsisWorkspace() {
  const [records, setRecords] = useState<AdRecord[]>(INITIAL_AD_RECORDS);
  const [activeTab, setActiveTab] = useState<ActiveTab>("flowchart");
  const [activeRole, setActiveRole] = useState<ActorRole>("Program Manager");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_AD_RECORDS[0].id);
  const [livingFileFocusId, setLivingFileFocusId] = useState<string | undefined>(
    undefined
  );
  const [newAdOpen, setNewAdOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  function handleToggleTheme() {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      return next;
    });
  }

  const publishedCount = records.filter((r) => r.status === "Published").length;
  const totalActiveCount = records.filter(
    (r) => r.status !== "Published" && r.status !== "Closed"
  ).length;

  function handleCreateAd(input: NewAdInput) {
    const nextNum = 109 + records.length;
    const id = `ad-2026-${nextNum}`;
    const ts = nowTimestamp();
    const today = ts.slice(0, 10);

    const newRecord: AdRecord = {
      id,
      imsisTicket: "UNREGISTERED",
      foreignAdNumber: input.foreignAdNumber,
      authority: input.authority,
      aircraftOrProduct: input.aircraftOrProduct,
      subject: input.subject,
      foreignEffectiveDate: input.foreignEffectiveDate,
      receivedDate: today,
      discipline: input.discipline,
      programManager: input.programManager,
      currentStep: 1,
      status: "Collected",
      isUrgent: input.isUrgent,
      dispositionChain: [
        { role: "Director", officer: "Dr. M. Lukman Hakim", completed: false },
        { role: "Deputy Director", officer: "Budi Santoso, S.T., M.T.", completed: false },
        { role: "E&ET Coordinator", officer: "Rina Kurniawati, S.T.", completed: false },
        { role: "PM", officer: input.programManager, completed: false },
      ],
      auditTrail: [
        {
          id: `${id}-1`,
          timestamp: ts,
          step: 1,
          actor: input.programManager,
          role: "Program Manager",
          summary: `Collected ${input.foreignAdNumber} from ${input.authority}. Awaiting Admin input to IMSIS (Step 2).`,
        },
      ],
    };

    setRecords((prev) => [newRecord, ...prev]);
    setSelectedId(id);
    setActiveTab("flowchart");
  }

  function handleInputToImsis(id: string) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec, idx) => {
        if (rec.id !== id) return rec;
        const ticketNo =
          rec.imsisTicket === "UNREGISTERED"
            ? `IMSIS-AD-2026-${108 + idx}`
            : rec.imsisTicket;
        return {
          ...rec,
          imsisTicket: ticketNo,
          currentStep: 2,
          status: "Received",
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-imsis-${Date.now()}`,
              timestamp: ts,
              step: 2,
              actor: "Siti Rahmawati",
              role: "Admin",
              summary: `Foreign AD registered in IMSIS under ticket ${ticketNo}. IMSIS Status: Received.`,
            },
          ],
        };
      })
    );
  }

  function handleAdvanceDisposition(id: string) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        if (rec.currentStep === 2) {
          const updatedChain = rec.dispositionChain.map((hop, idx) =>
            idx === 0 ? { ...hop, completed: true, timestamp: ts } : hop
          );
          return {
            ...rec,
            currentStep: 3,
            status: "Dispatched",
            dispositionChain: updatedChain,
            auditTrail: [
              ...rec.auditTrail,
              {
                id: `${rec.id}-disp-start-${Date.now()}`,
                timestamp: ts,
                step: 3,
                actor: "Dr. M. Lukman Hakim",
                role: "Director",
                summary:
                  "Tiered disposition initiated from Director to Deputy Director and E&ET Coordinator.",
              },
            ],
          };
        }

        const nextPendingIdx = rec.dispositionChain.findIndex((h) => !h.completed);
        if (nextPendingIdx !== -1) {
          const updatedChain = rec.dispositionChain.map((hop, idx) =>
            idx <= nextPendingIdx
              ? { ...hop, completed: true, timestamp: hop.timestamp ?? ts }
              : hop
          );
          const allDone = updatedChain.every((h) => h.completed);
          const hopRole = rec.dispositionChain[nextPendingIdx].role;
          return {
            ...rec,
            currentStep: allDone ? 4 : 3,
            status: allDone ? "In Evaluation" : "Dispatched",
            dispositionChain: updatedChain,
            auditTrail: [
              ...rec.auditTrail,
              {
                id: `${rec.id}-disp-${nextPendingIdx}-${Date.now()}`,
                timestamp: ts,
                step: allDone ? 4 : 3,
                actor: rec.dispositionChain[nextPendingIdx].officer,
                role: hopRole === "PM" ? "Program Manager" : hopRole,
                summary: allDone
                  ? `Tiered disposition received by PM. Routed to ${rec.discipline} Specialist for Form 39-01 evaluation.`
                  : `Disposition approved by ${hopRole} and forwarded to next tier.`,
              },
            ],
          };
        }

        return {
          ...rec,
          currentStep: 4,
          status: "In Evaluation",
        };
      })
    );
  }

  function handleSubmitForm3901(
    id: string,
    data: Omit<Form3901Data, "decision">
  ) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        return {
          ...rec,
          currentStep: 5,
          status: "Verified",
          form3901: {
            ...data,
            decision: "pending",
          },
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-f3901-${Date.now()}`,
              timestamp: ts,
              step: 4,
              actor: data.specialistName,
              role: "Specialist",
              summary: `Technical evaluation ${data.formNumber} completed and submitted to Step 5 (Evaluation Review).`,
            },
          ],
        };
      })
    );
  }

  function handleVerifyDecision(
    id: string,
    decision: "ya" | "tidak",
    reviewer: string,
    rejectionNote?: string
  ) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        const baseForm: Form3901Data = rec.form3901 ?? {
          formNumber: `F39-01/DKPPU/2026/${rec.imsisTicket.slice(-3)}`,
          specialistName: `${rec.discipline} Specialist`,
          discipline: rec.discipline,
          affectedFleetIndonesia: "Recorded in technical evaluation",
          applicabilitySummary: rec.subject,
          technicalEvaluation: "Technical evaluation completed.",
          complianceRecommendation:
            decision === "ya" ? "Adopted" : "Not Adopted",
          decision,
        };

        if (decision === "tidak") {
          return {
            ...rec,
            currentStep: 5,
            status: "Closed",
            form3901: {
              ...baseForm,
              reviewedBy: reviewer,
              reviewedAt: ts,
              decision: "tidak",
              notAdoptedReasonImsis: rejectionNote,
            },
            auditTrail: [
              ...rec.auditTrail,
              {
                id: `${rec.id}-closed-${Date.now()}`,
                timestamp: ts,
                step: 5,
                actor: reviewer,
                role: "Specialist",
                summary:
                  "Form 39-01 review decision: Not adopted. Recorded in IMSIS column; status closed.",
              },
            ],
          };
        }

        return {
          ...rec,
          currentStep: 6,
          status: "Adopted",
          form3901: {
            ...baseForm,
            reviewedBy: reviewer,
            reviewedAt: ts,
            decision: "ya",
          },
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-ver-${Date.now()}`,
              timestamp: ts,
              step: 5,
              actor: reviewer,
              role: "Specialist",
              summary:
                "Form 39-01 review verified. Decision: Adopted (Yes), routed to PM for adoption determination.",
            },
          ],
        };
      })
    );
  }

  function handleConfirmAdoption(id: string) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        const nextAdNo = `DGCA AD 26-12-${rec.imsisTicket.slice(-3)}`;
        return {
          ...rec,
          currentStep: 7,
          status: "Draft AD",
          form3902: rec.form3902 ?? {
            dgcaAdNumber: nextAdNo,
            draftedBy: "Siti Rahmawati",
            draftedAt: ts,
            effectiveDate: rec.foreignEffectiveDate,
            complianceWindow:
              "Per compliance schedule in the State of Design AD.",
            regulatorySummary: `Adopts ${rec.foreignAdNumber} under CASR Part 39 and SI 39-01 for ${rec.aircraftOrProduct}.`,
          },
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-adopt-${Date.now()}`,
              timestamp: ts,
              step: 6,
              actor: rec.programManager,
              role: "Program Manager",
              summary: `Adoption determination approved by PM. Admin drafting ${nextAdNo} on Form 39-02.`,
            },
          ],
        };
      })
    );
  }

  function handleSaveForm3902(id: string, data: Form3902Data) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        return {
          ...rec,
          currentStep: 8,
          status: "Signed",
          form3902: {
            ...data,
            signedBy: "Dr. M. Lukman Hakim",
            signedAt: ts,
          },
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-f3902-${Date.now()}`,
              timestamp: ts,
              step: 7,
              actor: data.draftedBy,
              role: "Admin",
              summary: `Draft ${data.dgcaAdNumber} (Form 39-02) completed.`,
            },
            {
              id: `${rec.id}-sign-${Date.now() + 1}`,
              timestamp: ts,
              step: 8,
              actor: "Dr. M. Lukman Hakim",
              role: "Director",
              summary: `Director signed and issued Form 39-02 (${data.dgcaAdNumber}).`,
            },
          ],
        };
      })
    );
  }

  function handleSignForm3902(id: string) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id || !rec.form3902) return rec;
        return {
          ...rec,
          currentStep: 8,
          status: "Signed",
          form3902: {
            ...rec.form3902,
            signedBy: "Dr. M. Lukman Hakim",
            signedAt: ts,
          },
        };
      })
    );
  }

  function handlePublishToImsis(
    id: string,
    portalUrl: string,
    livingFileRef: string
  ) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        return {
          ...rec,
          currentStep: 9,
          status: "Published",
          publication: {
            dgcaPortalUrl: portalUrl,
            livingFileRef,
            publishedBy: "Admin (to confirm)",
            publishedAt: ts,
            imsisUploadedAt: ts,
            notifiedParties: [
              `${rec.form3901?.specialistName ?? `${rec.discipline} Specialist`} (Specialist)`,
              `${rec.programManager} (PM)`,
            ],
            executorConfirmed: false,
          },
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-pub-${Date.now()}`,
              timestamp: ts,
              step: 9,
              actor: "Admin (to confirm)",
              role: "Admin",
              summary: `Published to DGCA Portal (${portalUrl}), living file (${livingFileRef}), uploaded to IMSIS, and copied to Specialist and PM.`,
            },
          ],
        };
      })
    );
  }

  function handleResetDemoRecord(id: string) {
    const ts = nowTimestamp();
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        return {
          ...rec,
          imsisTicket: "UNREGISTERED",
          currentStep: 1,
          status: "Collected",
          dispositionChain: rec.dispositionChain.map((h) => ({
            ...h,
            completed: false,
            timestamp: undefined,
          })),
          form3901: undefined,
          form3902: undefined,
          publication: undefined,
          auditTrail: [
            {
              id: `${rec.id}-reset-${Date.now()}`,
              timestamp: ts,
              step: 1,
              actor: rec.programManager,
              role: "Program Manager",
              summary: `SOP workflow simulation restarted from Step 1 for ${rec.foreignAdNumber}.`,
            },
          ],
        };
      })
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activeRole={activeRole}
        onRoleChange={setActiveRole}
        onOpenNewAd={() => setNewAdOpen(true)}
        totalActiveCount={totalActiveCount}
        publishedCount={publishedCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
        <div key={activeTab} className="animate-page-enter">
          {activeTab === "flowchart" && (
          <SopFlowchartView
            records={records}
            selectedId={selectedId}
            onSelectId={setSelectedId}
            activeRole={activeRole}
            onOpenNewAd={() => setNewAdOpen(true)}
            onInputToImsis={handleInputToImsis}
            onAdvanceDisposition={handleAdvanceDisposition}
            onSubmitForm3901={handleSubmitForm3901}
            onVerifyDecision={handleVerifyDecision}
            onConfirmAdoption={handleConfirmAdoption}
            onSaveForm3902={handleSaveForm3902}
            onSignForm3902={handleSignForm3902}
            onPublishToImsis={handlePublishToImsis}
            onOpenDocumentPreview={(id) => {
              setLivingFileFocusId(id);
              setActiveTab("living-file");
            }}
            onResetDemoRecord={handleResetDemoRecord}
          />
        )}

        {activeTab === "tracker" && (
          <ImsisTrackerView
            records={records}
            selectedId={selectedId}
            onSelectId={setSelectedId}
            activeRole={activeRole}
            onInputToImsis={handleInputToImsis}
            onAdvanceDisposition={handleAdvanceDisposition}
            onSubmitForm3901={handleSubmitForm3901}
            onVerifyDecision={handleVerifyDecision}
            onConfirmAdoption={handleConfirmAdoption}
            onSaveForm3902={handleSaveForm3902}
            onSignForm3902={handleSignForm3902}
            onPublishToImsis={handlePublishToImsis}
            onOpenDocumentPreview={(id) => {
              setLivingFileFocusId(id);
              setActiveTab("living-file");
            }}
            onOpenInWorkflow={(id) => {
              setSelectedId(id);
              setActiveTab("flowchart");
            }}
          />
        )}

        {activeTab === "living-file" && (
          <LivingFileView
            key={livingFileFocusId ?? "default"}
            records={records}
            initialRecordId={livingFileFocusId}
          />
        )}
        </div>
      </main>

      <footer className="no-print sticky bottom-0 z-20 border-t border-[var(--rule-hairline)] bg-[var(--paper-sheet)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 text-[11.5px] text-[var(--ink-muted)] sm:px-6">
          <div>
            <span>
              {REGULATORY_META.directorate} · {REGULATORY_META.legalBasis}
            </span>
            <span className="ml-3 font-mono-code text-[11px]">
              ({REGULATORY_META.draftDate})
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono-code text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
              Developed by
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/airtrack-logo.png"
              alt="AIRTRACK Aviation Project Tracker"
              className="h-6 w-auto object-contain opacity-90"
            />
          </div>
        </div>
      </footer>

      <NewAdModal
        open={newAdOpen}
        onClose={() => setNewAdOpen(false)}
        onCreate={handleCreateAd}
      />
    </div>
  );
}
