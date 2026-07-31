import type { CSSProperties } from 'react';
import type { Priority } from '../types';
import { SEVERITY_STYLES } from '../data/priorities';
import {
  IconAlertTriangle,
  IconClock,
  IconNetwork,
  IconFileDoc,
  IconCircleCheck,
  IconDatabase,
  IconX,
  IconBrackets,
  IconDownload,
} from './icons';

function priorityIcon(icon: Priority['icon'], size = 20) {
  switch (icon) {
    case 'alert':
      return <IconAlertTriangle size={size} />;
    case 'clock':
      return <IconClock size={size} />;
    case 'swap':
      return <IconSwap size={size} />;
    case 'doc':
    default:
      return <IconFileDoc size={size} />;
  }
}

function IconSwap({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3l4 4-4 4" />
      <path d="M21 7H7" />
      <path d="M7 21l-4-4 4-4" />
      <path d="M3 17h14" />
    </svg>
  );
}

function chipIcon(icon: 'trend' | 'clock' | 'network' | 'file' | 'check', size = 14) {
  switch (icon) {
    case 'trend':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 17 9 11l4 4 8-8" />
          <path d="M15 7h6v6" />
        </svg>
      );
    case 'clock':
      return <IconClock size={size} />;
    case 'network':
      return <IconNetwork size={size} />;
    case 'file':
      return <IconFileDoc size={size} />;
    case 'check':
      return <IconCircleCheck size={size} />;
  }
}

function evidenceIcon(icon: 'db' | 'check' | 'network' | 'file', size = 15) {
  switch (icon) {
    case 'db':
      return <IconDatabase size={size} />;
    case 'check':
      return <IconCircleCheck size={size} />;
    case 'network':
      return <IconNetwork size={size} />;
    case 'file':
      return <IconFileDoc size={size} />;
  }
}

interface PriorityDrawerProps {
  priority: Priority | null;
  onClose: () => void;
}

