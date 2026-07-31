import { useMemo, useState } from 'react';
import type { PlatformRow } from './data';
import { Modal } from '../../components/Modal';
import { SevBadge } from './bits';
import { useLifecycle } from './LifecycleContext';
import { IconX, IconBrackets, IconNetwork } from '../../components/icons';

export interface MilestoneFocus {
  platform: PlatformRow;
  milestone: string; // e.g. 'EOVS'
  count: number;
}

const CITIES = ['New York', 'Dallas', 'Chicago', 'London', 'Phoenix', 'San Francisco', 'Austin', 'Denver'];

/**
 * Platform-device modal opened from a matrix count cell (or the "review
 * highest-risk" CTA). Lists the affected devices for the platform × milestone,
 * supports selecting devices, and hands off to the remediation bundle flow.
 */
export function PlatformDeviceModal({ focus, onClose, onBuildBundle }: { focus: MilestoneFocus; onClose: () => void; onBuildBundle: () => void }) {
  const lc = useLifecycle();
  const { platform, milestone, count } = focus;

  const devices = useMemo(
    () =>
      Array.from({ length: Math.min(count, 12) }, (_, i) => ({
        host: `${platform.vendor.slice(0, 3).toUpperCase()}-${milestone}-${String(i + 1).padStart(2, '0')}`,
        location: CITIES[i % CITIES.length],
        env: i % 3 === 0 ? 'Production' : i % 3 === 1 ? 'DMZ' : 'Access',
        risk: (i < 2 ? 'Critical' : i < 5 ? 'High' : 'Medium') as PlatformRow['risk'],
      })),
    [platform, milestone, count],
  );

  const [selected, setSelected] = useState<Set<string>>(new Set(devices.map((d) => d.host)));

  return (
    <Modal labelledBy="pdm-title" onClose={onClose} width="min(620px,96vw)">
      <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--ai-border-2)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h3 id="pdm-title" style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 700, fontSize: 19, color: 'var(--vd-text-heading)' }}>{platform.platform}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '3px 10px', borderRadius: 999 }}>{milestone} · {count} devices</span>
            <SevBadge level={platform.risk} subtle />
            <span style={{ fontSize: 12.5, color: 'var(--vd-text-muted)' }}>{platform.vendor} · {platform.affectedServices} affected services</span>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close" className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconX size={15} /></button>
      </div>

      <div className="vd-scroll" style={{ maxHeight: '52vh', overflowY: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '32px 1.6fr 1.3fr 1fr', gap: 8, padding: '10px 22px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase' }}>
          <span><input type="checkbox" checked={selected.size === devices.length} onChange={() => setSelected((s) => (s.size === devices.length ? new Set() : new Set(devices.map((d) => d.host))))} aria-label="Select all" style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15 }} /></span>
          <span>Device</span><span>Location</span><span>Severity</span>
        </div>
        {devices.map((d) => {
          const sel = selected.has(d.host);
          return (
            <label key={d.host} style={{ display: 'grid', gridTemplateColumns: '32px 1.6fr 1.3fr 1fr', gap: 8, alignItems: 'center', padding: '12px 22px', borderBottom: '1px solid var(--ai-border-2)', cursor: 'pointer' }}>
              <span><input type="checkbox" checked={sel} onChange={() => setSelected((s) => { const n = new Set(s); if (n.has(d.host)) n.delete(d.host); else n.add(d.host); return n; })} aria-label={`Select ${d.host}`} style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15 }} /></span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: 'var(--vd-primary)' }}><IconNetwork size={14} style={{ color: 'var(--ai-text-faint)' }} /> {d.host}</span>
              <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)' }}>{d.location} · {d.env}</span>
              <span><SevBadge level={d.risk} subtle /></span>
            </label>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 22px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12.5, color: 'var(--vd-text-muted)' }}>{selected.size} of {devices.length} selected</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
          <button onClick={onClose} className="vd-btn vd-btn-outline" style={{ padding: '10px 16px', borderRadius: 10, fontSize: 13.5 }}>Close</button>
          <button
            onClick={() => { lc.pushToast(`${selected.size} ${platform.platform} devices added to a remediation draft`, 'success'); onBuildBundle(); }}
            disabled={selected.size === 0}
            className="vd-btn vd-btn-primary"
            style={{ padding: '10px 18px', borderRadius: 10, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8, opacity: selected.size === 0 ? 0.55 : 1, boxShadow: 'var(--vd-shadow-primary-btn)' }}
          >
            <IconBrackets size={15} /> Build remediation bundle
          </button>
        </div>
      </div>
    </Modal>
  );
}
