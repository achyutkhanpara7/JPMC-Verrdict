import { useState } from 'react';
import type { ReactNode } from 'react';
import type { AssetIntelTab, ViewState } from '../../types';
import { VendorSourcesTab } from './VendorSourcesTab';
import { InternalInventoryTab } from './InternalInventoryTab';
import { AssetInventoryTab } from './AssetInventoryTab';
import { SignalMapTab } from './SignalMapTab';
import { signalKpis } from '../../data/assetIntelligence';
import { getParam, writeParams } from '../../lib/url';

interface AssetIntelligencePageProps {
  view: ViewState;
  onRetry: () => void;
}

/** Filters that a cross-screen entry point can pre-apply to the signal map. */
interface SignalNav {
  asset?: string;
  affected?: boolean;
}

export function AssetIntelligencePage({ view, onRetry }: AssetIntelligencePageProps) {
  const [tab, setTab] = useState<AssetIntelTab>(() => {
    const t = getParam('tab');
    return t === 'internal' || t === 'inventory' || t === 'signals' ? t : 'vendor';
  });

  const FILTER_PARAMS = { asset: null, affected: null, q: null, stype: null, sev: null, vendor: null, loc: null };

  // Plain tab click: switch tab and drop any deep-linked filter params.
  function selectTab(next: AssetIntelTab) {
    writeParams({ p: 'assets', tab: next, ...FILTER_PARAMS });
    setTab(next);
  }

  // Cross-screen entry → Signal ↔ asset map, optionally pre-filtered.
  function goSignals(opts: SignalNav = {}) {
    writeParams({ p: 'assets', tab: 'signals', ...FILTER_PARAMS, asset: opts.asset ?? null, affected: opts.affected ? '1' : null });
    setTab('signals');
  }

  // Signal map / internal records → Asset inventory, focused on a hostname.
  function goInventory(host: string) {
    writeParams({ p: 'assets', tab: 'inventory', ...FILTER_PARAMS, asset: host || null });
    setTab('inventory');
  }

  return (
    <div style={{ animation: 'vdFadeIn .25s ease' }}>
      {/* Tabs row; title/meta live in the top header bar. */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', margin: '0 4px', borderBottom: '1px solid var(--ai-border)' }}>
        <div role="tablist" aria-label="Asset intelligence" style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <button role="tab" aria-selected={tab === 'vendor'} className={`vd-tab${tab === 'vendor' ? ' active' : ''}`} onClick={() => selectTab('vendor')}>
            Vendor sources
            <TabTag tone="external">EXTERNAL</TabTag>
            <TabBadge active={tab === 'vendor'}>3</TabBadge>
          </button>
          <button role="tab" aria-selected={tab === 'internal'} className={`vd-tab${tab === 'internal' ? ' active' : ''}`} onClick={() => selectTab('internal')}>
            Internal inventory
            <TabTag tone="internal">INTERNAL</TabTag>
            <TabBadge active={tab === 'internal'}>477</TabBadge>
          </button>
          <button role="tab" aria-selected={tab === 'inventory'} className={`vd-tab${tab === 'inventory' ? ' active' : ''}`} onClick={() => selectTab('inventory')}>
            Asset inventory
            <TabBadge active={tab === 'inventory'}>474</TabBadge>
          </button>
          <button role="tab" aria-selected={tab === 'signals'} className={`vd-tab${tab === 'signals' ? ' active' : ''}`} onClick={() => selectTab('signals')}>
            Signal ↔ asset map
            <TabBadge active={tab === 'signals'}>{signalKpis.links}</TabBadge>
          </button>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        {tab === 'vendor' && <VendorSourcesTab />}
        {tab === 'internal' && <InternalInventoryTab onOpenInventory={goInventory} />}
        {tab === 'inventory' && <AssetInventoryTab onGoImports={() => selectTab('internal')} onInvestigate={(host) => goSignals({ asset: host })} />}
        {tab === 'signals' && <SignalMapTab view={view} onRetry={onRetry} onViewAsset={goInventory} />}
      </div>
    </div>
  );
}

function TabTag({ tone, children }: { tone: 'external' | 'internal'; children: ReactNode }) {
  const c = tone === 'external'
    ? { color: '#6A3FC0', bg: '#F1ECFB' }
    : { color: 'var(--vd-green-text)', bg: 'var(--vd-green-bg)' };
  return (
    <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 0.4, padding: '2px 6px', borderRadius: 5, color: c.color, background: c.bg }}>
      {children}
    </span>
  );
}

function TabBadge({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      style={{
        background: active ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'var(--vd-app-bg)',
        color: active ? 'var(--vd-primary)' : 'var(--ai-text-muted)',
        fontWeight: 700,
        fontSize: 11,
        padding: '2px 8px',
        borderRadius: 999,
      }}
    >
      {children}
    </span>
  );
}
