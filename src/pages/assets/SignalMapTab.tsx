import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { SignalKind, SignalSeverity, ViewState } from '../../types';
import {
  signalLinks,
  signalKpis,
  signalVendors,
  signalLocations,
  SIGNAL_SEVERITY_STYLES,
  SIGNAL_KIND_STYLES,
  SEVERITY_RANK,
} from '../../data/assetIntelligence';
import { KpiCard, KpiSkeleton } from '../../components/KpiCard';
import { RowsPerPage } from '../../components/Select';
import { SignalDrawer } from './SignalDrawer';
import { getParam, writeParams } from '../../lib/url';
import {
  IconLayers,
  IconLink,
  IconShieldCheck,
  IconClock,
  IconGlobe,
  IconSearch,
  IconDownload,
  IconRefresh,
  IconChevronDown,
  IconChevronRight,
  IconCircleCheck,
  IconSortArrows,
  IconAlertTriangle,
  IconX,
} from '../../components/icons';

type SortKey = 'kind' | 'signalId' | 'severity' | 'host' | 'platform' | 'runningVersion' | 'businessContext';
type SortDir = 'asc' | 'desc';

const SEVERITIES: SignalSeverity[] = ['Critical', 'High', 'Medium', 'Low'];
const KINDS: SignalKind[] = ['Advisory', 'Lifecycle'];

const COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: 'kind', label: 'Signal type' },
  { key: 'signalId', label: 'Signal' },
  { key: 'severity', label: 'Severity' },
  { key: 'host', label: 'Affected asset' },
  { key: 'platform', label: 'Platform' },
  { key: 'runningVersion', label: 'Running version' },
  { key: 'businessContext', label: 'Business context' },
];

interface SignalMapTabProps {
  view: ViewState;
  onRetry: () => void;
  /** navigate to Asset inventory, focused on a hostname */
  onViewAsset: (host: string) => void;
}

