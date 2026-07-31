import type { ReactNode } from 'react';
import type { ChangeRecord } from '../../types';
import { verdictPill, evidenceIconColor, pillBase } from './verdictStyles';
import {
  IconX,
  IconRefresh,
  IconSparkle,
  IconExternal,
  IconCircleCheck,
  IconAlertTriangle,
  IconInfo,
  IconLink,
  IconClock,
  IconFileDoc,
} from '../../components/icons';

interface ChangeDrawerProps {
  record: ChangeRecord | null;
  onClose: () => void;
  onRescan: (id: string) => void;
  rescanning: boolean;
}

export function ChangeDrawer({ record: r, onClose, onRescan, rescanning }: ChangeDrawerProps) {
  const open = r != null;
  return (
    <>
      {open && (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(16,32,52,0.32)', backdropFilter: 'blur(1px)', zIndex: 60 }} />
      )}
      {open && r && (
        <div
          role="dialog"
          aria-label={`Change record ${r.id}`}
          style={{
            position: 'fixed', top: 0, right: 0, height: '100vh', width: 'min(480px,96vw)',
            background: '#fff', boxShadow: 'var(--vd-shadow-drawer)', zIndex: 61,
            display: 'flex', flexDirection: 'column', animation: 'vdDrawerIn .26s cubic-bezier(.22,1,.36,1)',
          }}
        >
          {/* header */}
          <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--vd-border-hairline)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>Change record</span>
            <button aria-label="Close" onClick={onClose} className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconX size={15} />
            </button>
          </div>

          <div className="vd-scroll" style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 22, color: 'var(--vd-text-heading)' }}>{r.id}</span>
              {(() => {
                const vp = verdictPill(r.verdict);
                const label = r.verdict === 'Gap' ? 'Evidence gap' : r.verdict === 'Review' ? 'Needs review' : 'Compliant';
                return <span style={{ ...pillBase, background: vp.bg, border: `1px solid ${vp.border}`, color: vp.color }}>{label}</span>;
              })()}
            </div>
            <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--vd-text-body)', lineHeight: 1.5 }}>{r.summary}</p>

            {r.jira && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)' }}>External ref</div>
                <a href="#" onClick={(e) => e.preventDefault()} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 3, fontSize: 13.5, fontWeight: 600 }}>
                  Jira {r.jira} <IconExternal size={12} />
                </a>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '4px 12px', marginTop: 16 }}>
              <Meta k="Group" v={r.group} />
              <Meta k="Category" v={r.category} />
              <Meta k="Severity" v={r.risk} vColor={r.risk === 'High' ? 'var(--vd-red-text)' : r.risk === 'Medium' ? 'var(--vd-amber-text)' : 'var(--vd-green-text)'} />
              <Meta k="Last scanned" v={r.lastScanned.replace('Jul 13, 2026 ', '')} />
            </div>

            <Section title="Evidence checks">
              <div style={{ border: '1px solid var(--vd-border)', borderRadius: 12, overflow: 'hidden' }}>
                {r.checks.map((c, i) => {
                  const color = evidenceIconColor(c.state);
                  const isGap = c.state === 'Gap';
                  return (
                    <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderTop: i === 0 ? 'none' : '1px solid var(--vd-border-row)' }}>
                      <span style={{ color, display: 'flex', flex: '0 0 auto' }}>
                        {isGap ? <IconAlertTriangle size={17} /> : <IconCircleCheck size={17} />}
                      </span>
                      <span style={{ flex: 1, fontSize: 13.5, color: 'var(--vd-text-body)' }}>{c.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color }}>{c.state}</span>
                    </div>
                  );
                })}
              </div>
            </Section>

            {r.whyAttention && (
              <div style={{ marginTop: 16, display: 'flex', gap: 10, padding: 14, background: 'var(--vd-insight-bg)', border: '1px solid var(--vd-insight-border)', borderRadius: 13 }}>
                <IconInfo size={17} style={{ color: 'var(--vd-primary)', flex: '0 0 auto', marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--vd-text-heading)' }}>Why this needs attention</div>
                  <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>{r.whyAttention}</p>
                </div>
              </div>
            )}

            <Section title="Source evidence">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                <SourceRow icon={<IconLink size={15} />} label="ServiceNow change" link={r.id} />
                <SourceRow icon={<IconClock size={15} />} label="Created" value={r.created} />
                <SourceRow icon={<IconClock size={15} />} label="Last updated" value={r.lastUpdated} />
                <SourceRow icon={<IconFileDoc size={15} />} label="Evidence reference" link={r.evidenceRef} />
              </div>
            </Section>

            <Section title="Audit trail">
              <div style={{ position: 'relative', paddingLeft: 6 }}>
                {r.audit.map((a, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: i === r.audit.length - 1 ? 0 : 18, position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: '0 0 auto' }}>
                      <span style={{ width: 11, height: 11, borderRadius: '50%', border: '2px solid var(--vd-primary)', background: '#fff', flex: '0 0 auto', marginTop: 2 }} />
                      {i !== r.audit.length - 1 && <span style={{ width: 2, flex: 1, background: 'var(--vd-border-strong)', marginTop: 2 }} />}
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--vd-text-muted)' }}>{a.time}</div>
                      <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--vd-text-heading)', marginTop: 1 }}>{a.event}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </div>

          {/* footer */}
          <div style={{ padding: '14px 22px', borderTop: '1px solid var(--vd-border-hairline)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="vd-btn vd-btn-primary" style={{ padding: '11px 16px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--vd-shadow-primary-btn)' }}>
              <IconSparkle size={15} />
              Propose remediation
            </button>
            <button onClick={() => onRescan(r.id)} disabled={rescanning} className="vd-btn vd-btn-outline" style={{ padding: '11px 16px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8 }}>
              <IconRefresh size={15} style={{ color: 'var(--vd-primary)', animation: rescanning ? 'vdSpin .9s linear infinite' : undefined }} />
              {rescanning ? 'Rescanning…' : 'Rescan record'}
            </button>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600 }}>
              View full record <IconExternal size={13} />
            </a>
          </div>
        </div>
      )}
    </>
  );
}

function Meta({ k, v, vColor }: { k: string; v: string; vColor?: string }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)' }}>{k}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: vColor ?? 'var(--vd-text-body)', marginTop: 2 }}>{v}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: 22 }}>
      <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)', marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}

function SourceRow({ icon, label, value, link }: { icon: ReactNode; label: string; value?: string; link?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ color: 'var(--vd-text-faint)', display: 'flex', flex: '0 0 auto' }}>{icon}</span>
      <span style={{ fontSize: 13, color: 'var(--vd-text-secondary)', flex: 1 }}>{label}</span>
      {link ? (
        <a href="#" onClick={(e) => e.preventDefault()} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600 }}>
          {link} <IconExternal size={12} />
        </a>
      ) : (
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--vd-text-body)' }}>{value}</span>
      )}
    </div>
  );
}
