import type { ReactNode } from 'react';
import { Drawer } from '../../components/Drawer';
import { ragForRate, trendWeekly, artifactBreakdown } from './data';
import type { ProductGroup, Control, Rag } from './data';
import {
  IconX, IconNetwork, IconShieldCheck, IconCircleCheck,
} from '../../components/icons';

const RAG_C: Record<Rag, { bg: string; border: string; color: string; label: string }> = {
  green: { bg: 'var(--vd-green-bg)', border: 'var(--vd-green-border)', color: 'var(--vd-green-text)', label: 'GREEN' },
  amber: { bg: 'var(--vd-amber-bg)', border: 'var(--vd-amber-border)', color: 'var(--vd-amber-text)', label: 'AMBER' },
  red: { bg: 'var(--vd-red-bg)', border: 'var(--vd-red-border)', color: 'var(--vd-red-text)', label: 'RED' },
};

function RagBadge({ rag }: { rag: Rag }) {
  const c = RAG_C[rag];
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, padding: '3px 9px', borderRadius: 999, background: c.bg, border: `1px solid ${c.border}`, color: c.color }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: c.color }} />{c.label}</span>;
}

/** Compact SVG sparkline for the drill-down trend. */
function MiniTrend({ values }: { values: number[] }) {
  const max = Math.max(...values), min = Math.min(...values);
  const range = max - min || 1;
  const w = 300, h = 64;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / range) * (h - 12) - 6}`).join(' ');
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: 'block' }} aria-hidden="true">
      <polyline points={pts} fill="none" stroke="var(--vd-primary)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-heading)', textTransform: 'uppercase', marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}

function StatRow({ k, v, tone }: { k: string; v: string; tone?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--vd-border-row)', fontSize: 13 }}>
      <span style={{ color: 'var(--vd-text-muted)' }}>{k}</span>
      <span style={{ fontWeight: 600, color: tone ?? 'var(--vd-text-heading)' }}>{v}</span>
    </div>
  );
}

export function TrendDrawer({ group, control, onClose, onViewRecords }: { group?: ProductGroup; control?: Control; onClose: () => void; onViewRecords: () => void }) {
  if (group) {
    const rag = ragForRate(group.overall);
    return (
      <Drawer labelledBy="trend-drawer-title" onClose={onClose} width="min(480px,96vw)">
        <div style={{ padding: '18px 22px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-secondary)' }}>Product group</span>
            <button aria-label="Close" onClick={onClose} className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconX size={15} /></button>
          </div>
          <div style={{ marginTop: 12 }}><RagBadge rag={rag} /></div>
          <h2 id="trend-drawer-title" style={{ margin: '10px 0 0', fontFamily: 'Outfit', fontWeight: 700, fontSize: 21, color: 'var(--vd-text-heading)' }}>{group.group}</h2>
          <div style={{ fontSize: 13, color: 'var(--vd-text-muted)', marginTop: 3 }}>{group.region} · {group.failed} of {group.total} changes with gaps</div>
        </div>
        <div className="vd-scroll" style={{ flex: '1 1 auto', overflowY: 'auto', padding: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <MetricTile value={`${group.overall}%`} label="Overall gap rate" tone="var(--vd-red)" />
            <MetricTile value={`${group.failed}/${group.total}`} label="Failed / total" />
          </div>
          <Section title="Historical failure trend">
            <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 12, padding: '14px 14px 6px' }}>
              <MiniTrend values={trendWeekly.map((t) => t.current + (group.overall - 67))} />
              <div style={{ fontSize: 11.5, color: 'var(--vd-text-faint)', marginTop: 6 }}>Weekly gap rate · last 12 weeks · trend {group.trend === 'up' ? 'worsening ↑' : group.trend === 'down' ? 'improving ↓' : 'stable →'}</div>
            </div>
          </Section>
          <Section title="Artifact breakdown">
            {artifactBreakdown.map((a) => (
              <div key={a.type} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ width: 92, fontSize: 12.5, color: 'var(--vd-text-secondary)' }}>{a.type}</span>
                <span style={{ flex: 1, height: 8, borderRadius: 999, background: 'var(--vd-app-bg)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${a.rate}%`, background: a.rate >= 35 ? 'var(--vd-red)' : a.rate >= 15 ? 'var(--vd-orange)' : 'var(--vd-green)' }} /></span>
                <span style={{ width: 36, textAlign: 'right', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{a.rate}%</span>
              </div>
            ))}
          </Section>
          <Section title="Affected controls">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['CORE-1405', 'CORE-1404'].map((c) => (
                <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '4px 11px', borderRadius: 999 }}><IconShieldCheck size={13} /> {c}</span>
              ))}
            </div>
          </Section>
        </div>
        <DrawerFooter onViewRecords={onViewRecords} onClose={onClose} />
      </Drawer>
    );
  }

  if (control) {
    const failed = control.applicable - control.passed;
    return (
      <Drawer labelledBy="trend-drawer-title" onClose={onClose} width="min(480px,96vw)">
        <div style={{ padding: '18px 22px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-secondary)' }}>Catalog control</span>
            <button aria-label="Close" onClick={onClose} className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconX size={15} /></button>
          </div>
          <div style={{ marginTop: 12 }}><RagBadge rag={control.rag} /></div>
          <h2 id="trend-drawer-title" style={{ margin: '10px 0 0', fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, color: 'var(--vd-text-heading)' }}>{control.id}</h2>
          <div style={{ fontSize: 13.5, color: 'var(--vd-text-secondary)', marginTop: 4 }}>{control.title}</div>
        </div>
        <div className="vd-scroll" style={{ flex: '1 1 auto', overflowY: 'auto', padding: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <MetricTile value={String(control.applicable)} label="Applicable" />
            <MetricTile value={String(control.passed)} label="Passed" tone="var(--vd-green)" />
            <MetricTile value={String(failed)} label="Failed" tone="var(--vd-red)" />
          </div>
          <Section title="Pass-rate history">
            <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 12, padding: '14px 14px 6px' }}>
              <MiniTrend values={[control.passRate + 8, control.passRate + 5, control.passRate + 6, control.passRate + 2, control.passRate + 1, control.passRate]} />
              <div style={{ fontSize: 11.5, color: 'var(--vd-text-faint)', marginTop: 6 }}>Pass rate now <b style={{ color: 'var(--vd-text-heading)' }}>{control.passRate}%</b> · {control.trend === 'down' ? 'declining ↓' : 'stable →'}</div>
            </div>
          </Section>
          <Section title="Related product groups">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {control.groups.map((g) => <span key={g} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--vd-text-secondary)', background: 'var(--vd-app-bg)', padding: '4px 11px', borderRadius: 999 }}><IconNetwork size={13} /> {g}</span>)}
            </div>
          </Section>
          <Section title="Regulatory mapping">
            {control.regs.map((r) => (
              <div key={r} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: 'var(--vd-text-body)', marginBottom: 8 }}><IconCircleCheck size={15} style={{ color: 'var(--vd-green)', flex: '0 0 auto', marginTop: 1 }} /> {r}</div>
            ))}
          </Section>
          <StatRow k="Failed records" v={`${failed}`} tone="var(--vd-red-text)" />
        </div>
        <DrawerFooter onViewRecords={onViewRecords} onClose={onClose} />
      </Drawer>
    );
  }
  return null;
}

function MetricTile({ value, label, tone }: { value: string; label: string; tone?: string }) {
  return (
    <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 11, padding: '12px 13px' }}>
      <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, color: tone ?? 'var(--vd-text-heading)' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--vd-text-muted)', marginTop: 2 }}>{label}</div>
    </div>
  );
}


function DrawerFooter({ onViewRecords, onClose }: { onViewRecords: () => void; onClose: () => void }) {
  return (
    <div style={{ padding: '14px 22px', borderTop: '1px solid var(--ai-border-2)', display: 'flex', alignItems: 'center', gap: 10 }}>
      <button onClick={onViewRecords} className="vd-btn vd-btn-primary" style={{ padding: '10px 16px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 7, boxShadow: 'var(--vd-shadow-primary-btn)' }}>
        View affected records
      </button>
      <button onClick={onClose} className="vd-btn vd-btn-ghost" style={{ marginLeft: 'auto', padding: '10px 14px', borderRadius: 11, fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>Close</button>
    </div>
  );
}
