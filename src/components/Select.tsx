import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconChevronDown, IconCheckSquare } from './icons';

export interface SelectOption {
  value: string;
  label?: ReactNode;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (string | SelectOption)[];
  /** Compact height for inline uses (e.g. rows-per-page pickers). */
  size?: 'sm' | 'md';
  /** Placeholder shown when value is empty / not in options. */
  placeholder?: string;
  /** Minimum width of the trigger (px). */
  minWidth?: number;
  /** Optional leading glyph inside the trigger. */
  leading?: ReactNode;
  /** Menu edge to align to the trigger. */
  align?: 'left' | 'right';
  ariaLabel?: string;
  disabled?: boolean;
  /** Extra styles merged onto the trigger button. */
  style?: CSSProperties;
}

function norm(o: string | SelectOption): SelectOption {
  return typeof o === 'string' ? { value: o } : o;
}

/**
 * Compact rows-per-page picker used in table footers. Manages its own
 * state when `value`/`onChange` are omitted (the cosmetic paginators),
 * or acts controlled when they're supplied.
 */
export function RowsPerPage({
  options = ['5', '10', '25', '50', '100'],
  value,
  onChange,
}: {
  options?: string[];
  value?: string;
  onChange?: (v: string) => void;
}) {
  // Default the visible page size to 25 when offered, else the first option.
  const [internal, setInternal] = useState(value ?? (options.includes('25') ? '25' : options[0]));
  const v = value ?? internal;
  const set = onChange ?? setInternal;
  return <Select size="sm" value={v} onChange={set} options={options} minWidth={56} align="right" ariaLabel="Rows per page" />;
}

/**
 * Platform dropdown. A styled trigger opens a floating listbox where the
 * active option is highlighted (light-blue fill + blue check). Keyboard
 * accessible (Arrow/Home/End/Enter/Esc), closes on outside click, scroll,
 * or resize. Menu is portalled to <body> so it never clips inside cards
 * or tables with overflow:hidden.
 */
export function Select({
  value,
  onChange,
  options,
  size = 'md',
  placeholder = 'Select',
  minWidth,
  leading,
  align = 'left',
  ariaLabel,
  disabled,
  style,
}: SelectProps) {
  const opts = options.map(norm);
  const selectedIdx = opts.findIndex((o) => o.value === value);
  const selected = selectedIdx >= 0 ? opts[selectedIdx] : null;

  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(selectedIdx >= 0 ? selectedIdx : 0);
  const [rect, setRect] = useState<{ left: number; top: number; bottom: number; width: number } | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const sm = size === 'sm';

  const place = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setRect({ left: r.left, top: r.top, bottom: r.bottom, width: r.width });
    setViewport({ w: window.innerWidth, h: window.innerHeight });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    setActiveIdx(selectedIdx >= 0 ? selectedIdx : 0);
    const onScroll = () => place();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open, place, selectedIdx]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const commit = (i: number) => {
    const o = opts[i];
    if (o) onChange(o.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, opts.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(opts.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      commit(activeIdx);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  // Move focus into the menu on open so keyboard nav works immediately.
  useEffect(() => {
    if (open) menuRef.current?.focus();
  }, [open]);

  // Keep the active option scrolled into view while navigating.
  useEffect(() => {
    if (!open) return;
    const node = menuRef.current?.children[activeIdx] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIdx]);

  const triggerStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    height: sm ? 'var(--vd-control-h-sm)' : 'var(--vd-control-h)',
    padding: sm ? '0 9px 0 11px' : '0 12px 0 13px',
    borderRadius: 'var(--vd-control-radius)',
    border: `1px solid ${open ? 'var(--vd-primary)' : 'var(--ai-border-3)'}`,
    background: '#fff',
    color: value ? 'var(--ai-text-body)' : 'var(--vd-text-faint)',
    fontSize: sm ? 12.5 : 13,
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: disabled ? 'not-allowed' : 'pointer',
    minWidth,
    boxShadow: open ? '0 0 0 3px rgba(0,120,207,0.18)' : 'none',
    transition: 'border-color .14s ease, box-shadow .16s ease',
    opacity: disabled ? 0.6 : 1,
    ...style,
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
        style={triggerStyle}
      >
        {leading}
        <span style={{ flex: '1 1 auto', textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {selected ? selected.label ?? selected.value : placeholder}
        </span>
        <IconChevronDown
          size={sm ? 13 : 14}
          style={{ flex: '0 0 auto', color: 'var(--ai-text-faint)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .18s ease' }}
        />
      </button>

      {open && rect &&
        (() => {
          // Estimate the menu height so we can flip it above the trigger when
          // there isn't enough room below (e.g. a rows-per-page picker sitting
          // in a table footer near the bottom of the viewport).
          const GAP = 6;
          const estHeight = Math.min(288, opts.length * 40 + 12);
          const spaceBelow = viewport.h - rect.bottom - GAP;
          const spaceAbove = rect.top - GAP;
          const dropUp = spaceBelow < estHeight && spaceAbove > spaceBelow;
          const maxH = Math.max(120, Math.min(288, (dropUp ? spaceAbove : spaceBelow) - 4));
          return createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={`${listboxId}-opt-${activeIdx}`}
            onKeyDown={onMenuKey}
            style={{
              position: 'fixed',
              top: dropUp ? undefined : rect.bottom + GAP,
              bottom: dropUp ? viewport.h - rect.top + GAP : undefined,
              left: align === 'right' ? undefined : rect.left,
              right: align === 'right' ? viewport.w - (rect.left + rect.width) : undefined,
              minWidth: Math.max(rect.width, 168),
              maxHeight: maxH,
              overflowY: 'auto',
              margin: 0,
              padding: 5,
              listStyle: 'none',
              background: '#fff',
              border: '1px solid var(--vd-border-strong)',
              borderRadius: 12,
              boxShadow: 'var(--vd-shadow-lift)',
              zIndex: 1000,
              outline: 'none',
              animation: 'vdMenuIn .14s cubic-bezier(.22,1,.36,1)',
              transformOrigin: dropUp ? 'bottom' : 'top',
            }}
          >
            {opts.map((o, i) => {
              const isSel = o.value === value;
              const isActive = i === activeIdx;
              return (
                <li
                  key={o.value}
                  id={`${listboxId}-opt-${i}`}
                  role="option"
                  aria-selected={isSel}
                  onMouseEnter={() => setActiveIdx(i)}
                  onClick={() => commit(i)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 11px',
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: isSel ? 600 : 500,
                    color: isSel ? 'var(--vd-primary)' : 'var(--ai-text-body)',
                    background: isSel ? '#EAF3FB' : isActive ? '#F4F8FC' : 'transparent',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{ flex: '1 1 auto' }}>{o.label ?? o.value}</span>
                  {isSel && <IconCheckSquare size={16} style={{ flex: '0 0 auto', color: 'var(--vd-primary)' }} />}
                </li>
              );
            })}
          </ul>,
          document.body,
          );
        })()}
    </>
  );
}
