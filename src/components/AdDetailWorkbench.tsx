"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ExternalLink,
  FileCheck2,
  Send,
} from "lucide-react";
import { SOP_STEPS } from "@/lib/sop-data";
import { getStatusToken } from "@/lib/status-styles";
import type { ActorRole, AdRecord, Form3901Data, Form3902Data } from "@/lib/sop-types";

interface AdDetailWorkbenchProps {
  record: AdRecord;
  activeRole: ActorRole;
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
}

type DetailSubTab = "aksi" | "form3901" | "form3902" | "audit";

export function AdDetailWorkbench({
  record,
  activeRole,
  onInputToImsis,
  onAdvanceDisposition,
  onSubmitForm3901,
  onVerifyDecision,
  onConfirmAdoption,
  onSaveForm3902,
  onSignForm3902,
  onPublishToImsis,
  onOpenDocumentPreview,
}: AdDetailWorkbenchProps) {
  const [subTab, setSubTab] = useState<DetailSubTab>("aksi");

  // Form 39-01 drafting states (Step 4)
  const [fleetText, setFleetText] = useState(
    record.form3901?.affectedFleetIndonesia ??
      "Periksa basis data registrasi PK (AOC/OC aktif)"
  );
  const [applicabilityText, setApplicabilityText] = useState(
    record.form3901?.applicabilitySummary ??
      `Berlaku untuk ${record.aircraftOrProduct} sesuai nomor seri AD ${record.foreignAdNumber}.`
  );
  const [evalText, setEvalText] = useState(
    record.form3901?.technicalEvaluation ??
      "Evaluasi kesesuaian metode inspeksi dan dampak keselamatan terhadap armada registrasi Indonesia."
  );
  const [recText, setRecText] = useState(
    record.form3901?.complianceRecommendation ??
      "Direkomendasikan untuk diadopsi penuh sesuai batas waktu otoritas asal."
  );

  // Step 5 verification states
  const [reviewerName, setReviewerName] = useState("Ir. Bambang Suryadi");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  // Step 7 Form 39-02 draft states
  const defaultDgcaNo =
    record.form3902?.dgcaAdNumber ??
    `DGCA AD 26-12-${record.imsisTicket.slice(-3)}`;
  const [dgcaAdNumber, setDgcaAdNumber] = useState(defaultDgcaNo);
  const [effectiveDate, setEffectiveDate] = useState(
    record.form3902?.effectiveDate ?? record.foreignEffectiveDate
  );
  const [complianceWindow, setComplianceWindow] = useState(
    record.form3902?.complianceWindow ??
      "Sesuai jadwal kepatuhan pada AD negara desain sejak tanggal efektif DGCA AD."
  );
  const [regulatorySummary, setRegulatorySummary] = useState(
    record.form3902?.regulatorySummary ??
      `Mengadopsi ${record.foreignAdNumber} berdasarkan CASR Part 39 dan SI 39-01. Operator wajib memenuhi tindakan teknis pada dokumen referensi.`
  );

  // Step 9 publication states
  const defaultSlug = (record.form3902?.dgcaAdNumber ?? "26-12-000")
    .replace(/^DGCA AD\s*/i, "")
    .trim();
  const [portalUrl, setPortalUrl] = useState(
    `https://hubud.dephub.go.id/dkppu/ad/${defaultSlug}`
  );
  const [livingFileRef, setLivingFileRef] = useState(
    `LF-DGCA-AD-${defaultSlug}.pdf`
  );

  const statusToken = getStatusToken(record.status);
  const currentStepDef = SOP_STEPS.find((s) => s.step === record.currentStep);

  return (
    <aside className="hairline-card flex flex-col">
      {/* Header */}
      <div className="border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-code text-[11px] text-[var(--ink-muted)]">
              <span>{record.imsisTicket}</span>
              <span>·</span>
              <span>{record.authority}</span>
              <span>·</span>
              <span>{record.discipline}</span>
            </div>
            <h2 className="mt-1 font-mono-code text-[17px] font-semibold tracking-tight text-[var(--ink-primary)]">
              {record.foreignAdNumber}
            </h2>
            <p className="text-[12.5px] font-medium text-[var(--ink-secondary)]">
              {record.aircraftOrProduct}
            </p>
          </div>
          <span
            className={`shrink-0 border px-2.5 py-1 text-[11.5px] font-semibold ${statusToken.bg} ${statusToken.text} ${statusToken.border}`}
          >
            {record.status}
          </span>
        </div>

        <p className="mt-2.5 text-[12.5px] leading-relaxed text-[var(--ink-primary)]">
          {record.subject}
        </p>

        {/* Compact metadata grid */}
        <dl className="mt-3.5 grid grid-cols-3 gap-2 border-t border-[var(--rule-hairline)] pt-3 text-[11.5px]">
          <div>
            <dt className="text-[var(--ink-muted)]">Program Manager</dt>
            <dd className="mt-0.5 font-medium text-[var(--ink-primary)]">
              {record.programManager}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Diterima IMSIS</dt>
            <dd className="font-mono-code mt-0.5 text-[var(--ink-primary)]">
              {record.receivedDate}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Efektif AD Asing</dt>
            <dd className="font-mono-code mt-0.5 text-[var(--ink-primary)]">
              {record.foreignEffectiveDate}
            </dd>
          </div>
        </dl>
      </div>

      {/* 9-step compact progress rail */}
      <div className="border-b border-[var(--rule-hairline)] px-5 py-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-[var(--ink-secondary)]">
            Posisi Alur SOP: Tahap {record.currentStep} dari 9
            {currentStepDef ? ` (${currentStepDef.title})` : ""}
          </span>
          <span className="font-mono-code text-[var(--ink-muted)]">
            {record.status === "Ditutup" ? "Ditutup di Tahap 5" : `Tahap ${record.currentStep}/9`}
          </span>
        </div>
        <div className="grid grid-cols-9 gap-1">
          {SOP_STEPS.map((s) => {
            const isPast = s.step < record.currentStep;
            const isCurrent = s.step === record.currentStep;
            const isClosed = record.status === "Ditutup";
            let barClass = "bg-[#E4E2DB]";
            if (isClosed && s.step <= 5) {
              barClass = s.step === 5 ? "bg-[#525B68]" : "bg-[#9CA3AF]";
            } else if (isPast) {
              barClass = "bg-[#174B87]";
            } else if (isCurrent) {
              barClass =
                record.status === "Diterbitkan"
                  ? "bg-[#174B87]"
                  : "bg-[#8C500F]";
            }
            return (
              <div
                key={s.step}
                title={`Tahap ${s.step}: ${s.title}`}
                className={`h-1.5 ${barClass}`}
              />
            );
          })}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex border-b border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-3 text-[12px]">
        {(
          [
            { id: "aksi", label: "Tindakan Tahap Ini" },
            { id: "form3901", label: "Form 39-01" },
            { id: "form3902", label: "Form 39-02" },
            { id: "audit", label: `Log (${record.auditTrail.length})` },
          ] as { id: DetailSubTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`relative px-3 py-2 font-medium transition-colors cursor-pointer ${
              subTab === tab.id
                ? "text-[var(--cobalt-700)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            {tab.label}
            {subTab === tab.id && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--cobalt-700)]" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="p-5 text-[12.5px]">
        {subTab === "aksi" && (
          <div className="space-y-4">
            {/* Step 1: Pengumpulan -> Step 2 Input ke IMSIS */}
            {record.currentStep === 1 && record.status === "Pengumpulan" && (
              <div className="space-y-3">
                <StepInstruction
                  step={2}
                  actor="Admin · Input ke IMSIS"
                  activeRole={activeRole}
                  text="AD asing telah dikumpulkan oleh Program Manager (Tahap 1). Admin perlu mendaftarkan berkas ini ke IMSIS agar mendapat nomor tiket dan status Diterima."
                />
                <button
                  type="button"
                  onClick={() => onInputToImsis(record.id)}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                >
                  <span>Input ke IMSIS oleh Admin (Tahap 2 · Diterima)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Step 2: Diterima -> start Step 3 Disposisi */}
            {record.currentStep === 2 && record.status === "Diterima" && (
              <div className="space-y-3">
                <StepInstruction
                  step={3}
                  actor="Direktur -> Kasubdit -> Koordinator E&ET -> PM"
                  activeRole={activeRole}
                  text="AD asing telah diinput Admin ke IMSIS. Langkah berikutnya memulai disposisi berjenjang dari Direktur menuju Program Manager."
                />
                <button
                  type="button"
                  onClick={() => onAdvanceDisposition(record.id)}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                >
                  <span>Mulai Disposisi Berjenjang (Tahap 3)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Step 3: Disposisi berjenjang */}
            {record.currentStep === 3 && record.status === "Didisposisi" && (
              <div className="space-y-3.5">
                <StepInstruction
                  step={3}
                  actor="Direktur -> Kasubdit -> Koordinator E&ET -> PM"
                  activeRole={activeRole}
                  text="Lengkapi rantai disposisi berjenjang di bawah agar AD diteruskan ke Spesialis disiplin untuk evaluasi teknis Form 39-01."
                />
                <ol className="divide-y divide-[var(--rule-hairline)] border border-[var(--rule-hairline)]">
                  {record.dispositionChain.map((hop, idx) => (
                    <li
                      key={hop.role}
                      className="flex items-center justify-between px-3 py-2 text-[12px]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center border font-mono-code text-[10px] ${
                            hop.completed
                              ? "border-[#1A5C41] bg-[#EAF4EF] text-[#1A5C41]"
                              : "border-[var(--rule-strong)] bg-[var(--paper-canvas)] text-[var(--ink-muted)]"
                          }`}
                        >
                          {hop.completed ? <Check className="h-3 w-3" /> : idx + 1}
                        </span>
                        <div>
                          <span className="font-medium text-[var(--ink-primary)]">
                            {hop.role}
                          </span>
                          <span className="ml-1.5 text-[var(--ink-muted)]">
                            · {hop.officer}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                        {hop.completed ? hop.timestamp : "Menunggu"}
                      </span>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => onAdvanceDisposition(record.id)}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                >
                  <span>Teruskan Disposisi Berikutnya / Mulai Evaluasi Form 39-01</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Step 4: Evaluasi teknis (Form 39-01) */}
            {record.currentStep === 4 && record.status === "Dalam evaluasi" && (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSubmitForm3901(record.id, {
                    formNumber:
                      record.form3901?.formNumber ??
                      `F39-01/DKPPU/2026/${record.imsisTicket.slice(-3)}`,
                    specialistName:
                      record.form3901?.specialistName ??
                      `Spesialis ${record.discipline}`,
                    discipline: record.discipline,
                    affectedFleetIndonesia: fleetText,
                    applicabilitySummary: applicabilityText,
                    technicalEvaluation: evalText,
                    complianceRecommendation: recText,
                  });
                }}
              >
                <StepInstruction
                  step={4}
                  actor={`Spesialis ${record.discipline} · Form 39-01`}
                  activeRole={activeRole}
                  text="Lengkapi kajian teknis pada Form 39-01 lalu kirim ke tahap pemeriksaan hasil evaluasi (Tahap 5)."
                />
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Armada Terdampak pada Registrasi Indonesia (PK)
                  </label>
                  <input
                    type="text"
                    value={fleetText}
                    onChange={(e) => setFleetText(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Ringkasan Penerapan (Applicability)
                  </label>
                  <textarea
                    rows={2}
                    value={applicabilityText}
                    onChange={(e) => setApplicabilityText(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Hasil Evaluasi Teknis (Form 39-01)
                  </label>
                  <textarea
                    rows={3}
                    value={evalText}
                    onChange={(e) => setEvalText(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Rekomendasi Kepatuhan
                  </label>
                  <input
                    type="text"
                    value={recText}
                    onChange={(e) => setRecText(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                >
                  <span>Kirim Form 39-01 ke Pemeriksaan (Tahap 5)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}

            {/* Step 5: Pemeriksaan hasil evaluasi + Decision Gate Diadopsi? */}
            {record.currentStep === 5 && record.status === "Diverifikasi" && (
              <div className="space-y-3.5">
                <StepInstruction
                  step={5}
                  actor="Spesialis · Review Form 39-01 (Gerbang Keputusan)"
                  activeRole={activeRole}
                  text="Periksa kelengkapan Form 39-01 dan tentukan apakah AD asing ini Diadopsi (Ya) atau Tidak diadopsi (ditutup di IMSIS)."
                />

                {record.form3901 && (
                  <div className="border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-3 space-y-1.5 text-[12px]">
                    <div className="flex items-center justify-between font-mono-code text-[11px] text-[var(--ink-muted)]">
                      <span>{record.form3901.formNumber}</span>
                      <span>{record.form3901.specialistName}</span>
                    </div>
                    <p className="text-[var(--ink-primary)]">
                      <strong>Armada:</strong> {record.form3901.affectedFleetIndonesia}
                    </p>
                    <p className="text-[var(--ink-secondary)]">
                      {record.form3901.technicalEvaluation}
                    </p>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Pemeriksa / Verifikator Form 39-01
                  </label>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onVerifyDecision(record.id, "ya", reviewerName)
                    }
                    className="bg-[var(--cobalt-700)] px-3 py-2 text-[12px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                  >
                    Diadopsi (Ya) · ke Tahap 6
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRejectBox((v) => !v)}
                    className="border border-[var(--rule-strong)] bg-white px-3 py-2 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] cursor-pointer"
                  >
                    Tidak Diadopsi (Tutup)
                  </button>
                </div>

                {showRejectBox && (
                  <div className="space-y-2 border border-[var(--rule-strong)] bg-[var(--paper-subtle)] p-3">
                    <label className="block text-[11.5px] font-medium text-[var(--ink-primary)]">
                      Catatan Spesialis untuk Kolom IMSIS (Status: ditutup)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: Tidak ada pesawat tipe terkait pada registrasi sipil Indonesia (PK)."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onVerifyDecision(
                          record.id,
                          "tidak",
                          reviewerName,
                          rejectReason ||
                            "Tidak terdapat populasi armada terdampak pada registrasi Indonesia. Ditutup di IMSIS."
                        )
                      }
                      className="w-full bg-[#4C5562] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#3A424D] cursor-pointer"
                    >
                      Konfirmasi Tidak Diadopsi &amp; Tutup Tiket IMSIS
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step 6: Penetapan adopsi */}
            {record.currentStep === 6 && record.status === "Diadopsi" && (
              <div className="space-y-3.5">
                <StepInstruction
                  step={6}
                  actor="Program Manager · Penetapan Adopsi"
                  activeRole={activeRole}
                  text="Hasil evaluasi Spesialis menyatakan AD layak diadopsi. PM menetapkan adopsi dan meneruskan penugasan penyusunan naskah konsep DGCA AD (Form 39-02) ke Admin."
                />
                <button
                  type="button"
                  onClick={() => onConfirmAdoption(record.id)}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                >
                  <span>Tetapkan Adopsi &amp; Susun Konsep Form 39-02 (Tahap 7)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Step 7: Penyusunan DGCA AD (Form 39-02) */}
            {record.currentStep === 7 && record.status === "Konsep AD" && (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveForm3902(record.id, {
                    dgcaAdNumber,
                    draftedBy: record.form3902?.draftedBy ?? "Siti Rahmawati",
                    draftedAt: "2026-12-09 16:40",
                    effectiveDate,
                    complianceWindow,
                    regulatorySummary,
                  });
                }}
              >
                <StepInstruction
                  step={7}
                  actor="Admin · Form 39-02 (Konsep DGCA AD)"
                  activeRole={activeRole}
                  text="Finalisasi konsep naskah DGCA AD pada Form 39-02 dan ajukan ke Direktur untuk penandatanganan (Tahap 8)."
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                      Nomor DGCA AD
                    </label>
                    <input
                      type="text"
                      value={dgcaAdNumber}
                      onChange={(e) => setDgcaAdNumber(e.target.value)}
                      className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                      Tanggal Berlaku DGCA
                    </label>
                    <input
                      type="date"
                      value={effectiveDate}
                      onChange={(e) => setEffectiveDate(e.target.value)}
                      className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Batas Waktu Kepatuhan (Compliance Time)
                  </label>
                  <input
                    type="text"
                    value={complianceWindow}
                    onChange={(e) => setComplianceWindow(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Ringkasan Ketentuan Form 39-02
                  </label>
                  <textarea
                    rows={3}
                    value={regulatorySummary}
                    onChange={(e) => setRegulatorySummary(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                >
                  <span>Ajukan &amp; Tandatangani Form 39-02 (Tahap 8)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}

            {/* Step 8: Ditandatangani -> Step 9 Publikasi dan unggah ke IMSIS */}
            {record.currentStep === 8 && record.status === "Ditandatangani" && (
              <div className="space-y-3.5">
                <div className="sop-dashed bg-[var(--paper-canvas)] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ink-primary)]">
                    <AlertCircle className="h-3.5 w-3.5 text-[var(--ochre-700)]" />
                    <span>Tahap 9 · Pelaksana masih perlu dikonfirmasi (Draf SOP)</span>
                  </div>
                  <p className="text-[12px] text-[var(--ink-secondary)]">
                    Form 39-02 ({record.form3902?.dgcaAdNumber}) telah ditandatangani Direktur.
                    Publikasikan ke Situs DGCA, perbarui living file, unggah ke IMSIS, dan kirim tembusan notifikasi ke Spesialis serta PM.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Tautan Portal Situs DGCA
                  </label>
                  <input
                    type="text"
                    value={portalUrl}
                    onChange={(e) => setPortalUrl(e.target.value)}
                    className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                    Referensi Living File
                  </label>
                  <input
                    type="text"
                    value={livingFileRef}
                    onChange={(e) => setLivingFileRef(e.target.value)}
                    className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSignForm3902(record.id)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onPublishToImsis(record.id, portalUrl, livingFileRef)
                    }
                    className="inline-flex w-full items-center justify-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Publikasikan ke DGCA, Living File &amp; Unggah IMSIS</span>
                  </button>
                </div>
              </div>
            )}

            {/* Step 9: Diterbitkan */}
            {record.status === "Diterbitkan" && record.publication && (
              <div className="space-y-3.5">
                <div className="border border-[var(--cobalt-700)] bg-[var(--cobalt-100)] p-3.5">
                  <p className="font-mono-code text-[11px] font-semibold uppercase tracking-wide text-[var(--cobalt-700)]">
                    Status Akhir: AD Terbit dan Ada di IMSIS
                  </p>
                  <p className="mt-1 font-mono-code text-[15px] font-semibold text-[var(--ink-primary)]">
                    {record.form3902?.dgcaAdNumber}
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--ink-secondary)]">
                    Diunggah ke IMSIS pada{" "}
                    <span className="font-mono-code">
                      {record.publication.imsisUploadedAt}
                    </span>
                  </p>
                </div>

                <dl className="divide-y divide-[var(--rule-hairline)] border border-[var(--rule-hairline)] text-[12px]">
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <dt className="text-[var(--ink-muted)]">Portal DGCA</dt>
                    <dd className="font-mono-code truncate text-[var(--cobalt-700)]">
                      {record.publication.dgcaPortalUrl}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <dt className="text-[var(--ink-muted)]">Living File</dt>
                    <dd className="font-mono-code text-[var(--ink-primary)]">
                      {record.publication.livingFileRef}
                    </dd>
                  </div>
                  <div className="px-3 py-2">
                    <dt className="text-[var(--ink-muted)]">
                      Notifikasi Tembusan IMSIS (perlu konfirmasi SOP)
                    </dt>
                    <dd className="mt-0.5 text-[var(--ink-primary)]">
                      {record.publication.notifiedParties.join(" · ")}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => onOpenDocumentPreview(record.id)}
                  className="inline-flex w-full items-center justify-center gap-2 border border-[var(--cobalt-700)] bg-white px-4 py-2 text-[12.5px] font-medium text-[var(--cobalt-700)] hover:bg-[var(--cobalt-100)] cursor-pointer"
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>Buka Lembar Resmi Form 39-01 &amp; Form 39-02</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Closed / Tidak diadopsi */}
            {record.status === "Ditutup" && (
              <div className="space-y-3">
                <div className="border border-[#C8CDD5] bg-[#ECEEF1] p-3.5">
                  <p className="font-mono-code text-[11px] font-semibold uppercase tracking-wide text-[#4C5562]">
                    Tidak Diadopsi · Status IMSIS: Ditutup
                  </p>
                  <p className="mt-1.5 text-[12.5px] text-[var(--ink-primary)]">
                    {record.form3901?.notAdoptedReasonImsis}
                  </p>
                </div>
                <p className="text-[11.5px] text-[var(--ink-muted)]">
                  Sesuai SOP Tahap 5, hasil disampaikan Spesialis melalui kolom IMSIS tanpa penerbitan Form 39-02.
                </p>
              </div>
            )}
          </div>
        )}

        {subTab === "form3901" && (
          <div className="space-y-3">
            {record.form3901 ? (
              <>
                <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] pb-2">
                  <div>
                    <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                      FORMULIR EVALUASI TEKNIS
                    </p>
                    <p className="font-mono-code text-[13.5px] font-semibold text-[var(--ink-primary)]">
                      {record.form3901.formNumber}
                    </p>
                  </div>
                  <span className="border border-[var(--rule-strong)] bg-[var(--paper-canvas)] px-2 py-0.5 font-mono-code text-[11px]">
                    Form 39-01
                  </span>
                </div>
                <dl className="space-y-2.5 text-[12px]">
                  <FieldRow label="Spesialis" value={record.form3901.specialistName} />
                  <FieldRow label="Disiplin" value={record.form3901.discipline} />
                  <FieldRow
                    label="Armada Terdampak (PK)"
                    value={record.form3901.affectedFleetIndonesia}
                  />
                  <FieldRow
                    label="Penerapan"
                    value={record.form3901.applicabilitySummary}
                  />
                  <FieldRow
                    label="Analisis Teknis"
                    value={record.form3901.technicalEvaluation}
                  />
                  <FieldRow
                    label="Rekomendasi"
                    value={record.form3901.complianceRecommendation}
                  />
                  {record.form3901.reviewedBy && (
                    <FieldRow
                      label="Verifikasi Tahap 5"
                      value={`${record.form3901.reviewedBy} (${record.form3901.reviewedAt}) · Keputusan: ${
                        record.form3901.decision === "ya" ? "Diadopsi" : "Tidak diadopsi"
                      }`}
                    />
                  )}
                </dl>
              </>
            ) : (
              <p className="py-6 text-center text-[12px] text-[var(--ink-muted)]">
                Form 39-01 belum dibuat. Formulir ini diisi Spesialis pada Tahap 4 (Evaluasi teknis).
              </p>
            )}
          </div>
        )}

        {subTab === "form3902" && (
          <div className="space-y-3">
            {record.form3902 ? (
              <>
                <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] pb-2">
                  <div>
                    <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                      NASKAH PENERBITAN DGCA AD
                    </p>
                    <p className="font-mono-code text-[13.5px] font-semibold text-[var(--ink-primary)]">
                      {record.form3902.dgcaAdNumber}
                    </p>
                  </div>
                  <span className="border border-[var(--rule-strong)] bg-[var(--paper-canvas)] px-2 py-0.5 font-mono-code text-[11px]">
                    Form 39-02
                  </span>
                </div>
                <dl className="space-y-2.5 text-[12px]">
                  <FieldRow
                    label="Penyusun Konsep (Admin)"
                    value={`${record.form3902.draftedBy} (${record.form3902.draftedAt})`}
                  />
                  <FieldRow
                    label="Tanggal Berlaku"
                    value={record.form3902.effectiveDate}
                  />
                  <FieldRow
                    label="Batas Kepatuhan"
                    value={record.form3902.complianceWindow}
                  />
                  <FieldRow
                    label="Ketentuan Adopsi"
                    value={record.form3902.regulatorySummary}
                  />
                  <FieldRow
                    label="Penandatanganan Direktur"
                    value={
                      record.form3902.signedBy
                        ? `${record.form3902.signedBy} (${record.form3902.signedAt})`
                        : "Menunggu tanda tangan Direktur (Tahap 8)"
                    }
                  />
                </dl>
                <button
                  type="button"
                  onClick={() => onOpenDocumentPreview(record.id)}
                  className="mt-2 inline-flex w-full items-center justify-center gap-1.5 border border-[var(--rule-strong)] bg-[var(--paper-canvas)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] cursor-pointer"
                >
                  <span>Pratinjau Cetak Form 39-02</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </>
            ) : (
              <p className="py-6 text-center text-[12px] text-[var(--ink-muted)]">
                Form 39-02 belum disusun. Konsep DGCA AD dibuat Admin pada Tahap 7 setelah penetapan adopsi.
              </p>
            )}
          </div>
        )}

        {subTab === "audit" && (
          <ol className="space-y-2.5">
            {[...record.auditTrail].reverse().map((ev) => (
              <li
                key={ev.id}
                className="border-l-2 border-[var(--rule-strong)] pl-3 py-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1 font-mono-code text-[11px] text-[var(--ink-muted)]">
                  <span>
                    Tahap {ev.step} · {ev.role}
                  </span>
                  <span>{ev.timestamp}</span>
                </div>
                <p className="mt-0.5 text-[12px] text-[var(--ink-primary)]">
                  {ev.summary}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">{ev.actor}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}

function StepInstruction({
  step,
  actor,
  activeRole,
  text,
}: {
  step: number;
  actor: string;
  activeRole: ActorRole;
  text: string;
}) {
  return (
    <div className="border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-1 font-mono-code text-[11px] text-[var(--ink-muted)]">
        <span>TAHAP {step} · {actor}</span>
        <span>Peran Anda: {activeRole}</span>
      </div>
      <p className="mt-1 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
        {text}
      </p>
    </div>
  );
}

function FieldRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </dt>
      <dd className="mt-0.5 leading-relaxed text-[var(--ink-primary)]">{value}</dd>
    </div>
  );
}