export function SignalMapTab({ view, onRetry, onViewAsset }: SignalMapTabProps) {
  // ---- filter state, hydrated from the URL for shareable deep links --------
  const [search, setSearch] = useState(() => getParam('q') ?? '');
  const [kindFilter, setKindFilter] = useState<'all' | SignalKind>(() => {
    const p = getParam('stype');
    return p === 'Advisory' || p === 'Lifecycle' ? p : 'all';
  });
  const [sevFilter, setSevFilter] = useState<'all' | SignalSeverity>(() => {
    const p = getParam('sev') as SignalSeverity | null;
    return p && SEVERITIES.includes(p) ? p : 'all';
  });
  const [vendorFilter, setVendorFilter] = useState<string>(() => {
    const p = getParam('vendor');
    return p && signalVendors.includes(p) ? p : 'all';
  });
  const [locFilter, setLocFilter] = useState<string>(() => {
    const p = getParam('loc');
    return p && signalLocations.includes(p) ? p : 'all';
  });
  const [assetHost, setAssetHost] = useState<string>(() => getParam('asset') ?? '');
  const [affectedOnly, setAffectedOnly] = useState<boolean>(() => getParam('affected') === '1');

  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: 'kind', dir: 'asc' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rescanning, setRescanning] = useState(false);

  const loading = rescanning || view === 'loading';
  const errored = view === 'error';
  const globalEmpty = view === 'empty';

  // Keep the URL in sync so the current view is a shareable deep link.
  useEffect(() => {
    writeParams({
      q: search || null,
      stype: kindFilter === 'all' ? null : kindFilter,
      sev: sevFilter === 'all' ? null : sevFilter,
      vendor: vendorFilter === 'all' ? null : vendorFilter,
      loc: locFilter === 'all' ? null : locFilter,
      asset: assetHost || null,
      affected: affectedOnly ? '1' : null,
    });
  }, [search, kindFilter, sevFilter, vendorFilter, locFilter, assetHost, affectedOnly]);

  // Reset to the first page whenever the result set changes.
  useEffect(() => {
    setPage(0);
  }, [search, kindFilter, sevFilter, vendorFilter, locFilter, assetHost, affectedOnly, rowsPerPage]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = signalLinks.filter((l) => {
      if (kindFilter !== 'all' && l.kind !== kindFilter) return false;
      if (sevFilter !== 'all' && l.severity !== sevFilter) return false;
      if (vendorFilter !== 'all' && l.vendor !== vendorFilter) return false;
      if (locFilter !== 'all' && l.location !== locFilter) return false;
      if (assetHost && l.host.toLowerCase() !== assetHost.toLowerCase()) return false;
      if (affectedOnly && !(l.severity === 'Critical' || l.severity === 'High')) return false;
      if (q) {
        const hay = `${l.signalId} ${l.host} ${l.platform} ${l.runningVersion} ${l.businessContext} ${l.vendor} ${l.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const dir = sort.dir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      let cmp: number;
      if (sort.key === 'severity') cmp = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      else cmp = String(a[sort.key]).localeCompare(String(b[sort.key]));
      if (cmp === 0) cmp = a.signalId.localeCompare(b.signalId) || a.host.localeCompare(b.host);
      return cmp * dir;
    });
    return rows;
  }, [search, kindFilter, sevFilter, vendorFilter, locFilter, assetHost, affectedOnly, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(page, totalPages - 1);
  const pageStart = safePage * rowsPerPage;
  const pageRows = filtered.slice(pageStart, pageStart + rowsPerPage);
  const rangeLabel = filtered.length
    ? `${pageStart + 1}–${Math.min(pageStart + rowsPerPage, filtered.length)} of ${filtered.length}`
    : `0 of ${signalKpis.links}`;

  const selected = selectedId ? filtered.find((l) => l.id === selectedId) ?? signalLinks.find((l) => l.id === selectedId) ?? null : null;

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (kindFilter !== 'all') activeChips.push({ key: 'kind', label: `Type: ${kindFilter}`, clear: () => setKindFilter('all') });
  if (sevFilter !== 'all') activeChips.push({ key: 'sev', label: `Severity: ${sevFilter}`, clear: () => setSevFilter('all') });
  if (vendorFilter !== 'all') activeChips.push({ key: 'vendor', label: `Vendor: ${vendorFilter}`, clear: () => setVendorFilter('all') });
  if (locFilter !== 'all') activeChips.push({ key: 'loc', label: `Location: ${locFilter}`, clear: () => setLocFilter('all') });
  if (assetHost) activeChips.push({ key: 'asset', label: `Asset: ${assetHost}`, clear: () => setAssetHost('') });
  if (affectedOnly) activeChips.push({ key: 'affected', label: 'Affected assets', clear: () => setAffectedOnly(false) });
  if (search.trim()) activeChips.push({ key: 'q', label: `Search: "${search.trim()}"`, clear: () => setSearch('') });

  function clearAll() {
    setSearch('');
    setKindFilter('all');
    setSevFilter('all');
    setVendorFilter('all');
    setLocFilter('all');
    setAssetHost('');
    setAffectedOnly(false);
  }

  function rescan() {
    if (rescanning) return;
    setRescanning(true);
    setTimeout(() => setRescanning(false), 1000);
  }

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  }

  function downloadCsv() {
    const headers = ['Signal type', 'Signal', 'Severity', 'Affected asset', 'Platform', 'Running version', 'Business context', 'Vendor', 'Location', 'Published', 'Source'];
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [headers.join(',')];
    for (const r of filtered) {
      lines.push([r.kind, r.signalId, r.severity, r.host, r.platform, r.runningVersion, r.businessContext, r.vendor, r.location, r.published, r.sourceUrl].map(esc).join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'signal-asset-map.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const banner = (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'var(--vd-insight-bg)', border: '1px solid var(--vd-insight-border)', borderRadius: 14, padding: '15px 18px' }}>
      <span style={{ flex: '0 0 auto', width: 34, height: 34, borderRadius: 10, background: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <IconGlobe size={18} />
      </span>
      <div>
        <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>Vendor intelligence → asset matches</div>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#2A3340', lineHeight: 1.5, maxWidth: 900 }}>
          Security advisories and vendor lifecycle milestones matched against your deployed assets, with the reason each asset is affected. Only signals matching a deployed platform and version are shown.
        </p>
      </div>
    </div>
  );

  // ---- error state ---------------------------------------------------------
  if (errored) {
    return (
      <div>
        {banner}
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', background: 'var(--vd-red-bg)', border: '1px solid var(--vd-red-border)', borderRadius: 14, flexWrap: 'wrap' }}>
          <IconAlertTriangle size={20} style={{ color: 'var(--vd-red)', flex: '0 0 auto' }} />
          <div style={{ minWidth: 0, flex: '1 1 260px' }}>
            <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-red-text)' }}>Couldn’t load signal matches</div>
            <div style={{ fontSize: 13, color: '#7A2530', marginTop: 3 }}>The governance engine didn’t respond. Your filters are preserved — retry to reload the evidence layer.</div>
          </div>
          <button className="vd-btn vd-btn-outline" onClick={onRetry} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 16px', borderRadius: 11, fontSize: 13.5 }}>
            <IconRefresh size={15} style={{ color: 'var(--vd-primary)' }} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {banner}

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, marginTop: 16 }}>
        {loading ? (
          <>
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
          </>
        ) : (
          <>
            <KpiCard tone="info" icon={<IconLayers size={20} />} label="Affected assets" value={String(signalKpis.affectedAssets)} sub={`Assets with ≥1 matched signal · of ${signalKpis.scanned} scanned`} iconSize={46} valueSize={28} padding="16px 18px" />
            <KpiCard tone="warning" icon={<IconShieldCheck size={20} />} label="Security advisories" value={String(signalKpis.advisories)} sub="Distinct advisories in scope" iconSize={46} valueSize={28} padding="16px 18px" />
            <KpiCard tone="critical" icon={<IconClock size={20} />} label="Lifecycle milestones" value={String(signalKpis.lifecycle)} sub="EOL/EOS events matched" iconSize={46} valueSize={28} padding="16px 18px" />
            <KpiCard tone="info" icon={<IconLink size={20} />} label="Signal-asset links" value={String(signalKpis.links)} sub="Total matches" iconSize={46} valueSize={28} padding="16px 18px" />
          </>
        )}
      </div>

      {/* Filter row */}
      <div className="vd-toolbar" style={{ marginTop: 18 }}>
        <div className="vd-search" style={{ minWidth: 240, flex: '1 1 240px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search signal, asset, model, version, zone…"
            aria-label="Search signal-asset matches"
          />
        </div>
        <FilterSelect label="All signal types" value={kindFilter} options={KINDS} onChange={(v) => setKindFilter(v as 'all' | SignalKind)} />
        <FilterSelect label="All severities" value={sevFilter} options={SEVERITIES} onChange={(v) => setSevFilter(v as 'all' | SignalSeverity)} />
        <FilterSelect label="All vendors" value={vendorFilter} options={signalVendors} onChange={setVendorFilter} />
        <FilterSelect label="All locations" value={locFilter} options={signalLocations} onChange={setLocFilter} />

        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <button className="vd-btn vd-btn-outline vd-btn-tb" onClick={downloadCsv}>
            <IconDownload size={15} style={{ color: 'var(--vd-primary)' }} />
            Download CSV
          </button>
          <button aria-label="Re-scan sources" title="Re-scan sources" className="vd-btn vd-btn-icon vd-btn-tb icon-only" onClick={rescan}>
            <IconRefresh size={16} style={{ animation: rescanning ? 'vdSpin .9s linear infinite' : undefined }} />
          </button>
        </span>
      </div>

      {activeChips.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          {activeChips.map((chip) => (
            <span key={chip.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--vd-app-bg)', color: '#3D4A63', fontSize: 12.5, fontWeight: 600, padding: '5px 10px', borderRadius: 999 }}>
              {chip.label}
              <button className="vd-chip-remove" onClick={chip.clear} aria-label={`Remove ${chip.label} filter`}>
                <IconX size={11} />
              </button>
            </span>
          ))}
          <button onClick={clearAll} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-link)' }}>
            Clear all
          </button>
        </div>
      )}

      {/* Table card */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, overflow: 'hidden', marginTop: 16 }}>
        {loading ? (
          <TableSkeleton />
        ) : globalEmpty || filtered.length === 0 ? (
          <EmptyState
            filtered={!globalEmpty && (activeChips.length > 0)}
            onClear={clearAll}
            onSync={onRetry}
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: 1020, borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {COLUMNS.map((col) => {
                    const active = sort.key === col.key;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                        style={thStyle}
                      >
                        <button
                          onClick={() => toggleSort(col.key)}
                          className="vd-btn"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', padding: 0, font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', color: active ? 'var(--vd-primary)' : 'inherit', cursor: 'pointer', fontWeight: 600 }}
                        >
                          {col.label}
                          <IconSortArrows size={11} style={{ opacity: active ? 1 : 0.55 }} />
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col" style={thStyle} />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((l) => {
                  const sev = SIGNAL_SEVERITY_STYLES[l.severity];
                  const kind = SIGNAL_KIND_STYLES[l.kind];
                  const isSelected = l.id === selectedId;
                  return (
                    <tr
                      key={l.id}
                      className="vd-row"
                      onClick={() => setSelectedId(l.id)}
                      style={{ cursor: 'pointer', background: isSelected ? '#EFF6FC' : '#fff' }}
                    >
                      <td style={tdStyle}>
                        <Badge bg={kind.bg} color={kind.color}>{l.kind}</Badge>
                      </td>
                      <td style={{ ...tdStyle, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12.5, color: 'var(--ai-text-body)', whiteSpace: 'normal', wordBreak: 'break-word' }}>{l.signalId}</td>
                      <td style={tdStyle}>
                        <Badge bg={sev.bg} color={sev.color}>{l.severity}</Badge>
                      </td>
                      <td style={tdStyle}>
                        <button
                          onClick={(e) => { e.stopPropagation(); onViewAsset(l.host); }}
                          className="vd-btn"
                          title={`View ${l.host} in Asset inventory`}
                          style={{ background: 'none', border: 'none', padding: 0, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', cursor: 'pointer', textAlign: 'left' }}
                        >
                          {l.host}
                        </button>
                      </td>
                      <td style={{ ...tdStyle, color: 'var(--ai-text-body)' }}>{l.platform}</td>
                      <td style={{ ...tdStyle, color: 'var(--ai-text-body)' }}>{l.runningVersion}</td>
                      <td style={{ ...tdStyle, color: 'var(--ai-text-secondary)' }}>{l.businessContext}</td>
                      <td style={{ ...tdStyle, textAlign: 'right' }}>
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedId(l.id); }}
                          className="vd-btn"
                          aria-label={`View ${l.signalId} on ${l.host}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', cursor: 'pointer' }}
                        >
                          View
                          <IconChevronRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !globalEmpty && filtered.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
            <span>{filtered.length} of {signalKpis.links} signal-asset links</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              Rows per page:
              <RowsPerPage options={['5', '10', '25', '50', '100']} value={String(rowsPerPage)} onChange={(v) => setRowsPerPage(Number(v))} />
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
              <PagerBtn label="First page" disabled={safePage === 0} onClick={() => setPage(0)}>⏮</PagerBtn>
              <PagerBtn label="Previous page" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>◀</PagerBtn>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{safePage + 1}</span>
              <PagerBtn label="Next page" disabled={safePage >= totalPages - 1} onClick={() => setPage(safePage + 1)}>▶</PagerBtn>
              <PagerBtn label="Last page" disabled={safePage >= totalPages - 1} onClick={() => setPage(totalPages - 1)}>⏭</PagerBtn>
            </span>
            <span>{rangeLabel}</span>
          </div>
        )}
      </div>

      {selected && <SignalDrawer link={selected} onClose={() => setSelectedId(null)} onViewAsset={(h) => { setSelectedId(null); onViewAsset(h); }} />}
    </div>
  );
}

