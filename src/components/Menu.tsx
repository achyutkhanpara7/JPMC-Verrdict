import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean;
}

interface MenuProps {
  /** Render-prop for the trigger; receives props to spread onto a button. */
  trigger: (p: { open: boolean; toggle: () => void; ref: React.Ref<HTMLButtonElement> }) => ReactNode;
  items: MenuItem[];
  align?: 'left' | 'right';
  ariaLabel?: string;
}

/**
 * Accessible popup menu (used for "More actions"). Portalled so it never
 * clips; Arrow/Home/End/Enter/Esc keyboard support; outside-click and scroll
 * dismissal; focus returns to the trigger on close.
 */
export function Menu({ trigger, items, align = 'right', ariaLabel }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [rect, setRect] = useState<{ left: number; top: number; bottom: number; width: number; flip: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    // Estimate menu height; flip above the trigger when it would overflow.
    const estHeight = items.length * 40 + 12;
    const flip = r.bottom + 6 + estHeight > window.innerHeight && r.top - estHeight > 8;
    setRect({ left: r.left, top: r.top, bottom: r.bottom, width: r.width, flip });
  }, [items.length]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    setActiveIdx(0);
    const onScroll = () => place();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open, place]);

  useEffect(() => {
    if (open) menuRef.current?.focus();
  }, [open]);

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

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  const commit = (i: number) => {
    items[i]?.onSelect();
    close();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Home') { e.preventDefault(); setActiveIdx(0); }
    else if (e.key === 'End') { e.preventDefault(); setActiveIdx(items.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); commit(activeIdx); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <>
      {trigger({ open, toggle: () => setOpen((o) => !o), ref: triggerRef })}
      {open && rect &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={ariaLabel}
            tabIndex={-1}
            onKeyDown={onKey}
            style={{
              position: 'fixed',
              top: rect.flip ? undefined : rect.bottom + 6,
              bottom: rect.flip ? window.innerHeight - rect.top + 6 : undefined,
              left: align === 'right' ? undefined : rect.left,
              right: align === 'right' ? window.innerWidth - (rect.left + rect.width) : undefined,
              minWidth: 190,
              padding: 5,
              background: '#fff',
              border: '1px solid var(--vd-border-strong)',
              borderRadius: 12,
              boxShadow: 'var(--vd-shadow-lift)',
              zIndex: 2100,
              outline: 'none',
              animation: 'vdMenuIn .14s cubic-bezier(.22,1,.36,1)',
            }}
          >
            {items.map((it, i) => (
              <button
                key={it.label}
                role="menuitem"
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => commit(i)}
                className="vd-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  textAlign: 'left',
                  padding: '9px 11px',
                  borderRadius: 8,
                  border: 'none',
                  background: i === activeIdx ? (it.danger ? 'var(--vd-red-bg)' : '#F4F8FC') : 'transparent',
                  color: it.danger ? 'var(--vd-red-text)' : 'var(--ai-text-body)',
                  fontSize: 13.5,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {it.icon && <span style={{ flex: '0 0 auto', display: 'flex', color: it.danger ? 'var(--vd-red)' : 'var(--vd-text-faint)' }}>{it.icon}</span>}
                {it.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
