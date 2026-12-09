"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { AUTHORITIES, DISCIPLINES } from "@/lib/sop-data";
import type { ForeignAuthority, TechnicalDiscipline } from "@/lib/sop-types";

export interface NewAdInput {
  foreignAdNumber: string;
  authority: ForeignAuthority;
  aircraftOrProduct: string;
  subject: string;
  foreignEffectiveDate: string;
  discipline: TechnicalDiscipline;
  programManager: string;
  isUrgent: boolean;
}

interface NewAdModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: NewAdInput) => void;
}

export function NewAdModal({ open, onClose, onCreate }: NewAdModalProps) {
  const [authority, setAuthority] = useState<ForeignAuthority>("FAA");
  const [foreignAdNumber, setForeignAdNumber] = useState("");
  const [aircraftOrProduct, setAircraftOrProduct] = useState("");
  const [subject, setSubject] = useState("");
  const [foreignEffectiveDate, setForeignEffectiveDate] = useState("2026-12-30");
  const [discipline, setDiscipline] = useState<TechnicalDiscipline>("Structure");
  const [programManager, setProgramManager] = useState("Ir. Hendra Wijaya");
  const [isUrgent, setIsUrgent] = useState(false);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!foreignAdNumber.trim() || !aircraftOrProduct.trim() || !subject.trim()) {
      return;
    }
    onCreate({
      foreignAdNumber: foreignAdNumber.trim(),
      authority,
      aircraftOrProduct: aircraftOrProduct.trim(),
      subject: subject.trim(),
      foreignEffectiveDate,
      discipline,
      programManager: programManager.trim() || "Ir. Hendra Wijaya",
      isUrgent,
    });
    setForeignAdNumber("");
    setAircraftOrProduct("");
    setSubject("");
    setIsUrgent(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14181F]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-ad-title"
    >
      <div className="w-full max-w-xl border border-[var(--rule-strong)] bg-[var(--paper-sheet)]">
        <div className="flex items-start justify-between border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)] px-5 py-3.5">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Tahap 1 &amp; 2 · Pengumpulan AD Asing dan Input ke IMSIS
            </p>
            <h2
              id="new-ad-title"
              className="mt-0.5 text-[15px] font-semibold text-[var(--ink-primary)]"
            >
              Registrasi Airworthiness Directive Asing Baru
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4 text-[13px]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                Otoritas Asal (State of Design)
              </label>
              <select
                value={authority}
                onChange={(e) => setAuthority(e.target.value as ForeignAuthority)}
                className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              >
                {AUTHORITIES.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} ({a.country})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                Nomor AD Asing *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: FAA 2026-26-01"
                value={foreignAdNumber}
                onChange={(e) => setForeignAdNumber(e.target.value)}
                className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                Tipe Pesawat / Produk / Mesin *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Airbus A320-214 / CFM56-5B"
                value={aircraftOrProduct}
                onChange={(e) => setAircraftOrProduct(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                Disiplin Teknis Target
              </label>
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value as TechnicalDiscipline)}
                className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
              Perihal / Subjek Teknis AD *
            </label>
            <textarea
              required
              rows={2}
              placeholder="Ringkasan tindakan inspeksi, modifikasi, atau batasan operasional..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                Tanggal Berlaku AD Asing
              </label>
              <input
                type="date"
                value={foreignEffectiveDate}
                onChange={(e) => setForeignEffectiveDate(e.target.value)}
                className="font-mono-code w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[var(--ink-secondary)]">
                Program Manager Pemantau
              </label>
              <input
                type="text"
                value={programManager}
                onChange={(e) => setProgramManager(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 pt-1 text-[12px] text-[var(--ink-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={isUrgent}
              onChange={(e) => setIsUrgent(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--cobalt-700)]"
            />
            <span>Tandai sebagai Emergency / Prioritas Keselamatan Tinggi</span>
          </label>

          <div className="flex items-center justify-between border-t border-[var(--rule-hairline)] pt-3.5">
            <span className="text-[11.5px] text-[var(--ink-muted)]">
              Mulai dari: <strong className="text-[var(--ink-primary)]">Tahap 1 · Pengumpulan AD Asing</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="border border-[var(--rule-strong)] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-[var(--cobalt-700)] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--cobalt-800)] cursor-pointer"
              >
                Jalankan di Workflow SOP
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
