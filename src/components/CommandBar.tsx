import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CommandItem<T extends string> = {
  id: T;
  label: string;
  hint?: string;
  icon: ReactNode;
  keywords?: string;
};

/**
 * Type-to-go palette. "/" or Ctrl/⌘+K opens it from anywhere; typing filters,
 * ↑/↓ moves, Enter opens, Esc closes. Number keys 1–9 jump straight to an item
 * when the palette is closed and nothing is focused.
 */
export function CommandBar<T extends string>({
  items,
  onPick,
  open,
  onOpenChange,
}: {
  items: CommandItem<T>[];
  onPick: (id: T) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => `${item.label} ${item.keywords ?? ""}`.toLowerCase().includes(needle));
  }, [items, query]);

  useEffect(() => {
    setIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 0);
    else setQuery("");
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const mod = event.metaKey || event.ctrlKey;
      if ((mod && event.key.toLowerCase() === "k") || (!typing && event.key === "/")) {
        event.preventDefault();
        onOpenChange(!open);
        return;
      }
      if (!open && !typing && !mod && /^[1-9]$/.test(event.key)) {
        const item = items[Number(event.key) - 1];
        if (item) onPick(item.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, onOpenChange, onPick, open]);

  if (!open) return null;

  function choose(item: CommandItem<T> | undefined) {
    if (!item) return;
    onPick(item.id);
    onOpenChange(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[14dvh] backdrop-blur-sm"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Go to"
    >
      <div
        className="sheet w-full max-w-[560px] overflow-hidden rounded-[28px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5">
          <span className="text-[var(--ink-3)]">›</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIndex((current) => (matches.length ? (current + 1) % matches.length : 0));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setIndex((current) => (matches.length ? (current - 1 + matches.length) % matches.length : 0));
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(matches[index]);
              } else if (event.key === "Escape") {
                onOpenChange(false);
              }
            }}
            placeholder="Where do you want to go?"
            aria-label="Search destinations"
            autoComplete="off"
            className="h-16 w-full bg-transparent text-[18px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--ink-3)]"
          />
          <span className="kbd">esc</span>
        </div>
        <ul className="max-h-[50dvh] overflow-y-auto p-2" role="listbox">
          {matches.length === 0 ? (
            <li className="px-4 py-6 text-center text-[15px] text-[var(--ink-3)]">Nothing matches “{query}”.</li>
          ) : (
            matches.map((item, position) => (
              <li key={item.id} role="option" aria-selected={position === index}>
                <button
                  type="button"
                  onMouseEnter={() => setIndex(position)}
                  onClick={() => choose(item)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[18px] px-4 py-3.5 text-left text-[16px] font-medium text-[var(--ink)] transition-colors",
                    position === index && "bg-[linear-gradient(135deg,rgba(47,107,255,.4),rgba(108,156,255,.16))]",
                  )}
                >
                  <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-white/10">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                  {item.hint ? <span className="text-[13px] text-[var(--ink-3)]">{item.hint}</span> : null}
                </button>
              </li>
            ))
          )}
        </ul>
        <div className="flex items-center gap-4 border-t border-white/10 px-5 py-3 text-[12px] text-[var(--ink-3)]">
          <span className="flex items-center gap-1.5"><span className="kbd">↑</span><span className="kbd">↓</span> move</span>
          <span className="flex items-center gap-1.5"><span className="kbd">↵</span> open</span>
          <span className="ml-auto flex items-center gap-1.5"><span className="kbd">1</span>–<span className="kbd">5</span> jump</span>
        </div>
      </div>
    </div>
  );
}
