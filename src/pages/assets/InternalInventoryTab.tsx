import { useState } from 'react';
import { KpiCard } from '../../components/KpiCard';
import { internalKpis } from '../../data/assetIntelligence';
import { TabBanner, SourceCard, SectionHead } from './parts';
import type { SourceCardModel } from './parts';
import { ImportFlow } from './ImportFlow';
import {
  IconAssets, IconLayers, IconUploadCloud, IconCircleCheck,
} from '../../components/icons';

const integrationCards: SourceCardModel[] = [
  { id: 'snow', logoText: 'now', logoColor: '#62B44A', logoWeight: 700, name: 'ServiceNow CMDB', subtitle: 'Internal asset inventory', badge: 'Internal Source', status: 'Connected', records: '25 records pulled', lastSynced: 'Last sync 7/15/2026, 11:22 AM', actionLabel: 'Sync now', tooltip: 'Pulls CI records (hostname, model, version, owner, environment) directly from the CMDB via the Table API.' },
  { id: 'splunk', logoText: '>_', logoColor: '#5FA935', logoWeight: 800, name: 'Splunk', subtitle: 'Internal telemetry', badge: 'Internal Source', status: 'Connected', records: '15 records pulled', lastSynced: 'Data as of 7/15/2026, 2:08 PM', actionLabel: 'Sync now', tooltip: 'Pulls device inventory built from network telemetry via a saved Splunk search.' },
];

export function InternalInventoryTab({ onOpenInventory }: { onOpenInventory: (host: string) => void }) {
  const [flash, setFlash] = useState<string | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, animation: 'vdFadeIn .25s ease' }}>
      <TabBanner tone="healthy" icon={<IconAssets size={20} />} title="Internal data — your governed estate"
        desc="Your organization's asset inventory, pulled from ServiceNow, Splunk, and approved file imports. External vendor intelligence is evaluated against this estate." />

      {/* KPI row */}
      <div style={{ display: 'flex' }}>
        <div style={{ width: 320, maxWidth: '100%' }}>
          <KpiCard tone="info" icon={<IconLayers size={20} />} label="Total devices" value={String(internalKpis.totalDevices)} sub="Devices currently under governance" iconSize={46} valueSize={28} padding="16px 18px" />
        </div>
      </div>

      {/* Data sources & integrations */}
      <section>
        <SectionHead title="Data Sources & Integrations" sub="Connect enterprise inventory and telemetry systems or upload reviewed files to maintain the governed asset estate." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 14 }}>
          {integrationCards.map((m) => <SourceCard key={m.id} m={m} />)}
          {/* CSV / Excel / documents */}
          <div className="ai-source-card" style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, padding: 18, boxShadow: 'var(--vd-shadow-card)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="vd-icon-box info" style={{ width: 44, height: 44, borderRadius: 12 }}><IconUploadCloud size={20} /></span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)' }}>CSV / Excel / documents</div>
                <div style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>Internal file source</div>
              </div>
            </div>
            <span style={{ alignSelf: 'flex-start', fontSize: 10, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: 'var(--vd-green-text)', background: 'var(--vd-green-bg)', padding: '3px 8px', borderRadius: 6 }}>Active</span>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>477 governed assets</div>
            <button onClick={() => document.getElementById('internal-upload')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="vd-btn vd-btn-outline" style={{ marginTop: 'auto', width: '100%', padding: '9px 12px', borderRadius: 10, fontSize: 13 }}>Upload files</button>
          </div>
          {/* Other enterprise sources */}
          <div className="ai-source-card" style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, padding: 18, boxShadow: 'var(--vd-shadow-card)', display: 'flex', flexDirection: 'column', gap: 12, opacity: 0.9 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="vd-icon-box neutral" style={{ width: 44, height: 44, borderRadius: 12 }}><IconLayers size={20} /></span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)' }}>Other enterprise sources</div>
                <div style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>NetBox, Infoblox, SolarWinds</div>
              </div>
            </div>
            <span style={{ alignSelf: 'flex-start', fontSize: 10, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: 'var(--vd-text-muted)', background: 'var(--vd-chip-bg)', padding: '3px 8px', borderRadius: 6 }}>Coming soon</span>
            <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)' }}>Connect via the same direct-connector pipeline.</div>
            <button disabled className="vd-btn vd-btn-outline" style={{ marginTop: 'auto', width: '100%', padding: '9px 12px', borderRadius: 10, fontSize: 13, opacity: 0.55, cursor: 'not-allowed' }}>Coming soon</button>
          </div>
        </div>
      </section>

      {/* Import asset data */}
      <section id="internal-upload" style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: 20 }}>
        <SectionHead title="Import Asset Data" sub="Upload source exports, review the extracted records, resolve any issues, then commit trusted assets into the governed inventory." />
        {flash && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '10px 14px', marginBottom: 14, background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)', borderRadius: 12, color: 'var(--vd-green-text)', fontSize: 13, fontWeight: 600 }}>
            <IconCircleCheck size={16} /> {flash}
          </div>
        )}
        <ImportFlow
          onCommitted={(n) => { setFlash(`${n.toLocaleString()} record${n === 1 ? '' : 's'} committed to the governed inventory — view them on the Asset inventory tab.`); }}
          onOpenInventory={() => onOpenInventory('')}
        />
      </section>
    </div>
  );
}
