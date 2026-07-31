import { useState } from 'react';
import type { ReactNode } from 'react';
import type { ChangeTab } from '../../types';
import { ChangeRecordsTab } from './ChangeRecordsTab';
import { IssueStackTab } from './IssueStackTab';
import {
  IconPlay,
  IconRefresh,
  IconCircleCheck,
} from '../../components/icons';

export function ChangeAssurancePage() {
  const [tab, setTab] = useState<ChangeTab>('records');
  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);

  function runScan() {
    if (scanning) return;
    setScanning(true);
    setScanDone(false);
    setTimeout(() => { setScanning(false); setScanDone(true); }, 1600);
    setTimeout(() => setScanDone(false), 6000);
  }

  return (
    <div style={{ animation: 'vdFadeIn .25s ease' }}>
      {scanning && (
        <div style={{ height: 3, background: '#DCE8F7', borderRadius: 3, overflow: 'hidden', marginBottom: 14 }}>
          <div style={{ height: '100%', background: 'var(--vd-primary)', animation: 'vdBar 1.5s ease forwards' }} />
        </div>
      )}

      {scanDone && (
        <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 9, padding: '11px 16px', background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)', borderRadius: 12, color: 'var(--vd-green-text)', fontSize: 13.5, fontWeight: 600, animation: 'vdFadeIn .3s ease' }}>
          <IconCircleCheck size={17} />
          Assurance scan finished — 501 records evaluated, 135 evidence gaps.
        </div>
      )}

      {/* Tabs and page actions share one row; title/meta live in the top header bar. */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', margin: '0 4px', borderBottom: '1px solid var(--ai-border)' }}>
        <div role="tablist" aria-label="Change assurance" style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <button className={`vd-tab${tab === 'records' ? ' active' : ''}`} onClick={() => setTab('records')}>Change records</button>
          <button className={`vd-tab${tab === 'issues' ? ' active' : ''}`} onClick={() => setTab('issues')}>
            Issue stack
            <TabCount active={tab === 'issues'}>35</TabCount>
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', paddingBottom: 6 }}>
          <button onClick={runScan} disabled={scanning} className="vd-btn vd-btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 16px', borderRadius: 10, fontSize: 13.5, boxShadow: 'var(--vd-shadow-primary-btn)' }}>
            <IconPlay size={14} />
            {scanning ? 'Running…' : 'Run assurance scan'}
          </button>
          <button onClick={runScan} disabled={scanning} className="vd-btn vd-btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 15px', borderRadius: 10, fontSize: 13.5 }}>
            <IconRefresh size={15} style={{ color: 'var(--vd-primary)', animation: scanning ? 'vdSpin .9s linear infinite' : undefined }} />
            Sync from ServiceNow
          </button>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        {tab === 'records' ? <ChangeRecordsTab /> : <IssueStackTab />}
      </div>
    </div>
  );
}

function TabCount({ children, active }: { children: ReactNode; active: boolean }) {
  return (
    <span style={{ background: active ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'var(--vd-app-bg)', color: active ? 'var(--vd-primary)' : 'var(--ai-text-muted)', fontWeight: 700, fontSize: 11, padding: '2px 8px', borderRadius: 999 }}>{children}</span>
  );
}