/* ------------------------------------------------------------------------- */

const thStyle = {
  textAlign: 'left' as const,
  padding: '11px 14px',
  borderBottom: '1px solid var(--ai-border-2)',
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: 0.4,
  color: 'var(--ai-text-muted)',
  textTransform: 'uppercase' as const,
  whiteSpace: 'nowrap' as const,
  background: '#fff',
};

const tdStyle = {
  padding: '12px 14px',
  borderBottom: '1px solid var(--ai-border-2)',
  fontSize: 13,
  verticalAlign: 'middle' as const,
  whiteSpace: 'nowrap' as const,
};

function Badge({ bg, color, children }: { bg: string; color: string; children: ReactNode }) {
  return (
    <span style={{ display: 'inline-block', fontSize: 11.5, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: bg, color, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function PagerBtn({ children, label, disabled, onClick }: { children: ReactNode; label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="vd-btn"
      style={{ background: 'none', border: 'none', color: disabled ? '#B7C0CC' : '#4C5568', fontSize: 13, cursor: disabled ? 'default' : 'pointer', padding: '2px 4px' }}
    >
      {children}
    </button>
  );
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isDefault = value === 'all';

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const items = [{ v: 'all', label }, ...options.map((o) => ({ v: o, label: o }))];

  return (
    <div ref={ref} style={{ position: 'relative' }} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
      <button
        className="vd-btn vd-btn-outline vd-btn-tb"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ fontWeight: isDefault ? 500 : 600, borderColor: isDefault ? 'var(--ai-border-3)' : 'var(--vd-primary)', color: isDefault ? undefined : 'var(--vd-primary)' }}
      >
        {isDefault ? label : value}
        <IconChevronDown size={13} style={{ color: isDefault ? 'var(--ai-text-faint)' : 'var(--vd-primary)' }} />
      </button>
      {open && (
        <div role="listbox" style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 4px)', left: 0, minWidth: 190, maxHeight: 280, overflowY: 'auto', background: '#fff', border: '1px solid var(--ai-border-3)', borderRadius: 11, boxShadow: 'var(--vd-shadow-lift)', padding: 4 }}>
          {items.map((opt) => {
            const sel = value === opt.v;
            return (
              <button
                key={opt.v}
                role="option"
                aria-selected={sel}
                className="vd-btn"
                onClick={() => { onChange(opt.v); setOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', textAlign: 'left', padding: '8px 10px', borderRadius: 8, border: 'none', background: sel ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'transparent', fontSize: 13, color: sel ? 'var(--vd-primary)' : 'var(--ai-text-body)', fontWeight: sel ? 600 : 500 }}
              >
                {opt.label}
                {sel && <IconCircleCheck size={13} style={{ marginLeft: 'auto' }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyState({ filtered, onClear, onSync }: { filtered: boolean; onClear: () => void; onSync: () => void }) {
  return (
    <div style={{ padding: '64px 24px', textAlign: 'center' }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--vd-app-bg)', color: 'var(--ai-text-faint)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
        <IconSearch size={26} />
      </div>
      <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>
        {filtered ? 'No signals match your filters' : 'No signals matched your deployed assets'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6, maxWidth: 460, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5 }}>
        {filtered
          ? 'Try adjusting your search or clearing filters.'
          : 'A signal is shown only when its affected platform and version match a deployed, governed asset. Sync your sources to pull the latest vendor intelligence.'}
      </div>
      {filtered ? (
        <button onClick={onClear} className="vd-btn vd-btn-outline" style={{ marginTop: 16, padding: '9px 16px', borderRadius: 10, fontSize: 13 }}>Clear all filters</button>
      ) : (
        <button onClick={onSync} className="vd-btn vd-btn-outline" style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 10, fontSize: 13 }}>
          <IconRefresh size={14} style={{ color: 'var(--vd-primary)' }} />
          Sync all sources
        </button>
      )}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div style={{ padding: '10px 16px' }}>
      <div className="vd-skel" style={{ height: 20, width: '40%', margin: '8px 0 16px' }} />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--ai-border-2)' }}>
          <div className="vd-skel" style={{ height: 20, width: 72, borderRadius: 999 }} />
          <div className="vd-skel" style={{ height: 14, flex: '2 1 0' }} />
          <div className="vd-skel" style={{ height: 20, width: 60, borderRadius: 999 }} />
          <div className="vd-skel" style={{ height: 14, flex: '1.5 1 0' }} />
          <div className="vd-skel" style={{ height: 14, flex: '1 1 0' }} />
          <div className="vd-skel" style={{ height: 14, width: 54 }} />
        </div>
      ))}
    </div>
  );
}
