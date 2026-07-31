import { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import { invKpis, assets as baseAssets } from '../../data/assetIntelligence';
import { useCommittedAssets } from '../../data/uploads';
import { getParam } from '../../lib/url';
import { KpiCard } from '../../components/KpiCard';
import type { KpiTone } from '../../components/KpiCard';
import { Sparkline, SegmentBar } from '../../components/AssetVisuals';
import { lifecycleFromMonths } from '../../lib/lifecycle';
import { RowsPerPage, Select as VdSelect } from '../../components/Select';
import { AssetDrawer } from './AssetDrawer';
import {
  IconLayers,
  IconLink,
  IconPulse,
  IconShieldCheck,
  IconSearch,
  IconMapPin,
  IconDownload,
  IconChevronRight,
  IconSortArrows,
  IconX,
} from '../../components/icons';

// Semantic tone per inventory KPI (drives the tinted-card treatment).
const invKpiTone: Record<string, KpiTone> = {
  'Total assets': 'info',
  'With findings': 'warning',
  'Critical risk': 'critical',
  'Unparsed data': 'neutral',
};

/** Derive a vendor/make from a model string (first token, with a couple of
 *  friendly mappings) so the vendor filter has clean options. */
function vendorOf(model: string): string {
  const w = model.split(' ')[0];
  if (w === 'Palo') return 'Palo Alto';
  if (w === 'FortiGate') return 'Fortinet';
  return w;
}

/** Badge treatment for how a record was onboarded (mirrors upload source types). */
const SOURCE_STYLES: Record<'Vendor advisory' | 'Internal asset', { bg: string; color: string; label: string }> = {
  'Vendor advisory': { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)', label: 'Vendor advisory' },
  'Internal asset': { bg: 'var(--vd-app-bg)', color: 'var(--ai-text-body)', label: 'Internal asset' },
};

function kpiIcon(icon: 'layers' | 'link' | 'pulse' | 'shield', size = 22) {
  switch (icon) {
    case 'layers':
      return <IconLayers size={size} />;
    case 'link':
      return <IconLink size={size} />;
    case 'pulse':
      return <IconPulse size={size} />;
    case 'shield':
      return <IconShieldCheck size={size} />;
  }
}

interface AssetInventoryTabProps {
  onGoImports: () => void;
  /** navigate to the Signal ↔ asset map, pre-filtered to a hostname */
  onInvestigate: (host: string) => void;
}

export function AssetInventoryTab({ onGoImports, onInvestigate }: AssetInventoryTabProps) {
  // When arriving from the Signal ↔ asset map ("View asset"), focus that host.
  const assetParam = getParam('asset') ?? '';
  const [search, setSearch] = useState(assetParam);
  const [chips, setChips] = useState<string[]>([]);
  const [loc, setLoc] = useState('All locations');
  const [vendor, setVendor] = useState('All vendors');
  const [risk, setRisk] = useState('All severity');
  const [src, setSrc] = useState('All sources');
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [drawerIdx, setDrawerIdx] = useState<number | null>(null);

  // Records committed via file import this session appear at the top of the
  // governed inventory alongside the baseline estate.
  const committed = useCommittedAssets();
  const allAssets = useMemo(() => [...committed, ...baseAssets], [committed]);
  const totalGoverned = 474 + committed.length;

  const locations = useMemo(() => ['All locations', ...Array.from(new Set(allAssets.map((a) => a.location)))], [allAssets]);
  const vendors = useMemo(() => ['All vendors', ...Array.from(new Set(allAssets.map((a) => vendorOf(a.model))))], [allAssets]);
  const risks = ['All severity', 'Critical', 'High', 'Medium', 'Low'];
  const sources = ['All sources', 'Vendor advisory', 'Internal asset'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAssets.filter((a) => {
      if (q && !(a.host.toLowerCase().includes(q) || a.model.toLowerCase().includes(q) || a.owner.toLowerCase().includes(q))) return false;
      if (chips.includes('Production') && a.zone !== 'Production') return false;
      if (chips.includes('Has findings') && a.risk === 'Low') return false;
      if (loc !== 'All locations' && a.location !== loc) return false;
      if (vendor !== 'All vendors' && vendorOf(a.model) !== vendor) return false;
      if (risk !== 'All severity' && a.risk !== risk) return false;
      if (src !== 'All sources' && a.source !== src) return false;
      return true;
    });
  }, [allAssets, search, chips, loc, vendor, risk, src]);

  const rangeLabel = filtered.length ? `1–${filtered.length} of ${filtered.length}` : `0 of ${totalGoverned}`;
  const noRows = filtered.length === 0;
  const selectedAsset = drawerIdx != null ? allAssets[drawerIdx] : null;

  const allChecked = filtered.length > 0 && filtered.every((a) => checkedIds.has(a.id));
  const someChecked = filtered.some((a) => checkedIds.has(a.id));
  function toggleRow(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function toggleAll() {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (allChecked) filtered.forEach((a) => next.delete(a.id));
      else filtered.forEach((a) => next.add(a.id));
      return next;
    });
  }

  function removeChip(chip: string) {
    setChips((c) => c.filter((x) => x !== chip));
  }
  function clearAll() {
    setChips([]);
    setSearch('');
    setLoc('All locations');
    setVendor('All vendors');
    setRisk('All severity');
    setSrc('All sources');
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 20, color: 'var(--vd-text-heading)' }}>Governed asset inventory</h2>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>
            Investigate device condition, lifecycle exposure, dependencies, and source confidence.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="vd-btn vd-btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 11, fontSize: 13.5 }}>
            <IconDownload size={15} style={{ color: 'var(--vd-primary)' }} />
            Download CSV
          </button>
          <button onClick={onGoImports} className="vd-btn vd-btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 11, fontSize: 13.5, boxShadow: '0 4px 12px rgba(0,120,207,0.24)' }}>
            Import assets
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, marginTop: 18 }}>
        {invKpis.map((k) => {
          const isTotal = k.label === 'Total assets';
          const value = isTotal ? String(totalGoverned) : k.value;
          const sub = isTotal && committed.length > 0 ? `+${committed.length} imported this session` : k.sub;
          return (
            <KpiCard key={k.label} tone={(invKpiTone[k.label] ?? 'info') as KpiTone} icon={kpiIcon(k.icon, 20)} label={k.label} value={value} valueColor={k.valueColor} sub={sub} iconSize={46} valueSize={28} padding="16px 18px" />
          );
        })}
      </div>

      <div className="vd-toolbar" style={{ marginTop: 18 }}>
        <div className="vd-search" style={{ minWidth: 220, flex: '1 1 220px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hostname, model, owner, ticket…"
          />
        </div>
        <VdSelect value={loc} onChange={setLoc} options={locations} minWidth={150} ariaLabel="Location" leading={<IconMapPin size={14} style={{ color: 'var(--ai-text-faint)' }} />} />
        <VdSelect value={vendor} onChange={setVendor} options={vendors} minWidth={140} ariaLabel="Vendor" leading={<IconLayers size={14} style={{ color: 'var(--ai-text-faint)' }} />} />
        <VdSelect value={risk} onChange={setRisk} options={risks} minWidth={130} ariaLabel="Severity" leading={<IconShieldCheck size={14} style={{ color: 'var(--ai-text-faint)' }} />} />
        <VdSelect value={src} onChange={setSrc} options={sources} minWidth={150} ariaLabel="Source" leading={<IconLink size={14} style={{ color: 'var(--ai-text-faint)' }} />} />
      </div>

      {chips.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          {chips.map((chip) => (
            <span key={chip} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--vd-app-bg)', color: '#3D4A63', fontSize: 12.5, fontWeight: 600, padding: '5px 10px', borderRadius: 999 }}>
              {chip}
              <button className="vd-chip-remove" onClick={() => removeChip(chip)} aria-label={`Remove ${chip} filter`}>
                <IconX size={11} />
              </button>
            </span>
          ))}
          <button onClick={clearAll} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-link)' }}>
            Clear all
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, marginTop: 16, alignItems: 'start' }}>
        <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, overflow: 'hidden' }}>
          {noRows ? (
            <div style={{ padding: '64px 24px', textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--vd-app-bg)', color: 'var(--ai-text-faint)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <IconSearch size={26} />
              </div>
              <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>No matching assets</div>
              <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Try adjusting your search or clearing filters.</div>
              <button onClick={clearAll} className="vd-btn vd-btn-outline" style={{ marginTop: 16, padding: '9px 16px', borderRadius: 10, fontSize: 13 }}>Clear all filters</button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: 940 }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '32px 1.4fr 1.3fr 1.2fr 1.5fr 1.4fr 1.6fr 90px',
                    gap: 8,
                    padding: '10px 16px',
                    borderBottom: '1px solid var(--ai-border-2)',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 0.4,
                    color: 'var(--ai-text-muted)',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={allChecked}
                      ref={(el) => { if (el) el.indeterminate = !allChecked && someChecked; }}
                      onChange={toggleAll}
                      aria-label="Select all assets"
                      style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15, cursor: 'pointer' }}
                    />
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    Device <IconSortArrows size={11} />
                  </span>
                  <span>Model / Version</span>
                  <span>Location</span>
                  <span>Condition</span>
                  <span>Lifecycle</span>
                  <span>Source</span>
                  <span />
                </div>
                {filtered.map((a) => {
                  const idx = allAssets.indexOf(a);
                  const selected = drawerIdx === idx;
                  return (
                    <div
                      key={a.id}
                      role="button"
                      tabIndex={0}
                      className="vd-row"
                      onClick={() => setDrawerIdx(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setDrawerIdx(idx);
                        }
                      }}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '32px 1.4fr 1.3fr 1.2fr 1.5fr 1.4fr 1.6fr 90px',
                        gap: 8,
                        alignItems: 'center',
                        width: '100%',
                        padding: '13px 16px',
                        border: 'none',
                        borderBottom: '1px solid var(--ai-border-2)',
                        borderLeft: selected ? '3px solid var(--vd-primary)' : '3px solid transparent',
                        background: selected ? '#EFF6FC' : '#fff',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checkedIds.has(a.id)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleRow(a.id)}
                        aria-label={`Select ${a.host}`}
                        style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15, cursor: 'pointer' }}
                      />
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <span style={{ display: 'block', fontSize: 13.5, fontWeight: 600, color: 'var(--vd-primary)' }}>{a.host}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
                          <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--vd-green-text)', background: 'var(--vd-green-bg)', padding: '1px 7px', borderRadius: 999 }}>
                            Parsed {a.parsed}%
                          </span>
                          {a.imported && (
                            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.3, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '1px 7px', borderRadius: 999 }}>
                              Imported
                            </span>
                          )}
                        </span>
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <span style={{ display: 'block', fontSize: 13, color: 'var(--ai-text-body)' }}>{a.model}</span>
                        <span style={{ display: 'block', fontSize: 12, color: 'var(--ai-text-faint)' }}>{a.version}</span>
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <span style={{ display: 'block', fontSize: 13, color: 'var(--ai-text-body)' }}>{a.location}</span>
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: a.condColor, fontWeight: 600 }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: a.condColor, flex: '0 0 auto' }} />
                          {a.condition}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                          <span style={{ fontSize: 11, color: 'var(--ai-text-faint)' }}>{a.condMeta}</span>
                          {a.spark && <Sparkline color={a.condColor} />}
                        </span>
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <span style={{ fontSize: 12.5, color: lifecycleFromMonths(a.lifecycleMonths).color, fontWeight: 600 }}>{a.lifecycle}</span>
                        <div style={{ marginTop: 5 }}>
                          <SegmentBar months={a.lifecycleMonths} />
                        </div>
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            maxWidth: '100%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: SOURCE_STYLES[a.source].bg,
                            color: SOURCE_STYLES[a.source].color,
                          }}
                        >
                          {SOURCE_STYLES[a.source].label}
                        </span>
                      </span>
                      {a.actionLabel === 'Investigate' ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); onInvestigate(a.host); }}
                          className="vd-btn"
                          title={`Investigate signals affecting ${a.host}`}
                          style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', padding: 0, fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', whiteSpace: 'nowrap', cursor: 'pointer' }}
                        >
                          {a.actionLabel}
                          <IconChevronRight size={13} />
                        </button>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', whiteSpace: 'nowrap' }}>
                          {a.actionLabel}
                          <IconChevronRight size={13} />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
            <span>{someChecked ? <span style={{ fontWeight: 600, color: 'var(--vd-primary)' }}>{checkedIds.size} selected</span> : `${filtered.length} assets`}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              Rows per page:
              <RowsPerPage />
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
              <PagerIcon disabled>⏮</PagerIcon>
              <PagerIcon disabled>◀</PagerIcon>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>1</span>
              <PagerIcon>▶</PagerIcon>
              <PagerIcon>⏭</PagerIcon>
            </span>
            <span>{rangeLabel}</span>
          </div>
        </div>

        {selectedAsset && <AssetDrawer asset={selectedAsset} onClose={() => setDrawerIdx(null)} />}
      </div>
    </div>
  );
}

function PagerIcon({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <span style={{ color: disabled ? '#B7C0CC' : '#4C5568', fontSize: 13, cursor: disabled ? 'default' : 'pointer' }}>{children}</span>
  );
}
