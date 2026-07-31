import { useEffect } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { Asset } from '../../types';
import { RISK_STYLES } from '../../data/assetIntelligence';
import { SegmentBar } from '../../components/AssetVisuals';
import { lifecycleFromMonths } from '../../lib/lifecycle';
import {
  IconX,
  IconPulse,
  IconClock,
  IconNetwork,
  IconShieldCheck,
  IconLightbulb,
  IconCircleCheck,
  IconDownload,
} from '../../components/icons';

interface AssetDrawerProps {
  asset: Asset;
  onClose: () => void;
}

export function AssetDrawer({ asset: a, onClose }: AssetDrawerProps) {
  const risk = RISK_STYLES[a.risk];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(16,32,52,0.32)', backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)', zIndex: 60 }}
      />
      <div
        role="dialog"
        aria-label={`${a.host} details`}
        style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: 'min(460px,94vw)', background: '#fff', boxShadow: 'var(--vd-shadow-drawer)', zIndex: 61, display: 'flex', flexDirection: 'column', animation: 'vdDrawerIn .26s cubic-bezier(.22,1,.36,1)' }}
      >
      <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--ai-border-2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 19, color: 'var(--vd-text-heading)' }}>{a.host}</div>
            <span style={{ display: 'inline-block', marginTop: 8, fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: risk.bg, color: risk.color }}>
              {a.risk}
            </span>
          </div>
          <button aria-label="Close" onClick={onClose} className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
            <IconX size={15} />
          </button>
        </div>
        <div style={{ fontSize: 13, color: 'var(--ai-text-secondary)', marginTop: 10 }}>{a.model} · {a.version}</div>
        <div style={{ fontSize: 13, color: 'var(--ai-text-faint)', marginTop: 2 }}>{a.location} / {a.zone}</div>
      </div>

      <div style={{ display: 'flex', gap: 4, padding: '0 20px', borderBottom: '1px solid var(--ai-border-2)' }}>
        <span style={{ padding: '11px 4px', fontSize: 13, fontWeight: 600, color: 'var(--vd-primary)', borderBottom: '2px solid var(--vd-primary)', marginRight: 18 }}>Summary</span>
        <span style={{ padding: '11px 4px', fontSize: 13, color: 'var(--ai-text-muted)', marginRight: 18 }}>Dependencies ({a.deps})</span>
        <span style={{ padding: '11px 4px', fontSize: 13, color: 'var(--ai-text-muted)' }}>Evidence (5)</span>
      </div>

      <div className="vd-scroll" style={{ padding: 20, overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase' }}>Risk summary</div>
        <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)', marginTop: 8 }}>{a.riskTitle}</div>
        <p style={{ fontSize: 13, color: '#3D4A63', marginTop: 6, lineHeight: 1.55 }}>{a.riskDesc}</p>

        <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 12, marginTop: 16, overflow: 'hidden' }}>
          <MetricRow icon={<IconPulse size={15} />}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: a.condColor }} />
              <span style={{ color: a.condColor, fontWeight: 600 }}>{a.condition}</span>
            </span>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ai-text-muted)' }}>{a.condMeta}</span>
          </MetricRow>
          <MetricRow icon={<IconClock size={15} />}>
            <span style={{ color: lifecycleFromMonths(a.lifecycleMonths).color, fontWeight: 600 }}>{a.lifecycle}</span>
            <span style={{ marginLeft: 'auto' }}>
              <SegmentBar months={a.lifecycleMonths} />
            </span>
          </MetricRow>
          <MetricRow icon={<IconNetwork size={15} />}>
            <span style={{ fontWeight: 700, color: 'var(--vd-text-heading)' }}>{a.deps}</span>
            <span style={{ color: 'var(--ai-text-muted)' }}>{a.depsLabel}</span>
          </MetricRow>
          <MetricRow icon={<IconShieldCheck size={15} />} noBorder>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'var(--vd-green-bg)', color: 'var(--vd-green-text)', fontSize: 11.5, fontWeight: 600, padding: '2px 8px', borderRadius: 999 }}>
              Parsed {a.parsed}%
            </span>
            <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5, color: 'var(--vd-green)', fontWeight: 600, fontSize: 12.5 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--vd-green)' }} />
              High
            </span>
          </MetricRow>
        </div>

        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase', marginTop: 20 }}>Overview</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px', marginTop: 8 }}>
          {a.overview.map((f) => (
            <div key={f.k}>
              <div style={{ fontSize: 11.5, color: 'var(--ai-text-muted)' }}>{f.k}</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ai-text-body)', marginTop: 2 }}>{f.v}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20, background: 'var(--ai-peach-bg)', border: '1px solid var(--ai-peach-border)', borderRadius: 13, padding: 14, display: 'flex', gap: 10 }}>
          <IconLightbulb size={18} style={{ color: 'var(--ai-peach-title)', flex: '0 0 auto', marginTop: 1 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ai-peach-title)' }}>Recommended action</div>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ai-peach-body)', lineHeight: 1.5 }}>{a.recommended}</p>
          </div>
        </div>

        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 0.6, color: 'var(--vd-text-label)', textTransform: 'uppercase', marginTop: 20 }}>Related activity</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
          <button className="vd-btn" style={activityBtnStyle}>
            <span style={{ ...activityIconStyle, background: 'var(--vd-orange-bg)', color: 'var(--vd-orange)' }}>
              <IconClock size={15} />
            </span>
            <span style={{ flex: 1, textAlign: 'left' }}>
              <span style={{ display: 'block', fontSize: 13.5, fontWeight: 500, color: 'var(--vd-text-heading)' }}>Lifecycle alert · EOL exposure</span>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-muted)' }}>ALT-2041 · opened 2 days ago</span>
            </span>
          </button>
          <button className="vd-btn" style={activityBtnStyle}>
            <span style={{ ...activityIconStyle, background: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' }}>
              <IconCircleCheck size={15} />
            </span>
            <span style={{ flex: 1, textAlign: 'left' }}>
              <span style={{ display: 'block', fontSize: 13.5, fontWeight: 500, color: 'var(--vd-text-heading)' }}>Compliance trace</span>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-muted)' }}>SOC 2 · evidence verified</span>
            </span>
          </button>
        </div>
      </div>

      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--ai-border-2)' }}>
        <button className="vd-btn vd-btn-primary" style={{ width: '100%', padding: '11px 16px', borderRadius: 11, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          Review findings
        </button>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="vd-btn vd-btn-outline" style={{ flex: 1, padding: '10px 14px', borderRadius: 11, fontSize: 13.5 }}>Open lifecycle alerts</button>
          <button aria-label="Download asset record" title="Download asset record" className="vd-btn vd-btn-icon" style={{ width: 42, height: 42, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconDownload size={16} />
          </button>
        </div>
      </div>
      </div>
    </>
  );
}

function MetricRow({ icon, children, noBorder }: { icon: ReactNode; children: ReactNode; noBorder?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderBottom: noBorder ? 'none' : '1px solid var(--ai-border-2)', fontSize: 13 }}>
      <span style={{ color: 'var(--ai-text-muted)', flex: '0 0 auto' }}>{icon}</span>
      {children}
    </div>
  );
}

const activityBtnStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 11,
  padding: '10px 12px',
  border: '1px solid var(--vd-border)',
  borderRadius: 11,
  background: '#fff',
  width: '100%',
};

const activityIconStyle: CSSProperties = {
  flex: '0 0 auto',
  width: 30,
  height: 30,
  borderRadius: 9,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
