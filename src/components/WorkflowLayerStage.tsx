"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe,
  PenTool,
  RotateCcw,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { AUTHORITIES, DISCIPLINES } from "@/lib/sop-data";
import type {
  ActorRole,
  AdRecord,
  Form3901Data,
  Form3902Data,
} from "@/lib/sop-types";

interface WorkflowLayerStageProps {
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
  onResetDemoRecord: (id: string) => void;
  onNotify: (message: string) => void;
}

export function WorkflowLayerStage({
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
  onResetDemoRecord,
  onNotify,
}: WorkflowLayerStageProps) {
  // Form 39-01 states (Layer 4)
  const [fleetText, setFleetText] = useState(
    record.form3901?.affectedFleetIndonesia ??
      "18 pesawat terdaftar aktif pada registrasi Indonesia (PK-G*, PK-L* / 3 AOC)"
  );
  const [applicabilityText, setApplicabilityText] = useState(
    record.form3901?.applicabilitySummary ??
      `Berlaku untuk seluruh ${record.aircraftOrProduct} sesuai nomor seri pada ${record.foreignAdNumber}.`
  );
  const [evalText, setEvalText] = useState(
    record.form3901?.technicalEvaluation ??
      "Kajian teknis mengonfirmasi potensi risiko kelaikudaraan pada armada nasional. Metode inspeksi otoritas asal dinilai memadai untuk diterapkan."
  );
  const [recText, setRecText] = useState(
    record.form3901?.complianceRecommendation ??
      "Direkomendasikan diadopsi penuh tanpa deviasi batas waktu kepatuhan."
  );

  // Layer 5 Decision Gate states
  const [reviewerName, setReviewerName] = useState("Ir. Bambang Suryadi");
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  // Layer 7 Form 39-02 states
  const suffix =
    record.imsisTicket === "BELUM-REGISTRASI"
      ? "108"
      : record.imsisTicket.slice(-3);
  const [dgcaAdNumber, setDgcaAdNumber] = useState(
    record.form3902?.dgcaAdNumber ?? `DGCA AD 26-12-${suffix}`
  );
  const [effectiveDate, setEffectiveDate] = useState(
    record.form3902?.effectiveDate ?? record.foreignEffectiveDate
  );
  const [complianceWindow, setComplianceWindow] = useState(
    record.form3902?.complianceWindow ??
      "Sesuai batas waktu kepatuhan AD negara desain sejak tanggal efektif DGCA AD."
  );
  const [regulatorySummary, setRegulatorySummary] = useState(
    record.form3902?.regulatorySummary ??
      `Mengadopsi ${record.foreignAdNumber} berdasarkan CASR Part 39 dan SI 39-01 untuk ${record.aircraftOrProduct}.`
  );

  // Layer 9 Publication states
  const slug = (record.form3902?.dgcaAdNumber ?? dgcaAdNumber)
    .replace(/^DGCA AD\s*/i, "")
    .trim();
  const [portalUrl, setPortalUrl] = useState(
    `https://hubud.dephub.go.id/dkppu/ad/${slug}`
  );
  const [livingFileRef, setLivingFileRef] = useState(
    `LF-DGCA-AD-${slug}.pdf`
  );

  // Determine which active infographic layer to spotlight
  const isSignedWaitingPublish =
    record.currentStep === 8 &&
    record.status === "Ditandatangani" &&
    Boolean(record.form3902?.signedAt);

  // LAYER 1: Pengumpulan AD Asing
  if (record.currentStep === 1 && record.status === "Pengumpulan") {
    return (
      <div
        key={`${record.id}-layer-1`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 1 · PENGUMPULAN AD ASING"
          actor="Program Manager"
          activeRole={activeRole}
          badge="SUMBER OTORITAS"
          icon={<Globe className="h-4 w-4" />}
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Identifikasi &amp; Pengumpulan Airworthiness Directive Negara Desain
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Program Manager memantau dan mengumpulkan AD asing terbaru dari 5 otoritas penerbangan sipil internasional sebelum didaftarkan ke IMSIS.
            </p>
          </div>

          {/* 5 Authority Infographic Source Tiles */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {AUTHORITIES.map((auth) => {
              const isSource = auth.code === record.authority;
              return (
                <div
                  key={auth.code}
                  className={`relative border p-3 transition-all duration-200 ${
                    isSource
                      ? "border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-100)]/75 -translate-y-0.5"
                      : "border-[var(--rule-hairline)] bg-[var(--paper-canvas)] opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono-code text-[13px] font-bold ${
                        isSource
                          ? "text-[var(--cobalt-700)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      {auth.code}
                    </span>
                    {isSource && (
                      <span className="animate-focus-ripple inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--cobalt-700)] text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                    {auth.country}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Collected Dossier Summary */}
          <div className="grid grid-cols-1 gap-3 border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-4 sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-medium uppercase text-[var(--ink-muted)]">
                Nomor AD Asing
              </div>
              <div className="mt-0.5 font-mono-code text-[14px] font-semibold text-[var(--ink-primary)]">
                {record.foreignAdNumber}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase text-[var(--ink-muted)]">
                Tipe Pesawat / Produk
              </div>
              <div className="mt-0.5 text-[13px] font-medium text-[var(--ink-primary)]">
                {record.aircraftOrProduct}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase text-[var(--ink-muted)]">
                Disiplin &amp; Tanggal Efektif
              </div>
              <div className="mt-0.5 font-mono-code text-[12.5px] text-[var(--ink-primary)]">
                {record.discipline} · {record.foreignEffectiveDate}
              </div>
            </div>
            <div className="border-t border-[var(--rule-hairline)] pt-2.5 sm:col-span-3">
              <div className="text-[11px] font-medium uppercase text-[var(--ink-muted)]">
                Subjek Teknis
              </div>
              <p className="mt-0.5 text-[13px] text-[var(--ink-primary)]">
                {record.subject}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Lanjut ke <strong>Layer 2</strong>: Admin mendaftarkan berkas ke IMSIS
            </span>
            <button
              type="button"
              onClick={() => {
                onInputToImsis(record.id);
                onNotify(
                  `Layer 1 selesai · ${record.foreignAdNumber} didaftarkan Admin ke IMSIS (Status: Diterima)`
                );
              }}
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <span>Kirim ke Admin · Input ke IMSIS</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LAYER 2: Input ke IMSIS
  if (record.currentStep === 2 && record.status === "Diterima") {
    return (
      <div
        key={`${record.id}-layer-2`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 2 · INPUT KE IMSIS"
          actor="Admin"
          activeRole={activeRole}
          badge="STATUS: DITERIMA"
          icon={<Database className="h-4 w-4" />}
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Registrasi Tiket IMSIS &amp; Sinkronisasi Pemantauan PM
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Admin mencatat metadata AD asing ke dalam sistem IMSIS sehingga Program Manager mulai melacak status <strong>Diterima</strong> secara real time.
            </p>
          </div>

          {/* Visual Registration Flow Card */}
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div className="border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-4">
              <div className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                DOKUMEN AD ASING
              </div>
              <div className="mt-1 font-mono-code text-[15px] font-semibold text-[var(--ink-primary)]">
                {record.foreignAdNumber}
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">
                {record.aircraftOrProduct}
              </div>
            </div>

            <div className="flex justify-center text-[var(--cobalt-700)]">
              <ArrowRight className="h-5 w-5 rotate-90 sm:rotate-0" />
            </div>

            <div className="border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-100)]/55 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-[11px] font-semibold text-[var(--cobalt-700)]">
                  TERCATAT DI IMSIS
                </span>
                <span className="animate-check-pop inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--cobalt-700)] text-white">
                  <Check className="h-3 w-3" />
                </span>
              </div>
              <div className="mt-1 font-mono-code text-[15px] font-bold text-[var(--ink-primary)]">
                {record.imsisTicket}
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">
                PM Pemantau: {record.programManager}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Lanjut ke <strong>Layer 3</strong>: Disposisi berjenjang dari Direktur
            </span>
            <button
              type="button"
              onClick={() => {
                onAdvanceDisposition(record.id);
                onNotify(
                  `Layer 2 selesai · Disposisi berjenjang dimulai dari Direktur (Status: Didisposisi)`
                );
              }}
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <span>Mulai Disposisi Berjenjang (Layer 3)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LAYER 3: Disposisi Berjenjang
  if (record.currentStep === 3 && record.status === "Didisposisi") {
    const completedHops = record.dispositionChain.filter((h) => h.completed).length;
    const nextHop = record.dispositionChain.find((h) => !h.completed);

    return (
      <div
        key={`${record.id}-layer-3`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 3 · DISPOSISI BERJENJANG"
          actor="Direktur -> Kasubdit -> Koordinator E&ET -> PM"
          activeRole={activeRole}
          badge={`${completedHops}/4 JENJANG`}
          icon={<Users className="h-4 w-4" />}
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Estafet Disposisi Struktural Menuju Program Manager
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Klik pejabat berikutnya pada jalur estafet di bawah atau tekan tombol teruskan hingga seluruh 4 jenjang selesai untuk membuka <strong>Form 39-01</strong>.
            </p>
          </div>

          {/* 4-Stage Visual Relay Infographic */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            {record.dispositionChain.map((hop, idx) => {
              const isNext = nextHop?.role === hop.role;
              return (
                <button
                  key={hop.role}
                  type="button"
                  disabled={!isNext}
                  onClick={() => {
                    if (!isNext) return;
                    onAdvanceDisposition(record.id);
                    onNotify(
                      idx === 3
                        ? `Disposisi selesai diterima PM · Membuka Layer 4 (Evaluasi Teknis ${record.discipline})`
                        : `Disposisi disetujui ${hop.role} -> diteruskan ke jenjang berikutnya`
                    );
                  }}
                  className={`relative flex flex-col justify-between border p-3.5 text-left transition-all duration-200 ${
                    hop.completed
                      ? "border-[#9FC9B3] bg-[#F2FAF6]"
                      : isNext
                      ? "border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-100)]/65 hover:-translate-y-0.5 cursor-pointer"
                      : "border-[var(--rule-hairline)] bg-[var(--paper-canvas)] opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-code text-[10.5px] font-semibold uppercase text-[var(--ink-muted)]">
                      Jenjang {idx + 1}
                    </span>
                    {hop.completed ? (
                      <span className="animate-check-pop inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1A5C41] text-white">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    ) : isNext ? (
                      <span className="animate-focus-ripple bg-[var(--cobalt-700)] px-1.5 py-0.5 font-mono-code text-[9px] font-semibold text-white">
                        KLIK
                      </span>
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-[var(--rule-strong)] bg-white" />
                    )}
                  </div>

                  <div className="mt-2.5">
                    <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                      {hop.role}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">
                      {hop.officer}
                    </div>
                  </div>

                  <div className="mt-2.5 border-t border-[var(--rule-hairline)] pt-2 font-mono-code text-[10.5px] text-[var(--ink-muted)]">
                    {hop.completed
                      ? hop.timestamp
                      : isNext
                      ? "Menunggu persetujuan"
                      : "Menunggu giliran"}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-secondary)]">
              {nextHop
                ? `Pejabat aktif sekarang: ${nextHop.role} (${nextHop.officer})`
                : "Seluruh jenjang disposisi lengkap"}
            </span>
            <button
              type="button"
              onClick={() => {
                onAdvanceDisposition(record.id);
                onNotify(
                  nextHop?.role === "PM"
                    ? `Disposisi tuntas · Membuka Layer 4 (Evaluasi Teknis Form 39-01)`
                    : `Disposisi diteruskan oleh ${nextHop?.role ?? "pejabat"}`
                );
              }}
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <span>
                {nextHop?.role === "PM"
                  ? "Terima di PM & Buka Layer 4 (Form 39-01)"
                  : `Setujui ${nextHop?.role ?? "Disposisi"} & Teruskan`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LAYER 4: Evaluasi Teknis (Form 39-01)
  if (record.currentStep === 4 && record.status === "Dalam evaluasi") {
    return (
      <div
        key={`${record.id}-layer-4`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 4 · EVALUASI TEKNIS"
          actor={`Spesialis Disiplin ${record.discipline}`}
          activeRole={activeRole}
          badge="FORM 39-01"
          icon={<ClipboardCheck className="h-4 w-4" />}
        />
        <form
          className="space-y-5 p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitForm3901(record.id, {
              formNumber:
                record.form3901?.formNumber ??
                `F39-01/DKPPU/2026/${suffix}`,
              specialistName:
                record.form3901?.specialistName ??
                `Spesialis ${record.discipline}`,
              discipline: record.discipline,
              affectedFleetIndonesia: fleetText,
              applicabilitySummary: applicabilityText,
              technicalEvaluation: evalText,
              complianceRecommendation: recText,
            });
            onNotify(
              `Form 39-01 selesai disusun · Membuka Layer 5 (Review & Gerbang Keputusan Diadopsi?)`
            );
          }}
        >
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Penugasan Disiplin Teknis &amp; Pengisian Form 39-01
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Spesialis sesuai bidang teknis mengkaji keterkaitan AD asing dengan populasi pesawat terdaftar di Indonesia (PK) pada <strong>Form 39-01</strong>.
            </p>
          </div>

          {/* 6-Discipline Visual Infographic Strip */}
          <div>
            <div className="mb-2 font-mono-code text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              6 Disiplin Teknis DKPPU (Disiplin Ditugaskan Disorot)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DISCIPLINES.map((disc) => {
                const isTarget = disc === record.discipline;
                return (
                  <div
                    key={disc}
                    className={`flex items-center justify-between border px-3 py-2 text-[12px] transition-all ${
                      isTarget
                        ? "border-2 border-[var(--cobalt-700)] bg-[var(--cobalt-100)] font-semibold text-[var(--cobalt-700)]"
                        : "border-[var(--rule-hairline)] bg-[var(--paper-canvas)] text-[var(--ink-muted)]"
                    }`}
                  >
                    <span>{disc}</span>
                    {isTarget && (
                      <span className="font-mono-code text-[10px] uppercase">
                        AKTIF
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Friendly Inline Form 39-01 */}
          <div className="grid grid-cols-1 gap-3.5 border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                Armada Terdampak pada Registrasi Indonesia (PK)
              </label>
              <input
                type="text"
                required
                value={fleetText}
                onChange={(e) => setFleetText(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-white px-3 py-2 text-[13px] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                Ringkasan Penerapan (Applicability)
              </label>
              <textarea
                rows={3}
                required
                value={applicabilityText}
                onChange={(e) => setApplicabilityText(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                Hasil Kajian Teknis Spesialis
              </label>
              <textarea
                rows={3}
                required
                value={evalText}
                onChange={(e) => setEvalText(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                Rekomendasi Kepatuhan
              </label>
              <input
                type="text"
                required
                value={recText}
                onChange={(e) => setRecText(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-white px-3 py-2 text-[13px] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Lanjut ke <strong>Layer 5</strong>: Review Form 39-01 &amp; Gerbang Keputusan
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <span>Kirim Form 39-01 ke Pemeriksaan (Layer 5)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    );
  }

  // LAYER 5: Pemeriksaan Hasil Evaluasi + Decision Fork "Diadopsi?"
  if (record.currentStep === 5 && record.status === "Diverifikasi") {
    return (
      <div
        key={`${record.id}-layer-5`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 5 · PEMERIKSAAN HASIL EVALUASI & KEPUTUSAN"
          actor="Spesialis · Review Form 39-01"
          activeRole={activeRole}
          badge="GERBANG KEPUTUSAN"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Verifikasi Form 39-01 &amp; Penentuan Cabang Alur (Diadopsi?)
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Pilih salah satu jalur keputusan di bawah. Alur infografis akan langsung mengikuti cabang <strong>Ya (Adopsi)</strong> atau <strong>Tidak (Ditutup di IMSIS)</strong>.
            </p>
          </div>

          {/* Verified Form 39-01 Preview Card */}
          {record.form3901 && (
            <div className="border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-4 text-[12.5px]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] pb-2">
                <span className="font-mono-code font-semibold text-[var(--cobalt-700)]">
                  {record.form3901.formNumber}
                </span>
                <span className="text-[var(--ink-muted)]">
                  Disusun oleh: {record.form3901.specialistName} ({record.form3901.discipline})
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[var(--ink-muted)]">
                    Armada Terdampak
                  </span>
                  <p className="mt-0.5 text-[var(--ink-primary)]">
                    {record.form3901.affectedFleetIndonesia}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase text-[var(--ink-muted)]">
                    Rekomendasi
                  </span>
                  <p className="mt-0.5 text-[var(--ink-primary)]">
                    {record.form3901.complianceRecommendation}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[var(--ink-secondary)]">
                {record.form3901.technicalEvaluation}
              </p>
            </div>
          )}

          {/* Reviewer Name */}
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
              Nama Pemeriksa / Verifikator Form 39-01
            </label>
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="w-full max-w-md border border-[var(--rule-strong)] bg-white px-3 py-1.5 text-[13px] outline-none focus:border-[var(--cobalt-700)]"
            />
          </div>

          {/* Visual Split Decision Diamond + 2 Interactive Branch Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-center">
              <div className="flex h-[58px] w-[156px] items-center justify-center bg-[var(--cobalt-700)] text-white [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]">
                <span className="text-[12.5px] font-semibold">Diadopsi?</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* YES BRANCH CARD */}
              <button
                type="button"
                onClick={() => {
                  onVerifyDecision(record.id, "ya", reviewerName);
                  onNotify(
                    `Keputusan: DIADOPSI (Ya) · Membuka Layer 6 (Penetapan Adopsi oleh Program Manager)`
                  );
                }}
                className="group flex flex-col justify-between border-2 border-[#1A5C41] bg-[#F2FAF6] p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:bg-[#E7F5EE] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="bg-[#1A5C41] px-2 py-0.5 font-mono-code text-[10.5px] font-semibold text-white">
                      CABANG YA
                    </span>
                    <CheckCircle2 className="h-5 w-5 text-[#1A5C41] transition-transform group-hover:scale-110" />
                  </div>
                  <h4 className="mt-2.5 text-[14.5px] font-semibold text-[var(--ink-primary)]">
                    Diadopsi · Lanjut Penerbitan DGCA AD
                  </h4>
                  <p className="mt-1 text-[12px] text-[var(--ink-secondary)]">
                    Teruskan ke Program Manager (Layer 6) untuk penetapan adopsi dan penyusunan konsep Form 39-02.
                  </p>
                </div>
                <div className="mt-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A5C41]">
                  <span>Pilih Jalur Adopsi (Layer 6)</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>

              {/* NO BRANCH CARD */}
              <div
                className={`flex flex-col justify-between border-2 p-4 transition-all duration-200 ${
                  showRejectInput
                    ? "border-[#4C5562] bg-[#ECEEF1]"
                    : "border-[var(--rule-strong)] bg-[#F7F8FA] hover:-translate-y-1 hover:border-[#4C5562]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="bg-[#4C5562] px-2 py-0.5 font-mono-code text-[10.5px] font-semibold text-white">
                      CABANG TIDAK
                    </span>
                    <XCircle className="h-5 w-5 text-[#4C5562]" />
                  </div>
                  <h4 className="mt-2.5 text-[14.5px] font-semibold text-[var(--ink-primary)]">
                    Tidak Diadopsi · Tutup di IMSIS
                  </h4>
                  <p className="mt-1 text-[12px] text-[var(--ink-secondary)]">
                    Hasil disampaikan Spesialis melalui kolom IMSIS. Status IMSIS otomatis ditutup tanpa Form 39-02.
                  </p>
                </div>

                {!showRejectInput ? (
                  <button
                    type="button"
                    onClick={() => setShowRejectInput(true)}
                    className="mt-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#4C5562] hover:underline cursor-pointer"
                  >
                    <span>Pilih Jalur Tidak Diadopsi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <div className="mt-3 space-y-2 border-t border-[#C8CDD5] pt-3">
                    <textarea
                      rows={2}
                      placeholder="Tuliskan alasan teknis untuk kolom IMSIS (mis. tidak ada populasi armada PK)..."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="w-full border border-[#A5ADB9] bg-white px-2.5 py-1.5 text-[12px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onVerifyDecision(
                          record.id,
                          "tidak",
                          reviewerName,
                          rejectReason.trim() ||
                            "Tidak terdapat pesawat terdampak pada registrasi sipil Indonesia (PK). Status IMSIS ditutup."
                        );
                        onNotify(
                          `Keputusan: TIDAK DIADOPSI · Penjelasan dicatat pada kolom IMSIS (Status: Ditutup)`
                        );
                      }}
                      className="w-full bg-[#4C5562] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#3A424D] cursor-pointer"
                    >
                      Konfirmasi Tutup Tiket IMSIS
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // TERMINAL BRANCH: Tidak Diadopsi (Status IMSIS: Ditutup)
  if (record.status === "Ditutup") {
    return (
      <div
        key={`${record.id}-closed`}
        className="animate-layer-enter overflow-hidden border-2 border-[#4C5562] bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#4C5562] px-5 py-3 text-white">
          <div className="flex items-center gap-2 font-mono-code text-[11.5px] font-semibold tracking-wider">
            <XCircle className="h-4 w-4" />
            <span>CABANG AKHIR · TIDAK DIADOPSI (STATUS IMSIS: DITUTUP)</span>
          </div>
          <span className="font-mono-code text-[11px] opacity-90">
            Berhenti di Tahap 5
          </span>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-[13px] text-[var(--ink-secondary)]">
            Berdasarkan review Form 39-01, AD asing{" "}
            <strong className="font-mono-code text-[var(--ink-primary)]">
              {record.foreignAdNumber}
            </strong>{" "}
            diputuskan <strong>tidak diadopsi</strong>. Proses penyusunan Form 39-02 (Tahap 6–9) tidak dijalankan.
          </p>

          <div className="border border-[#C8CDD5] bg-[#ECEEF1] p-4">
            <div className="font-mono-code text-[11px] font-semibold uppercase text-[#4C5562]">
              Catatan Spesialis pada Kolom IMSIS
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-primary)]">
              {record.form3901?.notAdoptedReasonImsis}
            </p>
            {record.form3901?.reviewedBy && (
              <p className="mt-2 font-mono-code text-[11px] text-[var(--ink-muted)]">
                Diverifikasi oleh {record.form3901.reviewedBy} · {record.form3901.reviewedAt}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rule-hairline)] pt-4">
            <button
              type="button"
              onClick={() => onOpenDocumentPreview(record.id)}
              className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Lihat Arsip Form 39-01</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemoRecord(record.id);
                onNotify(`Simulasi ${record.foreignAdNumber} diulang dari Layer 1`);
              }}
              className="inline-flex items-center gap-1.5 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi Simulasi dari Layer 1</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LAYER 6: Penetapan Adopsi
  if (record.currentStep === 6 && record.status === "Diadopsi") {
    return (
      <div
        key={`${record.id}-layer-6`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 6 · PENETAPAN ADOPSI"
          actor={`Program Manager (${record.programManager})`}
          activeRole={activeRole}
          badge="STATUS: DIADOPSI"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Pengesahan Keputusan Adopsi oleh Program Manager
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Program Manager menetapkan hasil evaluasi Spesialis untuk diterbitkan menjadi DGCA Airworthiness Directive melalui penyusunan <strong>Form 39-02</strong> oleh Admin.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 border border-[#B6D9C7] bg-[#F2FAF6] p-4 sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-medium uppercase text-[#1A5C41]">
                Dasar Evaluasi
              </div>
              <div className="mt-0.5 font-mono-code text-[13px] font-semibold text-[var(--ink-primary)]">
                {record.form3901?.formNumber ?? "Form 39-01"}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase text-[#1A5C41]">
                Verifikator Tahap 5
              </div>
              <div className="mt-0.5 text-[13px] font-medium text-[var(--ink-primary)]">
                {record.form3901?.reviewedBy ?? "Spesialis Verifikator"}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase text-[#1A5C41]">
                Armada Terdampak
              </div>
              <div className="mt-0.5 text-[12.5px] text-[var(--ink-primary)]">
                {record.form3901?.affectedFleetIndonesia ?? "Registrasi PK"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Lanjut ke <strong>Layer 7</strong>: Admin menyusun konsep DGCA AD (Form 39-02)
            </span>
            <button
              type="button"
              onClick={() => {
                onConfirmAdoption(record.id);
                onNotify(
                  `Penetapan adopsi disahkan PM · Membuka Layer 7 (Penyusunan Konsep Form 39-02)`
                );
              }}
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <span>Tetapkan Adopsi &amp; Susun Form 39-02 (Layer 7)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LAYER 7: Penyusunan DGCA AD (Form 39-02 with live mini preview!)
  if (record.currentStep === 7 && record.status === "Konsep AD") {
    return (
      <div
        key={`${record.id}-layer-7`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 7 · PENYUSUNAN DGCA AD"
          actor="Admin · Form 39-02"
          activeRole={activeRole}
          badge="STATUS: KONSEP AD"
          icon={<FileText className="h-4 w-4" />}
        />
        <form
          className="space-y-5 p-5 sm:p-6"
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
            onNotify(
              `Konsep ${dgcaAdNumber} (Form 39-02) dikirim ke Direktur · Membuka Layer 8 (Penandatanganan)`
            );
          }}
        >
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Penyusunan Konsep Naskah DGCA AD pada Form 39-02
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Ubah rincian naskah di sisi kiri dan lihat pratinjau langsung lembar <strong>Form 39-02</strong> di sisi kanan sebelum diajukan ke Direktur.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left inputs */}
            <div className="space-y-3 lg:col-span-7">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                    Nomor DGCA AD
                  </label>
                  <input
                    type="text"
                    required
                    value={dgcaAdNumber}
                    onChange={(e) => setDgcaAdNumber(e.target.value)}
                    className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                    Tanggal Berlaku
                  </label>
                  <input
                    type="date"
                    required
                    value={effectiveDate}
                    onChange={(e) => setEffectiveDate(e.target.value)}
                    className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] outline-none focus:border-[var(--cobalt-700)]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                  Batas Waktu Kepatuhan (Compliance Time)
                </label>
                <input
                  type="text"
                  required
                  value={complianceWindow}
                  onChange={(e) => setComplianceWindow(e.target.value)}
                  className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                  Ringkasan Ketentuan Adopsi
                </label>
                <textarea
                  rows={3}
                  required
                  value={regulatorySummary}
                  onChange={(e) => setRegulatorySummary(e.target.value)}
                  className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
                />
              </div>
            </div>

            {/* Right Live Mini Form 39-02 Preview */}
            <div className="border border-[var(--rule-strong)] bg-[var(--paper-canvas)] p-4 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[var(--ink-primary)] pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
                  DKPPU · DGCA INDONESIA
                </span>
                <span className="border border-[var(--ink-primary)] px-1.5 py-0.5 font-mono-code text-[10px] font-bold">
                  FORM 39-02
                </span>
              </div>
              <div className="mt-3 font-mono-code text-[14px] font-bold text-[var(--cobalt-700)]">
                {dgcaAdNumber}
              </div>
              <div className="mt-1 font-mono-code text-[11px] text-[var(--ink-muted)]">
                Ref: {record.foreignAdNumber} · Efektif {effectiveDate}
              </div>
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-[var(--ink-primary)]">
                {regulatorySummary}
              </p>
              <div className="mt-3 border-t border-[var(--rule-hairline)] pt-2 text-[11px] text-[var(--ink-secondary)]">
                <strong>Kepatuhan:</strong> {complianceWindow}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Lanjut ke <strong>Layer 8</strong>: Penandatanganan Form 39-02 oleh Direktur
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <span>Kirim Konsep ke Direktur (Layer 8)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    );
  }

  // LAYER 8: Penandatanganan Direktur (if awaiting signature)
  if (record.currentStep === 8 && !isSignedWaitingPublish) {
    return (
      <div
        key={`${record.id}-layer-8`}
        className="layer-card-active animate-layer-enter overflow-hidden"
      >
        <LayerBanner
          stepLabel="LAYER 8 · PENANDATANGANAN"
          actor="Direktur · Terbitkan Form 39-02"
          activeRole={activeRole}
          badge="PENGESAHAN DIREKTUR"
          icon={<PenTool className="h-4 w-4" />}
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
              Pengesahan &amp; Penandatanganan Form 39-02 oleh Direktur DKPPU
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Setelah ditandatangani, status IMSIS berubah menjadi <strong>Ditandatangani</strong> dan dokumen siap dipublikasikan ke Situs DGCA serta Living File pada Layer 9.
            </p>
          </div>

          <div className="border border-[var(--rule-strong)] bg-[var(--paper-canvas)] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="font-mono-code text-[16px] font-bold text-[var(--ink-primary)]">
                {record.form3902?.dgcaAdNumber}
              </div>
              <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                Adopsi {record.foreignAdNumber}
              </span>
            </div>
            <p className="mt-2 text-[12.5px] text-[var(--ink-secondary)]">
              {record.form3902?.regulatorySummary}
            </p>
            <div className="mt-3 border-t border-[var(--rule-hairline)] pt-2.5 text-[12px] text-[var(--ink-primary)]">
              Penandatangan: <strong>Dr. M. Lukman Hakim</strong> (Direktur DKPPU)
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Lanjut ke <strong>Layer 9</strong>: Publikasi, Living File &amp; Notifikasi IMSIS
            </span>
            <button
              type="button"
              onClick={() => {
                onSignForm3902(record.id);
                onNotify(
                  `Form 39-02 ditandatangani Direktur · Membuka Layer 9 (Publikasi & Unggah IMSIS)`
                );
              }}
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <PenTool className="h-4 w-4" />
              <span>Tandatangani &amp; Terbitkan Form 39-02</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LAYER 9 (Pending Publication): Publikasi dan unggah ke IMSIS (Dashed SOP confirmation!)
  if (isSignedWaitingPublish) {
    return (
      <div
        key={`${record.id}-layer-9-pending`}
        className="sop-dashed animate-layer-enter overflow-hidden bg-white shadow-[0_10px_28px_-12px_rgba(20,24,31,0.14)]"
      >
        <LayerBanner
          stepLabel="LAYER 9 · PUBLIKASI & UNGGAH KE IMSIS"
          actor="Admin (konfirmasi)"
          activeRole={activeRole}
          badge="PERLU KONFIRMASI SOP"
          icon={<Send className="h-4 w-4" />}
          dashedNotice
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div className="sop-dashed flex items-start gap-2.5 bg-[var(--paper-canvas)] p-3 text-[12px] text-[var(--ink-secondary)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ochre-700)]" />
            <span>
              <strong>Catatan Draf SOP (garis putus-putus):</strong> Pelaksana untuk publikasi situs DGCA, pembaruan living file, unggah IMSIS, dan pengiriman notifikasi tembusan masih perlu dikonfirmasi final.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                Tautan Portal Situs DGCA
              </label>
              <input
                type="text"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-[var(--ink-secondary)]">
                Kode Arsip Living File
              </label>
              <input
                type="text"
                value={livingFileRef}
                onChange={(e) => setLivingFileRef(e.target.value)}
                className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>
          </div>

          {/* Target Distribution Preview */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <DistChannelCard
              title="1. Situs DGCA"
              detail="Publikasi PDF resmi ke portal publik"
            />
            <DistChannelCard
              title="2. Living File"
              detail="Pembaruan indeks arsip AD nasional"
            />
            <DistChannelCard
              title="3. Notifikasi IMSIS"
              detail="Tembusan ke Spesialis & PM beserta tautan"
              dashed
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-4">
            <span className="text-[12px] text-[var(--ink-muted)]">
              Status akhir IMSIS akan berubah menjadi{" "}
              <strong className="text-[var(--cobalt-700)]">Diterbitkan</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                onPublishToImsis(record.id, portalUrl, livingFileRef);
                onNotify(
                  `${record.form3902?.dgcaAdNumber ?? record.foreignAdNumber} resmi DITERBITKAN · Notifikasi IMSIS terkirim ke Spesialis & PM`
                );
              }}
              className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[var(--cobalt-800)] cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>Publikasikan &amp; Kirim Notifikasi IMSIS</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // FINAL PUBLISHED STATE: Status akhir Diterbitkan + Notifikasi AD terbit
  return (
    <div
      key={`${record.id}-published`}
      className="animate-layer-enter overflow-hidden border-2 border-[var(--cobalt-700)] bg-white shadow-[0_12px_30px_-14px_rgba(23,75,135,0.22)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--cobalt-700)] px-5 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <span className="animate-check-pop inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[var(--cobalt-700)]">
            <Check className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <div>
            <div className="font-mono-code text-[10.5px] font-semibold uppercase tracking-wider text-white/80">
              STATUS AKHIR · AD TERBIT DAN ADA DI IMSIS
            </div>
            <div className="font-mono-code text-[16px] font-bold">
              {record.form3902?.dgcaAdNumber ?? record.foreignAdNumber}
            </div>
          </div>
        </div>
        <span className="border border-white/40 bg-white/10 px-2.5 py-1 font-mono-code text-[11px] font-semibold">
          TAHAP 9/9 SELESAI
        </span>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="border border-[var(--cobalt-700)]/30 bg-[var(--cobalt-100)]/45 p-3.5">
            <div className="font-mono-code text-[10.5px] font-semibold text-[var(--cobalt-700)]">
              SITUS DGCA
            </div>
            <div className="mt-1 truncate font-mono-code text-[12px] text-[var(--ink-primary)]">
              {record.publication?.dgcaPortalUrl}
            </div>
          </div>
          <div className="border border-[var(--cobalt-700)]/30 bg-[var(--cobalt-100)]/45 p-3.5">
            <div className="font-mono-code text-[10.5px] font-semibold text-[var(--cobalt-700)]">
              LIVING FILE
            </div>
            <div className="mt-1 font-mono-code text-[12px] text-[var(--ink-primary)]">
              {record.publication?.livingFileRef}
            </div>
          </div>
          <div className="sop-dashed bg-[#F2FAF6] p-3.5">
            <div className="flex items-center justify-between font-mono-code text-[10.5px] font-semibold text-[#1A5C41]">
              <span className="inline-flex items-center gap-1">
                <Bell className="h-3 w-3" /> NOTIFIKASI TERKIRIM
              </span>
              <Check className="h-3.5 w-3.5" />
            </div>
            <div className="mt-1 text-[11.5px] text-[var(--ink-primary)]">
              {record.publication?.notifiedParties.join(" · ")}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--rule-hairline)] pt-4">
          <button
            type="button"
            onClick={() => onOpenDocumentPreview(record.id)}
            className="inline-flex items-center gap-2 bg-[var(--cobalt-700)] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
          >
            <FileCheck2 className="h-4 w-4" />
            <span>Buka Lembar Cetak Form 39-01 &amp; 39-02</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              onResetDemoRecord(record.id);
              onNotify(`Simulasi ${record.foreignAdNumber} diulang dari Layer 1`);
            }}
            className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi dari Layer 1</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function LayerBanner({
  stepLabel,
  actor,
  activeRole,
  badge,
  icon,
  dashedNotice,
}: {
  stepLabel: string;
  actor: string;
  activeRole: ActorRole;
  badge: string;
  icon: React.ReactNode;
  dashedNotice?: boolean;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 ${
        dashedNotice
          ? "border-dashed border-[var(--rule-dashed)] bg-[var(--paper-subtle)]"
          : "border-[var(--rule-hairline)] bg-[var(--cobalt-100)]/60"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center bg-[var(--cobalt-700)] text-white">
          {icon}
        </span>
        <div>
          <div className="font-mono-code text-[11px] font-semibold tracking-wider text-[var(--cobalt-700)]">
            {stepLabel}
          </div>
          <div className="text-[12px] text-[var(--ink-secondary)]">
            Pelaksana: <strong className="text-[var(--ink-primary)]">{actor}</strong> · Peran Anda: {activeRole}
          </div>
        </div>
      </div>
      <span className="border border-[var(--cobalt-700)] bg-white px-2.5 py-0.5 font-mono-code text-[10.5px] font-semibold text-[var(--cobalt-700)]">
        {badge}
      </span>
    </div>
  );
}

function DistChannelCard({
  title,
  detail,
  dashed,
}: {
  title: string;
  detail: string;
  dashed?: boolean;
}) {
  return (
    <div
      className={`p-3 ${
        dashed
          ? "sop-dashed bg-[var(--paper-canvas)]"
          : "border border-[var(--rule-hairline)] bg-[var(--paper-canvas)]"
      }`}
    >
      <div className="text-[12px] font-semibold text-[var(--ink-primary)]">
        {title}
      </div>
      <p className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">
        {detail}
      </p>
    </div>
  );
}
