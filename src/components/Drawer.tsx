import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface DrawerProps {
  /** id of the heading element inside `children` that names the dialog */
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
  /** panel width; defaults to a right-side detail drawer width */
  width?: number | string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Shared right-side drawer primitive.
 *
 * Behaviour: dismissible via overlay click and Escape; focus is trapped while
 * open and restored to the previously-focused element on close. Renders with
 * role="dialog" + aria-modal and is labelled by the `labelledBy` heading id.
 * Consumers supply the full panel content (header / body / footer).
 */
export function Drawer({ labelledBy, onClose, children, width = 'min(460px,94vw)' }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;

    // Move focus into the panel (first focusable, else the panel itself).
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus();

    // Lock background scroll while open.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusable.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === firstEl || active === panel)) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && active === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      restoreRef.current?.focus?.();
    };
  }, [onClose]);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(16,32,52,0.32)',
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
          zIndex: 60,
        }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          height: '100vh',
          width,
          background: '#fff',
          boxShadow: 'var(--vd-shadow-drawer)',
          zIndex: 61,
          display: 'flex',
          flexDirection: 'column',
          outline: 'none',
          animation: 'vdDrawerIn .26s cubic-bezier(.22,1,.36,1)',
        }}
      >
        {children}
      </div>
    </>
  );
}
