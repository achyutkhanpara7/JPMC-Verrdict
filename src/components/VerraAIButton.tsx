import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconSparkle2, IconX, IconArrowUpRight } from './icons';

/**
 * Floating Verra AI assistant. Fixed bottom-right (kept clear of primary
 * actions), opens a lightweight assistant panel with suggested prompts —
 * a realistic placeholder consistent with the rest of the application.
 */
export function VerraAIButton({ suggestions }: { suggestions?: string[] }) {
  const [open, setOpen] = useState(false);
  // Hide the FAB while a drawer/modal is open so it never covers their
  // footer actions (both lock body scroll via overflow:hidden).
  const [obscured, setObscured] = useState(false);
  useEffect(() => {
    const check = () => setObscured(document.body.style.overflow === 'hidden');
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    return () => obs.disconnect();
  }, []);

  const prompts = suggestions ?? [
    'Which platforms should I remediate first?',
    'Summarize this week’s lifecycle risk',
    'Draft a remediation plan for Cisco Catalyst 9300',
  ];

  // A drawer/modal is open — step aside so we don't overlap its actions.
  if (obscured) return null;

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Open Verra AI assistant"
        className="vd-btn"
        style={{ position: 'fixed', bottom: 22, right: 22, zIndex: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, width: 66, height: 66, borderRadius: 20, border: 'none', background: 'var(--vd-avatar-grad)', color: '#fff', boxShadow: 'var(--vd-shadow-fab)' }}
      >
        <IconSparkle2 size={22} />
        <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 0.3 }}>Verra AI</span>
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-label="Verra AI assistant"
            style={{ position: 'fixed', bottom: 100, right: 22, zIndex: 71, width: 'min(340px,92vw)', background: '#fff', border: '1px solid var(--vd-border-strong)', borderRadius: 16, boxShadow: 'var(--vd-shadow-lift)', overflow: 'hidden', animation: 'vdMenuIn .16s cubic-bezier(.22,1,.36,1)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'var(--vd-avatar-grad)', color: '#fff' }}>
              <IconSparkle2 size={18} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 14.5 }}>Verra AI</div>
                <div style={{ fontSize: 11, opacity: 0.82 }}>Lifecycle copilot</div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close assistant" className="vd-btn" style={{ width: 28, height: 28, borderRadius: 8, border: 'none', background: 'rgba(255,255,255,0.16)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconX size={14} /></button>
            </div>
            <div style={{ padding: 16 }}>
              <div style={{ fontSize: 12.5, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>Ask about lifecycle risk, milestones, or remediation. Try:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                {prompts.map((p) => (
                  <button key={p} className="vd-btn vd-btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between', textAlign: 'left', padding: '10px 12px', borderRadius: 10, fontSize: 12.5, fontWeight: 500, color: 'var(--vd-text-body)' }}>
                    {p} <IconArrowUpRight size={13} style={{ color: 'var(--vd-primary)', flex: '0 0 auto' }} />
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, padding: '10px 12px', border: '1px solid var(--ai-border-3)', borderRadius: 10 }}>
                <input placeholder="Ask Verra…" style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: 'var(--ai-text-body)', width: '100%' }} />
                <IconArrowUpRight size={15} style={{ color: 'var(--vd-text-faint)' }} />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
