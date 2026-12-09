"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { AUTHORITIES, DISCIPLINES, PM_STATUS_SEQUENCE } from "@/lib/sop-data";
import { getStatusToken } from "@/lib/status-styles";
import type {
  ActorRole,
  AdRecord,
  ForeignAuthority,
  Form3901Data,
  Form3902Data,
  ImsisStatus,
  TechnicalDiscipline,
} from "@/lib/sop-types";
import { AdDetailWorkbench } from "./AdDetailWorkbench";

interface ImsisTrackerViewProps {
  records: AdRecord[];
  selectedId: string;
  onSelectId: (id: string) => void;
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
  onOpenInWorkflow: (id: string) => void;
}

export function ImsisTrackerView({
  records,
  selectedId,
  onSelectId,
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
  onOpenInWorkflow,
}: ImsisTrackerViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ImsisStatus | "ALL">("ALL");
  const [authorityFilter, setAuthorityFilter] = useState<ForeignAuthority | "ALL">("ALL");
  const [disciplineFilter, setDisciplineFilter] = useState<TechnicalDiscipline | "ALL">("ALL");

  const statusCounts = useMemo(() => {
    const map: Record<ImsisStatus, number> = {
      Pengumpulan: 0,
      Diterima: 0,
      Didisposisi: 0,
      "Dalam evaluasi": 0,
      Diverifikasi: 0,
      Diadopsi: 0,
      "Konsep AD": 0,
      Ditandatangani: 0,
      Diterbitkan: 0,
      Ditutup: 0,
    };
    for (const r of records) {
      map[r.status] += 1;
    }
    return map;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (authorityFilter !== "ALL" && r.authority !== authorityFilter) return false;
      if (disciplineFilter !== "ALL" && r.discipline !== disciplineFilter) return false;
      if (!q) return true;
      return (
        r.foreignAdNumber.toLowerCase().includes(q) ||
        r.imsisTicket.toLowerCase().includes(q) ||
        r.aircraftOrProduct.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        (r.form3902?.dgcaAdNumber.toLowerCase().includes(q) ?? false)
      );
    });
  }, [records, searchQuery, statusFilter, authorityFilter, disciplineFilter]);

  const selectedRecord =
    records.find((r) => r.id === selectedId) ?? filteredRecords[0] ?? records[0];

  const hasFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "ALL" ||
    authorityFilter !== "ALL" ||
    disciplineFilter !== "ALL";

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("ALL");
    setAuthorityFilter("ALL");
    setDisciplineFilter("ALL");
  }

  return (
    <div className="space-y-4">
      {/* Program Manager Real-Time Status Strip (mirrors PDF left column in horizontal compact form) */}
      <section aria-label="Status IMSIS Real Time" className="hairline-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-4 py-2">
          <div className="flex items-center gap-2 text-[12px]">
            <span className="font-semibold text-[var(--ink-primary)]">
              Pemantauan Status IMSIS Real Time (Program Manager)
            </span>
            <span className="text-[var(--ink-muted)]">
              · Klik status untuk menyaring daftar AD
            </span>
          </div>
          {statusFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className="font-mono-code text-[11px] font-medium text-[var(--cobalt-700)] hover:underline cursor-pointer"
            >
              Tampilkan semua ({records.length})
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 divide-x divide-y divide-[var(--rule-hairline)] sm:grid-cols-5 lg:grid-cols-9 lg:divide-y-0">
          {[...PM_STATUS_SEQUENCE, "Ditutup" as ImsisStatus].map((st) => {
            const count = statusCounts[st];
            const active = statusFilter === st;
            const isPublished = st === "Diterbitkan";
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(active ? "ALL" : st)}
                className={`flex flex-col justify-between px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--cobalt-100)]"
                    : "bg-white hover:bg-[var(--paper-hover)]"
                }`}
              >
                <span
                  className={`text-[11px] leading-tight font-medium ${
                    active || isPublished
                      ? "text-[var(--cobalt-700)]"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {st}
                </span>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span
                    className={`font-mono-code text-[18px] font-semibold leading-none ${
                      isPublished
                        ? "text-[var(--cobalt-700)]"
                        : count === 0
                        ? "text-[var(--ink-muted)]"
                        : "text-[var(--ink-primary)]"
                    }`}
                  >
                    {count}
                  </span>
                  {isPublished && (
                    <span className="border border-[var(--cobalt-700)] px-1 py-0.2 font-mono-code text-[9px] font-semibold text-[var(--cobalt-700)]">
                      FINAL
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main asymmetric two-column operational workspace */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Left Ledger (7 cols) */}
        <section className="hairline-card lg:col-span-7">
          {/* Filter controls */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] p-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor AD asing, DGCA AD, pesawat, atau tiket IMSIS..."
                className="w-full border border-[var(--rule-strong)] bg-white py-1.5 pr-2.5 pl-8 text-[12.5px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>

            <select
              value={authorityFilter}
              onChange={(e) =>
                setAuthorityFilter(e.target.value as ForeignAuthority | "ALL")
              }
              aria-label="Filter otoritas asal"
              className="border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
            >
              <option value="ALL">Semua Otoritas</option>
              {AUTHORITIES.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code}
                </option>
              ))}
            </select>

            <select
              value={disciplineFilter}
              onChange={(e) =>
                setDisciplineFilter(
                  e.target.value as TechnicalDiscipline | "ALL"
                )
              }
              aria-label="Filter disiplin teknis"
              className="border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
            >
              <option value="ALL">Semua Disiplin</option>
              {DISCIPLINES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 border border-[var(--rule-strong)] bg-white px-2.5 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Operational Ledger Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--rule-hairline)] bg-[var(--paper-canvas)] text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-4 py-2.5">AD Asing &amp; Tiket</th>
                  <th className="px-3 py-2.5">Pesawat / Subjek</th>
                  <th className="px-3 py-2.5">Disiplin</th>
                  <th className="px-4 py-2.5 text-right">Status IMSIS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule-hairline)]">
                {filteredRecords.map((record) => {
                  const isSelected = selectedRecord?.id === record.id;
                  const token = getStatusToken(record.status);
                  return (
                    <tr
                      key={record.id}
                      onClick={() => onSelectId(record.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--cobalt-100)]/65"
                          : "bg-white hover:bg-[var(--paper-hover)]"
                      }`}
                    >
                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                            {record.foreignAdNumber}
                          </span>
                          {record.isUrgent && (
                            <span className="border border-[#992626]/40 bg-[#FBEEEE] px-1 py-0.2 font-mono-code text-[9.5px] font-semibold text-[#992626]">
                              PRIORITAS
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 font-mono-code text-[11px] text-[var(--ink-muted)]">
                          {record.imsisTicket}
                          {record.form3902?.dgcaAdNumber
                            ? ` · ${record.form3902.dgcaAdNumber}`
                            : ""}
                        </div>
                      </td>

                      <td className="max-w-[270px] px-3 py-3 align-top">
                        <div className="font-medium text-[var(--ink-primary)]">
                          {record.aircraftOrProduct}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-[var(--ink-secondary)]">
                          {record.subject}
                        </p>
                      </td>

                      <td className="px-3 py-3 align-top">
                        <span className="inline-block border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                          {record.discipline}
                        </span>
                        <div className="mt-1 font-mono-code text-[10.5px] text-[var(--ink-muted)]">
                          Tahap {record.currentStep}/9
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right align-top">
                        <span
                          className={`inline-block border px-2 py-0.5 text-[11px] font-semibold ${token.bg} ${token.text} ${token.border}`}
                        >
                          {record.status}
                        </span>
                        <div className="mt-1 font-mono-code text-[10.5px] text-[var(--ink-muted)]">
                          Efektif {record.foreignEffectiveDate}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-10 text-center text-[12.5px] text-[var(--ink-muted)]"
                    >
                      Tidak ada rekaman AD yang sesuai filter pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-4 py-2 text-[11.5px] text-[var(--ink-muted)]">
            <span>
              Menampilkan <strong className="text-[var(--ink-primary)]">{filteredRecords.length}</strong> dari{" "}
              <strong className="text-[var(--ink-primary)]">{records.length}</strong> AD asing tercatat di IMSIS
            </span>
            <span className="font-mono-code">SI 39-01 (KP 468/2014)</span>
          </div>
        </section>

        {/* Right Detail Workbench (5 cols) */}
        <div className="space-y-2.5 lg:col-span-5 lg:sticky lg:top-[140px]">
          {selectedRecord && (
            <>
              <div className="flex items-center justify-between border border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-4 py-2 text-[12px]">
                <span className="text-[var(--ink-secondary)]">
                  Ingin menjalankan berkas ini secara visual di diagram?
                </span>
                <button
                  type="button"
                  onClick={() => onOpenInWorkflow(selectedRecord.id)}
                  className="font-medium text-[var(--cobalt-700)] hover:underline cursor-pointer"
                >
                  Buka di Workflow SOP -&gt;
                </button>
              </div>
              <AdDetailWorkbench
                key={selectedRecord.id}
                record={selectedRecord}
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
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