export function PriorityDrawer({ priority, onClose }: PriorityDrawerProps) {
  const open = priority != null;
  const sel = priority ?? null;

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          style={{ position: 'fixed', inset: 0, background: 'rgba(16,32,52,0.32)', backdropFilter: 'blur(1px)', zIndex: 60 }}
        />
      )}
      {open && sel && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            height: '100vh',
            width: 'min(460px,94vw)',
            background: '#fff',
            boxShadow: 'var(--vd-shadow-drawer)',
            zIndex: 61,
            display: 'flex',
            flexDirection: 'column',
            animation: 'vdDrawerIn .26s cubic-bezier(.22,1,.36,1)',
          }}
        >
          <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--vd-border-hairline)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <span
                  style={{
                    flex: '0 0 auto',
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    background: sel.iconBg,
                    color: sel.iconColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {priorityIcon(sel.icon)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>{sel.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', marginTop: 2 }}>{sel.meta}</div>
                </div>
              </div>
              <button
                aria-label="Close"
                onClick={onClose}
                className="vd-btn vd-btn-icon"
                style={{ width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
              >
                <IconX size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {(() => {
                const sev = SEVERITY_STYLES[sel.severity];
                return (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 11px',
                      borderRadius: 999,
                      background: sev.bg,
                      border: `1px solid ${sev.border}`,
                      fontSize: 12,
                      fontWeight: 600,
                      color: sev.color,
                    }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: sev.color }} />
                    {sel.severityLabel}
                  </span>
                );
              })()}
              <span style={{ padding: '4px 11px', borderRadius: 999, background: 'var(--vd-chip-bg)', color: 'var(--vd-chip-text)', fontSize: 12, fontWeight: 600 }}>
                SLA {sel.sla}
              </span>
              <span style={{ padding: '4px 11px', borderRadius: 999, background: 'var(--vd-chip-bg)', color: 'var(--vd-chip-text)', fontSize: 12, fontWeight: 500 }}>
                State: {sel.state}
              </span>
            </div>
          </div>

          <div className="vd-scroll" style={{ flex: '1 1 auto', overflowY: 'auto', padding: '20px 22px' }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase' }}>
              Why this needs attention
            </div>
            <p style={{ fontSize: 13.5, color: '#3A4553', marginTop: 8, lineHeight: 1.55 }}>{sel.why}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
              {sel.chips.map((chip, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    border: '1px solid #E7EDF2',
                    borderRadius: 11,
                    background: '#F9FBFC',
                  }}
                >
                  <span
                    style={{
                      flex: '0 0 auto',
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      background: 'var(--vd-blue-tint-bg, #EAF1F7)',
                      color: 'var(--vd-teal-deep)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {chipIcon(chip.icon)}
                  </span>
                  <span style={{ fontSize: 12.5, color: '#3A4553' }}>{chip.label}</span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase', marginTop: 20 }}>
              Recommended action
            </div>
            <div style={{ marginTop: 8, background: 'var(--vd-insight-bg)', border: '1px solid var(--vd-insight-border)', borderRadius: 13, padding: 14 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: '#2A3340', lineHeight: 1.5 }}>{sel.recommended}</p>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 10,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: '#fff',
                  border: '1px solid #CFE3F4',
                  color: 'var(--vd-link)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l1.9 5.6L19.5 9.5 14 11.4 12 17l-2-5.6L4.5 9.5 10 7.6 12 2Z" />
                </svg>
                AI confidence {sel.confidence}%
              </span>
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase', marginTop: 20 }}>
              Asset context
            </div>
            <div style={{ marginTop: 8, border: '1px solid #E7EDF2', borderRadius: 13, overflow: 'hidden' }}>
              {sel.context.map((row, i) => (
                <div
                  key={row.k}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '9px 13px',
                    borderTop: i === 0 ? 'none' : '1px solid #F1F4F7',
                  }}
                >
                  <span style={{ fontSize: 12.5, color: 'var(--vd-text-muted)' }}>{row.k}</span>
                  <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--vd-text-heading)' }}>
                    {row.isLink ? <a href="#">{row.v}</a> : row.v}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase', marginTop: 20 }}>
              Supporting evidence
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
              {sel.evidence.map((ev, i) => (
                <button
                  key={i}
                  className="vd-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 11,
                    padding: '10px 12px',
                    border: '1px solid var(--vd-border)',
                    borderRadius: 11,
                    background: '#fff',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <span
                    style={{
                      flex: '0 0 auto',
                      width: 30,
                      height: 30,
                      borderRadius: 9,
                      background: 'var(--vd-blue-tint-bg, #EAF1F7)',
                      color: 'var(--vd-teal-deep)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {evidenceIcon(ev.icon)}
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13.5, fontWeight: 500, color: 'var(--vd-text-heading)' }}>{ev.name}</span>
                    <span style={{ display: 'block', fontSize: 12, color: ev.verified ? 'var(--vd-green)' : 'var(--vd-text-muted)', fontWeight: ev.verified ? 600 : 400 }}>
                      {ev.meta}
                    </span>
                  </span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--vd-text-faint)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
              ))}
            </div>

            <details style={{ marginTop: 20, border: '1px solid var(--vd-border)', borderRadius: 11, overflow: 'hidden' }}>
              <summary
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '11px 14px',
                  background: '#F9FBFC',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#3A4553',
                  listStyle: 'none',
                }}
              >
                <IconBrackets size={16} />
                Raw event payload (JSON)
              </summary>
              <pre
                style={{
                  margin: 0,
                  padding: 14,
                  background: 'var(--vd-json-bg)',
                  color: 'var(--vd-json-text)',
                  fontFamily: "'DM Mono', ui-monospace, monospace",
                  fontSize: 11.5,
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(sel.json, null, 2)}
              </pre>
            </details>

            <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase', marginTop: 20 }}>
              Related activity
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
              <button className="vd-btn" style={relatedBtnStyle}>
                <span style={{ ...relatedIconStyle, background: 'var(--vd-orange-bg)', color: 'var(--vd-orange)' }}>
                  <IconClock size={15} />
                </span>
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: 13.5, fontWeight: 500, color: 'var(--vd-text-heading)' }}>
                    Lifecycle alert · EOL exposure
                  </span>
                  <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-muted)' }}>ALT-2041 · opened 2 days ago</span>
                </span>
              </button>
              <button className="vd-btn" style={relatedBtnStyle}>
                <span style={{ ...relatedIconStyle, background: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' }}>
                  <IconCircleCheck size={15} />
                </span>
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: 13.5, fontWeight: 500, color: 'var(--vd-text-heading)' }}>Compliance trace</span>
                  <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-muted)' }}>SOC 2 · evidence verified</span>
                </span>
              </button>
            </div>
          </div>

          <div style={{ padding: '14px 22px', borderTop: '1px solid var(--vd-border-hairline)' }}>
            <button className="vd-btn vd-btn-primary" style={{ width: '100%', padding: '11px 16px', borderRadius: 11, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              Review findings
            </button>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="vd-btn vd-btn-outline" style={{ flex: 1, padding: '10px 14px', borderRadius: 11, fontSize: 13.5 }}>
                Open lifecycle alerts
              </button>
              <button aria-label="Download asset record" title="Download asset record" className="vd-btn vd-btn-icon" style={{ width: 42, height: 42, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconDownload size={16} />
              </button>
            </div>
          </div>

          <div style={{ padding: '14px 22px', borderTop: '1px solid var(--vd-border-hairline)', display: 'flex', gap: 8 }}>
            <button className="vd-btn vd-btn-outline" style={{ flex: 1, padding: '10px 14px', borderRadius: 11, fontSize: 13.5 }}>
              Dismiss 24h
            </button>
            <button className="vd-btn vd-btn-outline" style={{ flex: 1, padding: '10px 14px', borderRadius: 11, fontSize: 13.5 }}>
              View device
            </button>
            <button className="vd-btn vd-btn-primary" style={{ flex: 2, padding: '10px 14px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              Create remediation
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const relatedBtnStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 11,
  padding: '10px 12px',
  border: '1px solid var(--vd-border)',
  borderRadius: 11,
  background: '#fff',
  width: '100%',
};

const relatedIconStyle: CSSProperties = {
  flex: '0 0 auto',
  width: 30,
  height: 30,
  borderRadius: 9,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
