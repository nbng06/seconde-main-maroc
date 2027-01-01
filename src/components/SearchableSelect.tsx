"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SearchableOption {
  value: string;
  label: string;
  group?: string;
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  allLabel?: string;
  resetOnSelect?: boolean;
  disabled?: boolean;
  required?: boolean;
}

function normalize(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function SearchableSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Sélectionner…",
  searchPlaceholder = "Rechercher…",
  emptyLabel = "Aucun résultat",
  allLabel,
  resetOnSelect = false,
  disabled = false,
  required = false,
}: SearchableSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = normalize(query);
    if (!q) return options;
    return options.filter(
      (opt) =>
        normalize(opt.label).includes(q) ||
        normalize(opt.group ?? "").includes(q)
    );
  }, [options, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchableOption[]>();
    for (const opt of filteredOptions) {
      const key = opt.group || "";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(opt);
    }
    return Array.from(map.entries());
  }, [filteredOptions]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleSelect(nextVal: string) {
    onChange(nextVal);
    setQuery("");
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      {required && (
        <input
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value}
          onChange={() => {}}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0 w-full opacity-0"
        />
      )}

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (disabled) return;
          setOpen((v) => !v);
          setQuery("");
        }}
        className={`field-input flex items-center justify-between gap-2 text-left ${
          open ? "border-[#111110] ring-3 ring-[#111110]/6" : ""
        } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      >
        <span
          className={`truncate ${
            selectedOption ? "text-[#111110]" : "text-[#66635E]"
          }`}
        >
          {selectedOption ? selectedOption.label : allLabel || placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#66635E] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.8}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-[#C9C4BA] bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#66635E]" strokeWidth={1.7} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-xs text-[#111110] placeholder:text-[#8E8A82] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
                className="text-[#8E8A82] hover:text-[#111110]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <ul
            role="listbox"
            data-lenis-prevent
            className="max-h-60 overflow-y-auto overscroll-contain py-1"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {allLabel && !query.trim() && (
              <li>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === ""}
                  onClick={() => handleSelect("")}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-[#FAF9F6] ${
                    value === "" ? "font-medium text-[#111110]" : "text-[#66635E]"
                  }`}
                >
                  <span>{allLabel}</span>
                  {value === "" && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              </li>
            )}

            {filteredOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-[#8E8A82]">
                {emptyLabel}
              </li>
            ) : (
              grouped.map(([groupLabel, items]) => (
                <li key={groupLabel || "__default"}>
                  {groupLabel && (
                    <p className="px-3 pb-1 pt-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#8E8A82]">
                      {groupLabel}
                    </p>
                  )}
                  {items.map((opt) => {
                    const active = !resetOnSelect && value === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => handleSelect(opt.value)}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-[#FAF9F6] ${
                          active ? "bg-[#F2F0EB]/60 font-medium text-[#111110]" : "text-[#111110]"
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
