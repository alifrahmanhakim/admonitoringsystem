"use client";

import { useMemo, useState } from "react";
import { Printer, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { AUTHORITIES, DISCIPLINES, REGULATORY_META } from "@/lib/sop-data";
import { getStatusToken } from "@/lib/status-styles";
import type {
  AdRecord,
  ForeignAuthority,
  TechnicalDiscipline,
} from "@/lib/sop-types";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [formTypeFilter, setFormTypeFilter] = useState<"ALL" | "39-02" | "39-01">("ALL");
  const [authorityFilter, setAuthorityFilter] = useState<ForeignAuthority | "ALL">("ALL");
  const [disciplineFilter, setDisciplineFilter] = useState<TechnicalDiscipline | "ALL">("ALL");
  const [statusGroupFilter, setStatusGroupFilter] = useState<"ALL" | "Published" | "In Progress" | "Closed">("ALL");

  const activeFilterCount =
    (formTypeFilter !== "ALL" ? 1 : 0) +
    (authorityFilter !== "ALL" ? 1 : 0) +
    (disciplineFilter !== "ALL" ? 1 : 0) +
    (statusGroupFilter !== "ALL" ? 1 : 0);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (formTypeFilter === "39-02" && !r.form3902) return false;
      if (formTypeFilter === "39-01" && !r.form3901) return false;
      if (authorityFilter !== "ALL" && r.authority !== authorityFilter) return false;
      if (disciplineFilter !== "ALL" && r.discipline !== disciplineFilter) return false;
      if (statusGroupFilter === "Published" && r.status !== "Published") return false;
      if (statusGroupFilter === "Closed" && r.status !== "Closed") return false;
      if (
        statusGroupFilter === "In Progress" &&
        (r.status === "Published" || r.status === "Closed")
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.foreignAdNumber.toLowerCase().includes(q) ||
        r.aircraftOrProduct.toLowerCase().includes(q) ||
        r.discipline.toLowerCase().includes(q) ||
        (r.form3902?.dgcaAdNumber.toLowerCase().includes(q) ?? false) ||
        (r.form3901?.formNumber.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    records,
    searchQuery,
    formTypeFilter,
    authorityFilter,
    disciplineFilter,
    statusGroupFilter,
  ]);

  const activeRecord =
    records.find((r) => r.id === selectedId) ?? recordsWithForms[0] ?? records[0];

  const publishedList = filteredRecords.filter((r) => r.status === "Published");
  const closedList = filteredRecords.filter((r) => r.status === "Closed");
  const inProgressWithForm = filteredRecords.filter(
    (r) =>
      r.status !== "Published" &&
      r.status !== "Closed" &&
      (r.form3901 || r.form3902)
  );

  function resetAllFilters() {
    setFormTypeFilter("ALL");
    setAuthorityFilter("ALL");
    setDisciplineFilter("ALL");
    setStatusGroupFilter("ALL");
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
      {/* Left Living File Index (4 cols) */}
      <aside className="no-print hairline-card lg:col-span-4">
        <div className="border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-4 py-3.5 space-y-2.5">
          <div>
            <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              DGCA AD Living File &amp; Form Archives
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">
              Select a dossier to inspect Form 39-01 or Form 39-02 documents
            </p>
          </div>

          {/* Search & Filter Pop-up Trigger */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AD, aircraft, Form 39-01/02..."
                className="w-full border border-[var(--rule-strong)] bg-white py-1.5 pr-7 pl-8 text-[12px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFilterModalOpen(true)}
              className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer ${
                activeFilterCount > 0
                  ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                  : "border-[var(--rule-strong)] bg-white text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="bg-[var(--cobalt-700)] px-1.5 py-0.2 font-mono-code text-[10px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
              <span className="text-[var(--ink-muted)]">
                Showing {filteredRecords.length} of {records.length} dossiers
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 font-medium text-[var(--cobalt-700)] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset filters</span>
              </button>
            </div>
          )}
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

      {/* Pop-up Filter Modal */}
      {filterModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#14181F]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="living-file-filter-title"
        >
          <div className="animate-layer-enter w-full max-w-lg border border-[var(--rule-strong)] bg-[var(--paper-sheet)] shadow-[0_20px_48px_-12px_rgba(20,24,31,0.28)]">
            <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-5 py-3.5">
              <div>
                <p className="font-mono-code text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Living File &amp; Form Archives
                </p>
                <h3
                  id="living-file-filter-title"
                  className="text-[15px] font-semibold text-[var(--ink-primary)]"
                >
                  Filter Documents by Type, Authority &amp; Status
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                aria-label="Close filter dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-[12.5px]">
              {/* Form Type */}
              <div>
                <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  Document / Form Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "ALL", label: "All Forms" },
                      { id: "39-02", label: "Form 39-02 (AD)" },
                      { id: "39-01", label: "Form 39-01 (Eval)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormTypeFilter(opt.id)}
                      className={`border px-2.5 py-2 text-[12px] font-medium cursor-pointer ${
                        formTypeFilter === opt.id
                          ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                          : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Group */}
              <div>
                <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  Archive Status
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(["ALL", "Published", "In Progress", "Closed"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusGroupFilter(st)}
                        className={`border px-2 py-1.5 text-[12px] font-medium cursor-pointer ${
                          statusGroupFilter === st
                            ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                            : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                        }`}
                      >
                        {st === "ALL" ? "All" : st}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Authority */}
              <div>
                <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  State of Design Authority
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAuthorityFilter("ALL")}
                    className={`border px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                      authorityFilter === "ALL"
                        ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                        : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                    }`}
                  >
                    All
                  </button>
                  {AUTHORITIES.map((a) => (
                    <button
                      key={a.code}
                      type="button"
                      onClick={() => setAuthorityFilter(a.code)}
                      className={`border px-2.5 py-1 font-mono-code text-[11.5px] font-medium cursor-pointer ${
                        authorityFilter === a.code
                          ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                          : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                      }`}
                    >
                      {a.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Discipline */}
              <div>
                <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  Technical Discipline
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDisciplineFilter("ALL")}
                    className={`border px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                      disciplineFilter === "ALL"
                        ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                        : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                    }`}
                  >
                    All
                  </button>
                  {DISCIPLINES.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDisciplineFilter(d)}
                      className={`border px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                        disciplineFilter === d
                          ? "border-[var(--cobalt-700)] bg-[var(--cobalt-100)] text-[var(--cobalt-700)]"
                          : "border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-5 py-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset All</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="bg-[var(--cobalt-700)] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
              >
                Apply ({filteredRecords.length} results)
              </button>
            </div>
          </div>
        </div>
      )}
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
