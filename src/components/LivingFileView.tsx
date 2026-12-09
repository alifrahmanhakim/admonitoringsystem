"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { REGULATORY_META } from "@/lib/sop-data";
import { getStatusToken } from "@/lib/status-styles";
import type { AdRecord } from "@/lib/sop-types";
import { AiRecommendationDeck } from "./AiRecommendationDeck";

interface LivingFileViewProps {
  records: AdRecord[];
  initialRecordId?: string;
}

export function LivingFileView({ records, initialRecordId }: LivingFileViewProps) {
  const recordsWithForms = records.filter((r) => r.form3901 || r.form3902);
  const [selectedId, setSelectedId] = useState<string>(
    initialRecordId ??
      records.find((r) => r.status === "Published")?.id ??
      recordsWithForms[0]?.id ??
      records[0]?.id
  );
  const [docType, setDocType] = useState<"39-02" | "39-01">("39-02");

  const activeRecord =
    records.find((r) => r.id === selectedId) ?? recordsWithForms[0] ?? records[0];

  const publishedList = records.filter((r) => r.status === "Published");
  const closedList = records.filter((r) => r.status === "Closed");
  const inProgressWithForm = records.filter(
    (r) =>
      r.status !== "Published" &&
      r.status !== "Closed" &&
      (r.form3901 || r.form3902)
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
      {/* Left Living File Index (4 cols) */}
      <aside className="no-print hairline-card lg:col-span-4">
        <div className="border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-4 py-3.5">
          <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
            DGCA AD Living File &amp; Form Archives
          </h2>
          <p className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">
            Select a dossier to inspect Form 39-01 or Form 39-02 documents
          </p>
        </div>

        <div className="divide-y divide-[var(--rule-hairline)]">
          <FileGroup
            title={`Published ADs in Living File (${publishedList.length})`}
            records={publishedList}
            selectedId={activeRecord?.id}
            onSelect={(id) => {
              setSelectedId(id);
              setDocType("39-02");
            }}
          />
          <FileGroup
            title={`In Evaluation / Drafting (${inProgressWithForm.length})`}
            records={inProgressWithForm}
            selectedId={activeRecord?.id}
            onSelect={(id) => {
              setSelectedId(id);
              const target = records.find((r) => r.id === id);
              setDocType(target?.form3902 ? "39-02" : "39-01");
            }}
          />
          <FileGroup
            title={`Not Adopted · Closed (${closedList.length})`}
            records={closedList}
            selectedId={activeRecord?.id}
            onSelect={(id) => {
              setSelectedId(id);
              setDocType("39-01");
            }}
          />
        </div>
      </aside>

      {/* Right Official Document Preview Sheet (8 cols) */}
      <section className="space-y-3 lg:col-span-8">
        {activeRecord && (
          <AiRecommendationDeck
            record={activeRecord}
            context="living-file"
            compact
          />
        )}

        {/* Toolbar */}
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 border border-[var(--rule-hairline)] bg-[var(--paper-sheet)] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDocType("39-02")}
              className={`border px-3 py-1 text-[12px] font-medium cursor-pointer ${
                docType === "39-02"
                  ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                  : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
              }`}
            >
              Form 39-02 · DGCA AD
            </button>
            <button
              type="button"
              onClick={() => setDocType("39-01")}
              className={`border px-3 py-1 text-[12px] font-medium cursor-pointer ${
                docType === "39-01"
                  ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                  : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
              }`}
            >
              Form 39-01 · Technical Evaluation
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] bg-white px-3 py-1 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        {/* Printable Archival Regulatory Document Sheet */}
        {activeRecord && (
          <article className="border border-[var(--rule-strong)] bg-white p-6 sm:p-9">
            {/* Ministry Letterhead */}
            <header className="border-b-2 border-[var(--ink-primary)] pb-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                    Republic of Indonesia · Ministry of Transportation
                  </p>
                  <h3 className="mt-0.5 text-[15px] font-bold uppercase tracking-tight text-[var(--ink-primary)]">
                    {REGULATORY_META.directorate}
                  </h3>
                  <p className="mt-0.5 font-mono-code text-[11px] text-[var(--ink-muted)]">
                    Legal Basis: {REGULATORY_META.legalBasis}
                  </p>
                </div>
                <div className="border border-[var(--ink-primary)] px-3 py-1.5 text-right font-mono-code">
                  <div className="text-[10px] uppercase text-[var(--ink-muted)]">
                    Standard Form
                  </div>
                  <div className="text-[13px] font-bold text-[var(--ink-primary)]">
                    DGCA FORM {docType}
                  </div>
                </div>
              </div>
            </header>

            {docType === "39-02" ? (
              activeRecord.form3902 ? (
                <div className="mt-6 space-y-5 text-[13px]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
                    <div>
                      <p className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">
                        Airworthiness Directive (Adopsi AD Asing)
                      </p>
                      <h4 className="mt-0.5 font-mono-code text-[20px] font-bold text-[var(--ink-primary)]">
                        {activeRecord.form3902.dgcaAdNumber}
                      </h4>
                    </div>
                    <span
                      className={`border px-2.5 py-0.5 text-[11.5px] font-semibold ${
                        getStatusToken(activeRecord.status).bg
                      } ${getStatusToken(activeRecord.status).text} ${
                        getStatusToken(activeRecord.status).border
                      }`}
                    >
                      {activeRecord.status}
                    </span>
                  </div>

                  <table className="w-full border-collapse border border-[var(--rule-strong)] text-[12.5px]">
                    <tbody>
                      <DocRow
                        label="Referensi AD Negara Desain"
                        value={`${activeRecord.foreignAdNumber} (${activeRecord.authority})`}
                        mono
                      />
                      <DocRow
                        label="Nomor Tiket IMSIS"
                        value={activeRecord.imsisTicket}
                        mono
                      />
                      <DocRow
                        label="Pesawat / Mesin / Produk"
                        value={activeRecord.aircraftOrProduct}
                      />
                      <DocRow
                        label="Disiplin Teknis"
                        value={activeRecord.discipline}
                      />
                      <DocRow
                        label="Tanggal Berlaku DGCA AD"
                        value={activeRecord.form3902.effectiveDate}
                        mono
                      />
                      <DocRow
                        label="Batas Waktu Kepatuhan"
                        value={activeRecord.form3902.complianceWindow}
                      />
                    </tbody>
                  </table>

                  <div>
                    <h5 className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Perihal / Subjek
                    </h5>
                    <p className="mt-1 leading-relaxed text-[var(--ink-primary)]">
                      {activeRecord.subject}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Ketentuan Adopsi &amp; Tindakan Wajib
                    </h5>
                    <p className="mt-1 leading-relaxed text-[var(--ink-primary)]">
                      {activeRecord.form3902.regulatorySummary}
                    </p>
                  </div>

                  {activeRecord.publication && (
                    <div className="border border-[var(--cobalt-700)] bg-[var(--cobalt-100)]/60 p-3.5 text-[12px]">
                      <div className="font-mono-code text-[11px] font-semibold text-[var(--cobalt-700)]">
                        TERCATAT PADA LIVING FILE &amp; PORTAL DGCA
                      </div>
                      <div className="mt-1 font-mono-code text-[var(--ink-primary)]">
                        Living File: {activeRecord.publication.livingFileRef} · Portal:{" "}
                        {activeRecord.publication.dgcaPortalUrl}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-6 border-t border-[var(--rule-hairline)] pt-5 text-[12px]">
                    <div>
                      <p className="text-[var(--ink-muted)]">Disusun oleh (Admin · Tahap 7)</p>
                      <p className="mt-6 font-semibold text-[var(--ink-primary)]">
                        {activeRecord.form3902.draftedBy}
                      </p>
                      <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                        {activeRecord.form3902.draftedAt}
                      </p>
                    </div>
                    <div>
                      <p className="text-[var(--ink-muted)]">
                        Disahkan &amp; Diterbitkan oleh (Direktur · Tahap 8)
                      </p>
                      <p className="mt-6 font-semibold text-[var(--ink-primary)]">
                        {activeRecord.form3902.signedBy ?? "Menunggu penandatanganan"}
                      </p>
                      <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                        {activeRecord.form3902.signedAt ?? "Belum ditandatangani"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[13px] text-[var(--ink-muted)]">
                  Form 39-02 belum diterbitkan untuk berkas{" "}
                  <strong className="font-mono-code text-[var(--ink-primary)]">
                    {activeRecord.foreignAdNumber}
                  </strong>
                  . Beralih ke <strong>Form 39-01</strong> untuk melihat catatan evaluasi teknis.
                </div>
              )
            ) : activeRecord.form3901 ? (
              <div className="mt-6 space-y-5 text-[13px]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
                  <div>
                    <p className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">
                      Lembar Evaluasi Teknis AD Asing
                    </p>
                    <h4 className="mt-0.5 font-mono-code text-[18px] font-bold text-[var(--ink-primary)]">
                      {activeRecord.form3901.formNumber}
                    </h4>
                  </div>
                  <span className="border border-[var(--rule-strong)] bg-[var(--paper-canvas)] px-2.5 py-0.5 font-mono-code text-[11.5px] font-semibold">
                    Keputusan:{" "}
                    {activeRecord.form3901.decision === "ya"
                      ? "DIADOPSI"
                      : activeRecord.form3901.decision === "tidak"
                      ? "TIDAK DIADOPSI"
                      : "DALAM EVALUASI"}
                  </span>
                </div>

                <table className="w-full border-collapse border border-[var(--rule-strong)] text-[12.5px]">
                  <tbody>
                    <DocRow
                      label="AD Asing Dievaluasi"
                      value={`${activeRecord.foreignAdNumber} (${activeRecord.authority})`}
                      mono
                    />
                    <DocRow
                      label="Pesawat / Produk"
                      value={activeRecord.aircraftOrProduct}
                    />
                    <DocRow
                      label="Disiplin Teknis"
                      value={activeRecord.form3901.discipline}
                    />
                    <DocRow
                      label="Armada Registrasi Indonesia"
                      value={activeRecord.form3901.affectedFleetIndonesia}
                    />
                  </tbody>
                </table>

                <div>
                  <h5 className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Ringkasan Penerapan (Applicability)
                  </h5>
                  <p className="mt-1 leading-relaxed text-[var(--ink-primary)]">
                    {activeRecord.form3901.applicabilitySummary}
                  </p>
                </div>

                <div>
                  <h5 className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Kajian Teknis Spesialis
                  </h5>
                  <p className="mt-1 leading-relaxed text-[var(--ink-primary)]">
                    {activeRecord.form3901.technicalEvaluation}
                  </p>
                </div>

                <div>
                  <h5 className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Rekomendasi
                  </h5>
                  <p className="mt-1 leading-relaxed text-[var(--ink-primary)]">
                    {activeRecord.form3901.complianceRecommendation}
                  </p>
                </div>

                {activeRecord.form3901.notAdoptedReasonImsis && (
                  <div className="border border-[#C8CDD5] bg-[#ECEEF1] p-3.5 text-[12.5px]">
                    <div className="font-mono-code text-[11px] font-semibold uppercase text-[#4C5562]">
                      Catatan Kolom IMSIS (Status: Ditutup)
                    </div>
                    <p className="mt-1 text-[var(--ink-primary)]">
                      {activeRecord.form3901.notAdoptedReasonImsis}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6 border-t border-[var(--rule-hairline)] pt-5 text-[12px]">
                  <div>
                    <p className="text-[var(--ink-muted)]">
                      Evaluasi Teknis (Spesialis · Tahap 4)
                    </p>
                    <p className="mt-6 font-semibold text-[var(--ink-primary)]">
                      {activeRecord.form3901.specialistName}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Disiplin {activeRecord.form3901.discipline}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--ink-muted)]">
                      Pemeriksaan Hasil Evaluasi (Tahap 5)
                    </p>
                    <p className="mt-6 font-semibold text-[var(--ink-primary)]">
                      {activeRecord.form3901.reviewedBy ?? "Menunggu review"}
                    </p>
                    <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                      {activeRecord.form3901.reviewedAt ?? "Belum diverifikasi"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-[13px] text-[var(--ink-muted)]">
                Form 39-01 belum dibuat untuk berkas ini.
              </div>
            )}
          </article>
        )}
      </section>
    </div>
  );
}

function FileGroup({
  title,
  records,
  selectedId,
  onSelect,
}: {
  title: string;
  records: AdRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="bg-[var(--paper-canvas)] px-4 py-2 font-mono-code text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
        {title}
      </div>
      {records.length === 0 ? (
        <p className="px-4 py-3 text-[12px] text-[var(--ink-muted)]">
          No documents yet.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--rule-hairline)]">
          {records.map((rec) => {
            const active = rec.id === selectedId;
            return (
              <li key={rec.id}>
                <button
                  type="button"
                  onClick={() => onSelect(rec.id)}
                  className={`flex w-full items-start justify-between gap-2 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--cobalt-100)]/65"
                      : "bg-white hover:bg-[var(--paper-hover)]"
                  }`}
                >
                  <div>
                    <div className="font-mono-code text-[12px] font-semibold text-[var(--ink-primary)]">
                      {rec.form3902?.dgcaAdNumber ?? rec.foreignAdNumber}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">
                      {rec.aircraftOrProduct}
                    </div>
                    <div className="font-mono-code text-[10.5px] text-[var(--ink-muted)]">
                      Ref: {rec.foreignAdNumber} · {rec.discipline}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-code text-[10.5px] text-[var(--ink-muted)]">
                    {rec.form3902 ? "39-02" : "39-01"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function DocRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <tr className="border-b border-[var(--rule-hairline)]">
      <th className="w-[34%] border-r border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-3 py-2 text-left text-[11.5px] font-semibold text-[var(--ink-secondary)]">
        {label}
      </th>
      <td
        className={`px-3 py-2 text-[var(--ink-primary)] ${
          mono ? "font-mono-code" : ""
        }`}
      >
        {value}
      </td>
    </tr>
  );
}
