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

  const publishedCount = records.filter((r) => r.status === "Diterbitkan").length;
  const totalActiveCount = records.filter(
    (r) => r.status !== "Diterbitkan" && r.status !== "Ditutup"
  ).length;

  function handleCreateAd(input: NewAdInput) {
    const nextNum = 109 + records.length;
    const id = `ad-2026-${nextNum}`;
    const ts = nowTimestamp();
    const today = ts.slice(0, 10);

    const newRecord: AdRecord = {
      id,
      imsisTicket: "BELUM-REGISTRASI",
      foreignAdNumber: input.foreignAdNumber,
      authority: input.authority,
      aircraftOrProduct: input.aircraftOrProduct,
      subject: input.subject,
      foreignEffectiveDate: input.foreignEffectiveDate,
      receivedDate: today,
      discipline: input.discipline,
      programManager: input.programManager,
      currentStep: 1,
      status: "Pengumpulan",
      isUrgent: input.isUrgent,
      dispositionChain: [
        { role: "Direktur", officer: "Dr. M. Lukman Hakim", completed: false },
        { role: "Kasubdit", officer: "Budi Santoso, S.T., M.T.", completed: false },
        { role: "Koordinator E&ET", officer: "Rina Kurniawati, S.T.", completed: false },
        { role: "PM", officer: input.programManager, completed: false },
      ],
      auditTrail: [
        {
          id: `${id}-1`,
          timestamp: ts,
          step: 1,
          actor: input.programManager,
          role: "Program Manager",
          summary: `Pengumpulan ${input.foreignAdNumber} dari otoritas ${input.authority}. Menunggu input Admin ke IMSIS (Tahap 2).`,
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
          rec.imsisTicket === "BELUM-REGISTRASI"
            ? `IMSIS-AD-2026-${108 + idx}`
            : rec.imsisTicket;
        return {
          ...rec,
          imsisTicket: ticketNo,
          currentStep: 2,
          status: "Diterima",
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-imsis-${Date.now()}`,
              timestamp: ts,
              step: 2,
              actor: "Siti Rahmawati",
              role: "Admin",
              summary: `AD asing diinput ke IMSIS dengan nomor tiket ${ticketNo}. Status IMSIS: Diterima.`,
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
            status: "Didisposisi",
            dispositionChain: updatedChain,
            auditTrail: [
              ...rec.auditTrail,
              {
                id: `${rec.id}-disp-start-${Date.now()}`,
                timestamp: ts,
                step: 3,
                actor: "Dr. M. Lukman Hakim",
                role: "Direktur",
                summary:
                  "Disposisi berjenjang dimulai dari Direktur menuju Kasubdit dan Koordinator E&ET.",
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
            status: allDone ? "Dalam evaluasi" : "Didisposisi",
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
                  ? `Disposisi berjenjang selesai diterima PM. Diteruskan ke Spesialis ${rec.discipline} untuk evaluasi Form 39-01.`
                  : `Disposisi disetujui oleh ${hopRole} dan diteruskan ke jenjang berikutnya.`,
              },
            ],
          };
        }

        return {
          ...rec,
          currentStep: 4,
          status: "Dalam evaluasi",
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
          status: "Diverifikasi",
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
              role: "Spesialis",
              summary: `Evaluasi teknis ${data.formNumber} selesai dan dikirim ke Tahap 5 (Pemeriksaan hasil evaluasi).`,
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
          specialistName: `Spesialis ${rec.discipline}`,
          discipline: rec.discipline,
          affectedFleetIndonesia: "Tercatat pada evaluasi teknis",
          applicabilitySummary: rec.subject,
          technicalEvaluation: "Evaluasi teknis telah dilakukan.",
          complianceRecommendation:
            decision === "ya" ? "Diadopsi" : "Tidak diadopsi",
          decision,
        };

        if (decision === "tidak") {
          return {
            ...rec,
            currentStep: 5,
            status: "Ditutup",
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
                role: "Spesialis",
                summary:
                  "Keputusan review Form 39-01: Tidak diadopsi. Disampaikan melalui kolom IMSIS; status ditutup.",
              },
            ],
          };
        }

        return {
          ...rec,
          currentStep: 6,
          status: "Diadopsi",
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
              role: "Spesialis",
              summary:
                "Review Form 39-01 terverifikasi. Keputusan: Diadopsi (Ya), diteruskan ke PM untuk penetapan adopsi.",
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
          status: "Konsep AD",
          form3902: rec.form3902 ?? {
            dgcaAdNumber: nextAdNo,
            draftedBy: "Siti Rahmawati",
            draftedAt: ts,
            effectiveDate: rec.foreignEffectiveDate,
            complianceWindow:
              "Sesuai jadwal kepatuhan pada AD otoritas negara desain.",
            regulatorySummary: `Mengadopsi ${rec.foreignAdNumber} berdasarkan CASR Part 39 dan SI 39-01 untuk ${rec.aircraftOrProduct}.`,
          },
          auditTrail: [
            ...rec.auditTrail,
            {
              id: `${rec.id}-adopt-${Date.now()}`,
              timestamp: ts,
              step: 6,
              actor: rec.programManager,
              role: "Program Manager",
              summary: `Penetapan adopsi disetujui PM. Admin menyiapkan konsep ${nextAdNo} pada Form 39-02.`,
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
          status: "Ditandatangani",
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
              summary: `Konsep ${data.dgcaAdNumber} (Form 39-02) selesai disusun.`,
            },
            {
              id: `${rec.id}-sign-${Date.now() + 1}`,
              timestamp: ts,
              step: 8,
              actor: "Dr. M. Lukman Hakim",
              role: "Direktur",
              summary: `Direktur menandatangani dan menerbitkan Form 39-02 (${data.dgcaAdNumber}).`,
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
          status: "Ditandatangani",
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
          status: "Diterbitkan",
          publication: {
            dgcaPortalUrl: portalUrl,
            livingFileRef,
            publishedBy: "Admin (konfirmasi)",
            publishedAt: ts,
            imsisUploadedAt: ts,
            notifiedParties: [
              `${rec.form3901?.specialistName ?? `Spesialis ${rec.discipline}`} (Spesialis)`,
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
              actor: "Admin (konfirmasi)",
              role: "Admin",
              summary: `Dipublikasikan ke Situs DGCA (${portalUrl}), living file (${livingFileRef}), diunggah ke IMSIS, dan tembusan dikirim ke Spesialis dan PM.`,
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
          imsisTicket: "BELUM-REGISTRASI",
          currentStep: 1,
          status: "Pengumpulan",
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
              summary: `Simulasi alur SOP diulang dari Tahap 1 untuk ${rec.foreignAdNumber}.`,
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
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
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
      </main>

      <footer className="no-print border-t border-[var(--rule-hairline)] bg-[var(--paper-sheet)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11.5px] text-[var(--ink-muted)] sm:px-6">
          <span>
            {REGULATORY_META.directorate} · {REGULATORY_META.legalBasis}
          </span>
          <span className="font-mono-code">{REGULATORY_META.draftDate}</span>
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
