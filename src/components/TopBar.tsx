"use client";

import { FileText, GitBranch, ListFilter, Plus } from "lucide-react";
import type { ActorRole } from "@/lib/sop-types";

export type ActiveTab = "tracker" | "flowchart" | "living-file";

interface TopBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  activeRole: ActorRole;
  onRoleChange: (role: ActorRole) => void;
  onOpenNewAd: () => void;
  totalActiveCount: number;
  publishedCount: number;
}

const SELECTABLE_ROLES: ActorRole[] = [
  "Program Manager",
  "Admin",
  "Direktur",
  "Spesialis",
];

export function TopBar({
  activeTab,
  onTabChange,
  activeRole,
  onRoleChange,
  onOpenNewAd,
  totalActiveCount,
  publishedCount,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--rule-hairline)] bg-[var(--paper-sheet)]">
      {/* Institutional utility bar */}
      <div className="border-b border-[var(--rule-hairline)] bg-[var(--paper-subtle)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] text-[var(--ink-secondary)] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <span className="font-semibold tracking-wide text-[var(--ink-primary)] uppercase">
              DKPPU · Ditjen Perhubungan Udara
            </span>
            <span className="text-[var(--rule-strong)]">/</span>
            <span>Dasar: CASR Part 39 (PM 50/2014) &amp; SI 39-01 (KP 468/2014)</span>
          </div>
          <div className="flex items-center gap-3 font-mono-code text-[11px] text-[var(--ink-muted)]">
            <span>Draf SOP: 9 Des 2026</span>
            <span className="hidden sm:inline text-[var(--rule-strong)]">|</span>
            <span className="hidden sm:inline">
              Aktif: <strong className="text-[var(--ink-primary)]">{totalActiveCount}</strong> · Terbit:{" "}
              <strong className="text-[var(--cobalt-700)]">{publishedCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main header bar */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--ink-primary)] bg-[var(--ink-primary)] font-mono-code text-[11px] font-semibold tracking-tight text-white"
            aria-hidden="true"
          >
            AD
          </div>
          <div>
            <h1 className="text-[15px] font-semibold leading-tight tracking-[-0.01em] text-[var(--ink-primary)]">
              IMSIS · Penerbitan DGCA Airworthiness Directive
            </h1>
            <p className="text-[12px] text-[var(--ink-secondary)]">
              Pelacakan adopsi AD asing (FAA, EASA, ANAC, CAAC, TCCA) secara real time oleh Program Manager
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role perspective switcher */}
          <label className="flex items-center gap-2 border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-2.5 py-1.5 text-[12px]">
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">Peran Aktif</span>
            <select
              value={activeRole}
              onChange={(e) => onRoleChange(e.target.value as ActorRole)}
              className="bg-transparent font-medium text-[var(--ink-primary)] outline-none cursor-pointer"
              aria-label="Pilih peran aktif"
            >
              {SELECTABLE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onOpenNewAd}
            className="inline-flex items-center gap-1.5 bg-[var(--cobalt-700)] px-3.5 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-[var(--cobalt-800)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Input AD Asing</span>
          </button>
        </div>
      </div>

      {/* Navigation tabs */}
      <nav
        className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto border-t border-[var(--rule-hairline)] px-4 sm:px-6"
        aria-label="Navigasi utama"
      >
        <TabButton
          active={activeTab === "flowchart"}
          onClick={() => onTabChange("flowchart")}
          icon={<GitBranch className="h-3.5 w-3.5" strokeWidth={1.75} />}
          label="Workflow SOP (9 Tahap)"
        />
        <TabButton
          active={activeTab === "tracker"}
          onClick={() => onTabChange("tracker")}
          icon={<ListFilter className="h-3.5 w-3.5" strokeWidth={1.75} />}
          label="Daftar & Pelacakan IMSIS"
        />
        <TabButton
          active={activeTab === "living-file"}
          onClick={() => onTabChange("living-file")}
          icon={<FileText className="h-3.5 w-3.5" strokeWidth={1.75} />}
          label="Living File & Formulir 39-01 / 39-02"
        />
      </nav>
    </header>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
        active
          ? "text-[var(--cobalt-700)]"
          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && (
        <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--cobalt-700)]" />
      )}
    </button>
  );
}
