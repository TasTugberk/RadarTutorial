"use client";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { messages, useMessages } from "@/i18n";
import { cx } from "./primitives";

const M = messages({
  en: {
    noRows: "No rows.",
    truncated: (shown: number, total: number) => `Showing ${shown} of ${total} rows. Narrow the filter or use the Data Explorer for the full set.`,
  },
  tr: {
    noRows: "Satır yok.",
    truncated: (shown: number, total: number) => `${total} satırın ${shown} tanesi gösteriliyor. Filtreyi daralt ya da tüm küme için Veri Gezgini'ni kullan.`,
  },
});

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Unit shown under the header, keeps numeric columns aligned and explicit. */
  unit?: string;
  align?: "left" | "right" | "center";
  width?: string;
  mono?: boolean;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => number | string;
  title?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectedKey?: string | null;
  secondaryKeys?: Set<string>;
  onSelect?: (row: T) => void;
  onActivate?: (row: T) => void;
  onHover?: (row: T | null) => void;
  rowClassName?: (row: T) => string | undefined;
  empty?: ReactNode;
  initialSort?: { key: string; dir: "asc" | "desc" };
  maxRows?: number;
  label: string;
  className?: string;
  dense?: boolean;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectedKey,
  secondaryKeys,
  onSelect,
  onActivate,
  onHover,
  rowClassName,
  empty,
  initialSort,
  maxRows,
  label,
  className,
  dense = true,
}: DataTableProps<T>) {
  const [sort, setSort] = useState(initialSort ?? null);
  const containerRef = useRef<HTMLDivElement>(null);
  const m = useMessages(M);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const sv = col.sortValue;
    const out = [...rows].sort((a, b) => {
      const va = sv(a);
      const vb = sv(b);
      const r = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
      return sort.dir === "asc" ? r : -r;
    });
    return out;
  }, [rows, sort, columns]);

  const shown = maxRows ? sorted.slice(0, maxRows) : sorted;

  useEffect(() => {
    if (!selectedKey || !containerRef.current) return;
    const el = containerRef.current.querySelector<HTMLElement>(`[data-rowkey="${CSS.escape(selectedKey)}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedKey]);

  const onKey = (e: KeyboardEvent<HTMLTableSectionElement>) => {
    if (!onSelect || !shown.length) return;
    const idx = shown.findIndex((r) => rowKey(r) === selectedKey);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = e.key === "ArrowDown" ? Math.min(shown.length - 1, idx + 1) : Math.max(0, idx - 1);
      onSelect(shown[n]);
      const el = containerRef.current?.querySelector<HTMLElement>(`[data-rowkey="${CSS.escape(rowKey(shown[n]))}"]`);
      el?.focus();
    } else if (e.key === "Enter" && idx >= 0 && onActivate) {
      onActivate(shown[idx]);
    }
  };

  const toggleSort = (key: string) => {
    setSort((s) => (s?.key === key ? (s.dir === "asc" ? { key, dir: "desc" } : null) : { key, dir: "asc" }));
  };

  return (
    <div ref={containerRef} className={cx("min-h-0 overflow-auto", className)}>
      <table className="w-full border-separate border-spacing-0 text-xs" aria-label={label}>
        <thead className="sticky top-0 z-10 bg-raised">
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              const ariaSort = active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none";
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={c.sortValue ? ariaSort : undefined}
                  style={{ width: c.width }}
                  title={c.title}
                  className={cx(
                    "border-b border-line px-1.5 py-1 align-bottom font-medium text-muted",
                    c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left",
                  )}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className={cx("inline-flex items-center gap-1 hover:text-fg", c.align === "right" && "flex-row-reverse")}
                    >
                      <span className="leading-tight">
                        {c.header}
                        {c.unit && <span className="block text-2xs font-normal text-faint">{c.unit}</span>}
                      </span>
                      {active ? sort!.dir === "asc" ? <ArrowUp size={12} aria-hidden /> : <ArrowDown size={12} aria-hidden /> : <ArrowUpDown size={11} className="opacity-40" aria-hidden />}
                    </button>
                  ) : (
                    <span className="leading-tight">
                      {c.header}
                      {c.unit && <span className="block text-2xs font-normal text-faint">{c.unit}</span>}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody onKeyDown={onKey}>
          {shown.map((row) => {
            const k = rowKey(row);
            const sel = k === selectedKey;
            const sec = secondaryKeys?.has(k);
            return (
              <tr
                key={k}
                data-rowkey={k}
                tabIndex={onSelect ? (sel || (!selectedKey && row === shown[0]) ? 0 : -1) : undefined}
                aria-selected={onSelect ? sel : undefined}
                onClick={() => onSelect?.(row)}
                onDoubleClick={() => onActivate?.(row)}
                onMouseEnter={() => onHover?.(row)}
                onMouseLeave={() => onHover?.(null)}
                className={cx(
                  onSelect && "cursor-pointer",
                  sel ? "bg-accent-dim font-medium" : sec ? "bg-select/10" : "hover:bg-hover",
                  "focus-visible:outline-offset-[-2px]",
                  rowClassName?.(row),
                )}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cx(
                      "border-b border-line/60 px-1.5 whitespace-nowrap",
                      dense ? "py-[3px]" : "py-1.5",
                      c.mono && "font-mono tabular",
                      c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left",
                    )}
                  >
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {shown.length === 0 && <div className="py-6">{empty ?? <p className="text-center text-xs text-faint">{m.noRows}</p>}</div>}
      {maxRows && sorted.length > maxRows && (
        <p className="border-t border-line px-2 py-1.5 text-2xs text-faint">
          {m.truncated(maxRows, sorted.length)}
        </p>
      )}
    </div>
  );
}
