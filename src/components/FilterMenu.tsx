import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Lunicon } from "@/components/Lunicon";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface FilterMenuProps<T extends string> {
  /** Accessible name for the listbox, e.g. "Category". */
  label: string;
  value: T;
  options: FilterOption<T>[];
  onChange: (value: T) => void;
  icon?: ReactNode;
  align?: "left" | "right";
  /** Highlight the trigger because it differs from the default. */
  active?: boolean;
  /** "inline" reads as a word in a sentence, not as a control. */
  variant?: "chip" | "inline";
}

const MENU_WIDTH = 240;
const EDGE = 12;

/**
 * Small single-select dropdown with full keyboard support: arrows, Home/End,
 * Enter/Space, Escape and click-outside.
 *
 * The list renders in a portal, because the filter row scrolls sideways on a
 * phone and would cut it off.
 */
export function FilterMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  align = "left",
  active = false,
  variant = "chip",
}: FilterMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const baseId = useId();
  const selected = options[selectedIndex] ?? options[0];

  const place = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(MENU_WIDTH, window.innerWidth - EDGE * 2);
    const wanted = align === "right" ? rect.right - width : rect.left;
    const left = Math.max(EDGE, Math.min(wanted, window.innerWidth - width - EDGE));
    setPos({ top: Math.round(rect.bottom + 4), left: Math.round(left), width: Math.round(width) });
  }, [align]);

  // The list rises into place on open and stays one beat to fold away on close.
  useEffect(() => {
    if (open) {
      place();
      setMounted(true);
      let inner = 0;
      const frame = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(inner);
      };
    }
    setShown(false);
    const timer = window.setTimeout(() => setMounted(false), 180);
    return () => window.clearTimeout(timer);
  }, [open, place]);

  // Keep the list under its trigger while the page or the filter row scrolls.
  useEffect(() => {
    if (!open) return;
    const onMove = () => place();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (wrapperRef.current?.contains(target)) return;
      if (listRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    document
      .getElementById(`${baseId}-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, baseId]);

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const toggle = () => {
    setActiveIndex(selectedIndex);
    setOpen((current) => !current);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
      return;
    }

    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex(selectedIndex);
        setOpen(true);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % options.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + options.length) % options.length);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={wrapperRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${baseId}-list`}
        onClick={toggle}
        className={`inline-flex shrink-0 items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
          variant === "inline"
            ? `h-9 max-w-[13rem] text-[15px] ${active ? "font-medium text-foreground" : "text-foreground hover:text-muted-foreground"}`
            : `h-8 max-w-[12rem] rounded-md border px-3 text-[12px] font-medium ${
                active
                  ? "border-foreground/25 bg-card text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
              }`
        }`}
      >
        {icon}
        <span className="truncate">{selected?.label}</span>
        <Lunicon
          name="chevron-down"
          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {mounted && pos
        ? createPortal(
            <>
              {open && (
                <div
                  className="fixed inset-0 z-40"
                  aria-hidden="true"
                  onClick={() => setOpen(false)}
                />
              )}
              <ul
                ref={listRef}
                id={`${baseId}-list`}
                role="listbox"
                aria-label={label}
                tabIndex={-1}
                aria-activedescendant={`${baseId}-option-${activeIndex}`}
                onKeyDown={onKeyDown}
                style={{ top: pos.top, left: pos.left, width: pos.width }}
                className={`no-scrollbar fixed z-50 max-h-72 origin-top overflow-y-auto rounded-xl border border-border bg-card py-1 shadow-[0_12px_40px_rgba(0,0,0,0.10)] transition-[opacity,transform] duration-150 ease-out focus:outline-none ${
                  shown ? "scale-y-100 opacity-100" : "pointer-events-none -translate-y-1 scale-y-[0.96] opacity-0"
                }`}
              >
                {options.map((option, index) => {
                  const isSelected = option.value === value;
                  return (
                    <li
                      key={option.value}
                      id={`${baseId}-option-${index}`}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(index)}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                        index === activeIndex
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {option.icon}
                        <span className="truncate">{option.label}</span>
                      </span>
                      {isSelected && <Lunicon name="check" className="h-3.5 w-3.5 shrink-0" />}
                    </li>
                  );
                })}
              </ul>
            </>,
            document.body,
          )
        : null}
    </div>
  );
}
