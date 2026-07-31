import { useState } from 'react';
import type { Priority, ViewState } from '../../types';
import { priorities as priorityData } from '../../data/priorities';
import { KpiCard } from '../../components/KpiCard';
import { PriorityDrawer } from '../../components/PriorityDrawer';
import { WorkQueue } from './WorkQueue';
import { RiskDonut } from './RiskDonut';
import {
  IconLayers,
  IconClock,
  IconAlertTriangle,
  IconTrendUp,
  IconRefresh,
  IconLock,
  IconSparkle2,
} from '../../components/icons';

interface OverviewPageProps {
  view: ViewState;
  onRetry: () => void;
}

export function OverviewPage({ view, onRetry }: OverviewPageProps) {
  const [selected, setSelected] = useState<Priority | null>(null);

  const isError = view === 'error';
  const isNoPermission = view === 'noPermission';
  const showContent = view === 'normal' || view === 'loading' || view === 'empty';
  const isLoading = view === 'loading';
  const isReady = view === 'normal' || view === 'empty';

  return (
    <>
      {isError && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '96px 24px' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--vd-red-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--vd-red-alt)', marginBottom: 18 }}>
            <IconAlertTriangle size={34} />
          </div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 20, color: 'var(--vd-text-heading)' }}>Unable to load governance data</div>
          <div style={{ fontSize: 14, color: 'var(--vd-text-secondary)', marginTop: 8, maxWidth: 420 }}>
            The estate service didn't respond. Your last snapshot was 2 minutes ago. Retry to fetch the latest posture.
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <button onClick={onRetry} className="vd-btn vd-btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 18px', borderRadius: 11, fontSize: 14 }}>
              <IconRefresh size={16} />
              Retry
            </button>
            <button className="vd-btn vd-btn-outline" style={{ padding: '11px 18px', borderRadius: 11, fontSize: 14 }}>View status page</button>
          </div>
        </div>
      )}

      {isNoPermission && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '96px 24px' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--vd-app-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--vd-text-secondary)', marginBottom: 18 }}>
            <IconLock size={34} />
          </div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 20, color: 'var(--vd-text-heading)' }}>You don't have access to this estate</div>
          <div style={{ fontSize: 14, color: 'var(--vd-text-secondary)', marginTop: 8, maxWidth: 440 }}>
            Overview for <strong style={{ color: '#3A4553' }}>Global Estate</strong> requires the <strong style={{ color: '#3A4553' }}>Governance Viewer</strong> role. Request access from your platform administrator to continue.
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <button className="vd-btn vd-btn-primary" style={{ padding: '11px 18px', borderRadius: 11, fontSize: 14 }}>Request access</button>
            <button className="vd-btn vd-btn-outline" style={{ padding: '11px 18px', borderRadius: 11, fontSize: 14 }}>Switch estate</button>
          </div>
        </div>
      )}

      {showContent && (
        <>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', padding: '4px 4px 0 8px' }}>
            <div>
              <h1 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 27, letterSpacing: -0.3, color: 'var(--vd-text-heading)' }}>
                Network Governance Dashboard
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 9, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--vd-text-secondary)' }}>
                  <IconLayers size={15} style={{ color: 'var(--vd-text-faint)' }} />
                  474 Assets
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--vd-text-secondary)' }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--vd-green)', boxShadow: '0 0 0 3px rgba(22,135,90,0.15)' }} />
                  Data fresh · updated 2 min ago
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 999, background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--vd-green)' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-green-text)' }}>All Systems Operational</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 14, marginTop: 18, padding: '0 4px' }}>
            {isLoading && [0, 1, 2, 3].map((i) => <div key={i} className="vd-skel" style={{ height: 118 }} />)}
            {isReady && (
              <>
                <KpiCard tone="info" icon={<IconLayers />} label="Assets Governed" value="474" sub="Devices under governance" />
                <KpiCard tone="warning" icon={<IconClock />} label="Active Lifecycle Alerts" value="339" sub="Awaiting acknowledgement" />
                <KpiCard tone="critical" icon={<IconAlertTriangle />} label="Devices at Lifecycle Risk" value="160" sub="206 alerts across 160 devices" />
                <KpiCard tone="warning" icon={<IconTrendUp />} label="Posture Score" value="68 / 100" sub="At Risk — below target" subColor="var(--vd-red-text)" />
              </>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.65fr) minmax(300px,1fr)', gap: 14, marginTop: 20, padding: '0 4px', alignItems: 'start' }}>
            <WorkQueue view={view} priorities={priorityData} selectedId={selected?.id ?? null} onSelect={setSelected} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {isLoading && <div className="vd-skel" style={{ height: 300, borderRadius: 18 }} />}
              {isReady && <RiskDonut />}
            </div>
          </div>
        </>
      )}

      <PriorityDrawer priority={selected} onClose={() => setSelected(null)} />

      <button
        className="vd-btn"
        style={{
          position: 'fixed',
          bottom: 22,
          right: 22,
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          width: 66,
          height: 66,
          borderRadius: 20,
          border: 'none',
          background: 'var(--vd-avatar-grad)',
          color: '#fff',
          boxShadow: 'var(--vd-shadow-fab)',
        }}
      >
        <IconSparkle2 size={22} />
        <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 0.3 }}>Verra AI</span>
      </button>
    </>
  );
}

