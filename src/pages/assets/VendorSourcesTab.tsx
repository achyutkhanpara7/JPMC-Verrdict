import { useState } from 'react';
import { KpiCard } from '../../components/KpiCard';
import { vendorFeeds, vendorFeedKpis, signalKpis } from '../../data/assetIntelligence';
import { pickBatchSize } from '../../data/uploads';
import { TabBanner, SourceCard, UploadDropzone, SectionHead } from './parts';
import type { SourceCardModel, UploadedFile } from './parts';
import {
  IconGlobe, IconDatabase, IconPulse, IconClock, IconRefresh, IconPlusCircle, IconCircleCheck,
} from '../../components/icons';

const feedModels: SourceCardModel[] = vendorFeeds.map((f) => ({
  id: f.id,
  logoText: f.logoText,
  logoColor: f.logoColor,
  logoWeight: f.logoWeight,
  name: f.name,
  subtitle: f.type,
  badge: 'External Vendor Feed',
  status: f.status === 'Live' ? 'Live' : 'Snapshot',
  records: `${f.records.toLocaleString()} loaded`,
  lastSynced: f.lastSynced,
  tooltip: f.status === 'Live' ? 'Live feeds pull in real time from the vendor API using configured credentials.' : 'Snapshot sources run from the latest bundled dataset until API credentials are added.',
}));

// File-level uploads shown under the dropzone; each file expands into the
// number of records it parsed (large files can carry thousands).
const seedFiles: UploadedFile[] = [
  { id: 's1', name: 'cisco_psirt_bulk_export.csv', records: 523, time: '7/9/2026, 4:44 PM', status: 'Parsed' },
  { id: 's2', name: 'juniper_sirt_2024_digest.xlsx', records: 214, time: '7/9/2026, 4:41 PM', status: 'Parsed' },
  { id: 's3', name: 'adv_007_cisco_nxos_psirt_email.txt', records: 1, time: '7/9/2026, 4:39 PM', status: 'Parsed' },
  { id: 's4', name: 'adv_014_palo_alto_prisma_cloud.txt', records: 1, time: '7/9/2026, 4:39 PM', status: 'Parsed' },
  { id: 's5', name: 'adv_006_dell_os10_maintenance.pdf', records: 1, time: '7/9/2026, 4:26 PM', status: 'Parsed' },
];

export function VendorSourcesTab() {
  const [scan, setScan] = useState<'idle' | 'scanning' | 'done'>('idle');

  function scanAll() {
    if (scan === 'scanning') return;
    setScan('scanning');
    setTimeout(() => setScan('done'), 1600);
    setTimeout(() => setScan('idle'), 6000);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, animation: 'vdFadeIn .25s ease' }}>
      {scan === 'scanning' && <div style={{ height: 3, background: '#DCE8F7', borderRadius: 3, overflow: 'hidden' }}><div style={{ height: '100%', background: 'var(--vd-primary)', animation: 'vdBar 1.5s ease forwards' }} /></div>}
      {scan === 'done' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '11px 16px', background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)', borderRadius: 12, color: 'var(--vd-green-text)', fontSize: 13.5, fontWeight: 600 }}>
          <IconCircleCheck size={17} /> All 3 vendor sources scanned · 1,744 records refreshed just now
        </div>
      )}

      <TabBanner tone="info" icon={<IconGlobe size={20} />} title="External data — vendor intelligence"
        desc="Advisories and lifecycle milestones published by Cisco, Juniper, and other vendors. This represents external intelligence and is evaluated against the governed asset estate." />

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14 }}>
        <KpiCard tone="info" icon={<IconDatabase size={20} />} label="Records ingested" value={vendorFeedKpis.recordsIngested.toLocaleString()} sub="Total advisory and lifecycle records loaded" iconSize={46} valueSize={28} padding="16px 18px" />
        <KpiCard tone="warning" icon={<IconPulse size={20} />} label="Signals retained" value={String(vendorFeedKpis.signalsRetained)} sub="Advisories that apply to registered assets" iconSize={46} valueSize={28} padding="16px 18px" />
        <KpiCard tone="critical" icon={<IconClock size={20} />} label="Lifecycle milestones" value={String(signalKpis.lifecycle)} sub="EOL/EOS events matched" iconSize={46} valueSize={28} padding="16px 18px" />
        <KpiCard tone="neutral" icon={<IconClock size={20} />} label="Last scan" value={vendorFeedKpis.lastScan} sub="Most recent completed source scan" iconSize={46} valueSize={28} padding="16px 18px" />
      </div>

      {/* Vendor source connections */}
      <section>
        <SectionHead title="Vendor source connections" sub="Refresh all configured vendor feeds together or refresh an individual source without affecting the others."
          right={<button onClick={scanAll} disabled={scan === 'scanning'} className="vd-btn vd-btn-primary vd-btn-tb" style={{ boxShadow: 'var(--vd-shadow-primary-btn)' }}><IconRefresh size={15} style={{ animation: scan === 'scanning' ? 'vdSpin .9s linear infinite' : undefined }} /> {scan === 'scanning' ? 'Scanning…' : 'Scan All Sources'}</button>} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 14 }}>
          {feedModels.map((m) => <SourceCard key={m.id} m={m} />)}
          <button onClick={() => {}} className="ai-source-card vd-btn" style={{ border: '1.5px dashed #C2D2E6', borderRadius: 16, background: '#F8FBFE', padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, textAlign: 'center', cursor: 'pointer', minHeight: 170 }}>
            <span style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--vd-blue-tint-bg, #EAF1F7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--vd-primary)' }}><IconPlusCircle size={20} /></span>
            <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 14, color: 'var(--vd-text-heading)' }}>Connect another vendor source</span>
            <span style={{ fontSize: 12, color: 'var(--vd-text-muted)' }}>Palo Alto, Fortinet, and more</span>
          </button>
        </div>
      </section>

      {/* Manual advisory upload */}
      <section style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: 20 }}>
        <SectionHead title="Vendor Advisory Uploads" sub="Upload vendor notices alongside connected feeds. Each file is parsed into individual records that enter the same external intelligence pipeline as API records." />
        <UploadDropzone formats="CSV, XLSX, DOC, DOCX, PDF, TXT" hint="Column names like vendor, product, severity, summary are detected automatically. Large files can contain thousands of records." seed={seedFiles} recordsForFile={pickBatchSize} />
      </section>
    </div>
  );
}
