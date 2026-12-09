"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  keywords?: string;
}

interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  ariaLabel?: string;
  className?: string;
  menuWidthClass?: string;
  monoTrigger?: boolean;
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  ariaLabel,
  className = "",
  menuWidthClass = "min-w-[280px]",
  monoTrigger = false,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const hay = `${o.label} ${o.sublabel ?? ""} ${o.badge ?? ""} ${
        o.keywords ?? ""
      }`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setQuery("");
        }}
        className={`flex w-full items-center justify-between gap-2 border bg-white px-2.5 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer ${
          open
            ? "border-[var(--cobalt-700)] ring-1 ring-[var(--cobalt-700)]/20"
            : "border-[var(--rule-strong)] hover:border-[var(--ink-secondary)]"
        }`}
      >
        <span
          className={`truncate font-medium text-[var(--ink-primary)] ${
            monoTrigger ? "font-mono-code" : ""
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
            open ? "rotate-180 text-[var(--cobalt-700)]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`animate-toast-slide absolute left-0 z-[60] mt-1 w-full ${menuWidthClass} border border-[var(--rule-strong)] bg-white shadow-[0_12px_28px_-10px_rgba(20,24,31,0.2)]`}
        >
          {/* Search Input */}
          <div className="relative border-b border-[var(--rule-hairline)] bg-[var(--paper-canvas)] p-2">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full border border-[var(--rule-strong)] bg-white py-1.5 pr-7 pl-7 text-[12px] text-[var(--ink-primary)] outline-none focus:border-[var(--cobalt-700)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-4 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Options List */}
          <ul className="max-h-64 overflow-y-auto divide-y divide-[var(--rule-hairline)] py-0.5">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-[12px] text-[var(--ink-muted)]">
                No results for &ldquo;{query}&rdquo;
              </li>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--cobalt-100)]/75"
                          : "bg-white hover:bg-[var(--paper-hover)]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`truncate text-[12.5px] ${
                              isSelected
                                ? "font-semibold text-[var(--cobalt-700)]"
                                : "font-medium text-[var(--ink-primary)]"
                            } ${monoTrigger ? "font-mono-code" : ""}`}
                          >
                            {opt.label}
                          </span>
                          {opt.badge && (
                            <span className="shrink-0 border border-[var(--rule-hairline)] bg-[var(--paper-canvas)] px-1.5 py-0.2 font-mono-code text-[10px] font-medium text-[var(--ink-secondary)]">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.sublabel && (
                          <div className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                      {isSelected && (
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cobalt-700)]"
                          strokeWidth={2.5}
                        />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
