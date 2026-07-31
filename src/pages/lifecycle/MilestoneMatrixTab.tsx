import { useEffect, useMemo, useState } from 'react';
import { platforms } from './data';
import type { PlatformRow } from './data';
import { PlatformDeviceModal } from './PlatformDeviceModal';
import type { MilestoneFocus } from './PlatformDeviceModal';
import { getMilestoneMatrix } from './services';
import type { MatrixFilters } from './services';
import { useLifecycle } from './LifecycleContext';
import { Select as VdSelect } from '../../components/Select';
import { useMeasuredHeight } from '../../lib/useMeasuredHeight';
import { IconSortArrows, IconInfo, IconRefresh, IconSearch, IconDownload } from '../../components/icons';

// Risk Score + Affected Services columns removed; width redistributed across
// the remaining columns (platform flexes, milestone counts sit even).
const MGRID = 'minmax(240px,2.4fr) 104px 96px 96px 96px 96px 112px';
type Col = 'eos' | 'eovs' | 'eol' | 'nn1' | 'advisory';
const COL_LABEL: Record<Col, string> = { eos: 'EOS', eovs: 'EOVS', eol: 'EOL', nn1: 'N/N-1', advisory: 'Advisory' };
const COL_TIP: Record<Col, string> = {
  eos: 'EOS breached', eovs: 'EOVS within 90 days', eol: 'EOL breached',
  nn1: 'N/N-1 versions behind', advisory: 'advisories open',
};
const badCols: Record<Col, 'red' | 'amber'> = { eos: 'red', eovs: 'amber', eol: 'red', nn1: 'amber', advisory: 'amber' };
type SortKey = 'platform' | 'devices';

const MTYPES = ['All types', 'EOS', 'EOVS', 'EOL', 'N/N-1', 'Advisory'];
const MSTATUS = ['All statuses', 'Breached', 'Approaching', 'Healthy'];
const TIMELINE = ['Any timeline', 'Next 90 days', 'Next 180 days', 'Within 18 months'];
const TYPE_FIELD: Record<string, Col> = { EOS: 'eos', EOVS: 'eovs', EOL: 'eol', 'N/N-1': 'nn1', Advisory: 'advisory' };

function statusOf(p: PlatformRow): string {
  if (p.eol > 0 || p.eos > 0) return 'Breached';
  if (p.eovs > 0 || p.advisory > 0 || p.nn1 > 0) return 'Approaching';
  return 'Healthy';
}

export function MilestoneMatrixTab({ onReviewBundle }: { onReviewBundle: () => void }) {
  const lc = useLifecycle();
  const [sortKey, setSortKey] = useState<SortKey>('devices');
  const [sortAsc, setSortAsc] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focus, setFocus] = useState<MilestoneFocus | null>(null);
  const [loading, setLoading] = useState(true);
  const [rowsData, setRowsData] = useState<PlatformRow[]>(platforms);
  // filter toolbar state
  const [search, setSearch] = useState('');
  const [vendor, setVendor] = useState('All vendors');
  const [mtype, setMtype] = useState('All types');
  const [mstatus, setMstatus] = useState('All statuses');
  const [timeline, setTimeline] = useState('Any timeline');
  const [refreshing, setRefreshing] = useState(false);
  // Measure the sticky toolbar so the table header pins right beneath it.
  const [toolbarRef, toolbarH] = useMeasuredHeight<HTMLDivElement>(58);
  const headTop = `calc(var(--lc-sticky-top, 48px) + ${toolbarH}px)`;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const filters: MatrixFilters = { vendor: 'All vendors', criticality: 'All criticality' };
    getMilestoneMatrix(filters).then((data) => {
      if (alive) { setRowsData(data); setLoading(false); }
    });
    return () => { alive = false; };
  }, []);

  const vendors = useMemo(() => ['All vendors', ...Array.from(new Set(rowsData.map((p) => p.vendor)))], [rowsData]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rowsData.filter((p) => {
      if (q && !(p.platform.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q))) return false;
      if (vendor !== 'All vendors' && p.vendor !== vendor) return false;
      if (mtype !== 'All types' && !(p[TYPE_FIELD[mtype]] > 0)) return false;
      if (mstatus !== 'All statuses' && statusOf(p) !== mstatus) return false;
      return true;
    });
    const dir = sortAsc ? 1 : -1;
    return [...list].sort((a, b) => (sortKey === 'platform'
      ? a.platform.localeCompare(b.platform) * (sortAsc ? 1 : -1)
      : (a.devices - b.devices) * dir));
  }, [rowsData, search, vendor, mtype, mstatus, sortKey, sortAsc]);

  // Totals across the currently filtered dataset (recomputes with filters/sort).
  const totals = useMemo(() => rows.reduce(
    (a, p) => ({ devices: a.devices + p.devices, eos: a.eos + p.eos, eovs: a.eovs + p.eovs, eol: a.eol + p.eol, nn1: a.nn1 + p.nn1, advisory: a.advisory + p.advisory }),
    { devices: 0, eos: 0, eovs: 0, eol: 0, nn1: 0, advisory: 0 },
  ), [rows]);

  function setSort(key: SortKey) {
    if (key === sortKey) setSortAsc((s) => !s);
    else { setSortKey(key); setSortAsc(key === 'platform'); }
  }

  function exportCsv() {
    const head = 'platform,vendor,devices,eos,eovs,eol,nn1,advisory';
    const body = rows.map((p) => [p.platform, p.vendor, p.devices, p.eos, p.eovs, p.eol, p.nn1, p.advisory].join(',')).join('\n');
    const blob = new Blob([`${head}\n${body}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'milestone-matrix.csv'; a.click(); URL.revokeObjectURL(url);
    lc.pushToast(`Exported ${rows.length} platforms to CSV`, 'success');
  }
  function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); lc.pushToast('Matrix data refreshed', 'success'); }, 700);
  }

  const openCell = (p: PlatformRow, col: Col, value: number) => setFocus({ platform: p, milestone: COL_LABEL[col], count: value });

  return (
    <div>
      {/* Search + filters — sticky beneath the shared chrome (matches EOL Status). */}
      <div ref={toolbarRef} className="vd-toolbar" style={{ position: 'sticky', top: 'var(--lc-sticky-top, 48px)', zIndex: 12, background: 'var(--vd-app-bg)', paddingTop: 8, paddingBottom: 8 }}>
        <div className="vd-search" style={{ minWidth: 220, flex: '1 1 240px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search platform, vendor, or milestone…" />
        </div>
        <LabeledSelect label="Vendor" value={vendor} onChange={setVendor} options={vendors} minWidth={140} />
        <LabeledSelect label="Milestone type" value={mtype} onChange={setMtype} options={MTYPES} minWidth={140} />
        <LabeledSelect label="Milestone status" value={mstatus} onChange={setMstatus} options={MSTATUS} minWidth={150} />
        <LabeledSelect label="Timeline" value={timeline} onChange={setTimeline} options={TIMELINE} minWidth={150} />
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <button onClick={exportCsv} className="vd-btn vd-btn-outline vd-btn-tb"><IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Download CSV</button>
          <button onClick={refresh} aria-label="Refresh" className="vd-btn vd-btn-icon vd-btn-tb icon-only"><IconRefresh size={15} style={{ animation: refreshing ? 'vdSpin .8s linear infinite' : undefined }} /></button>
        </span>
      </div>

      {/* legend + result count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, flexWrap: 'wrap', fontSize: 12, color: 'var(--vd-text-secondary)' }}>
        <Legend color="var(--vd-red)" label="Breached" />
        <Legend color="var(--vd-orange)" label="≤ 90 days" />
        <Legend color="var(--vd-amber-text)" label="≤ 180 days" />
        <Legend color="var(--vd-green)" label="Healthy" />
        <Legend color="var(--ai-border-3)" label="No data" />
        <span style={{ marginLeft: 'auto', fontSize: 12.5, color: 'var(--vd-text-muted)' }}><b style={{ color: 'var(--vd-text-heading)' }}>{rows.length}</b> of 47 platforms</span>
      </div>

      {/* matrix */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, marginTop: 10 }}>
        <div>
          <div style={{ position: 'sticky', top: headTop, zIndex: 8, display: 'grid', gridTemplateColumns: MGRID, gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', background: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
            <SortHeader label="Platform" active={sortKey === 'platform'} asc={sortAsc} onClick={() => setSort('platform')} />
            <SortHeader label="Devices" active={sortKey === 'devices'} asc={sortAsc} onClick={() => setSort('devices')} />
            <span style={{ textAlign: 'center' }}>EOS</span><span style={{ textAlign: 'center' }}>EOVS</span><span style={{ textAlign: 'center' }}>EOL</span><span style={{ textAlign: 'center' }}>N/N-1</span><span style={{ textAlign: 'center' }}>Advisory</span>
          </div>
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <div key={i} className="vd-skel" style={{ height: 44, margin: '8px 20px' }} />)
          ) : rows.length === 0 ? (
            <div style={{ padding: '56px 24px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>No platforms match your filters</div>
              <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust the search or filters above.</div>
            </div>
          ) : rows.map((p) => <MatrixRow key={p.platform} p={p} hovered={hovered} setHovered={setHovered} onCell={openCell} />)}
          {!loading && rows.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: MGRID, gap: 10, alignItems: 'center', padding: '13px 20px', background: 'var(--vd-app-bg)', fontWeight: 600 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--vd-text-heading)' }}>Total</span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{totals.devices}</span>
              {(['eos', 'eovs', 'eol', 'nn1', 'advisory'] as const).map((k) => (
                <span key={k} style={{ textAlign: 'center', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{totals[k]}</span>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderTop: '1px solid var(--ai-border-2)', fontSize: 12.5, color: 'var(--ai-text-muted)', flexWrap: 'wrap' }}>
          <span>Showing 1–{rows.length} of 47 platforms</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
            <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700 }}>1</span>
            {[2, 3, 4].map((n) => <span key={n} style={{ minWidth: 26, height: 26, padding: '0 7px', borderRadius: 8, border: '1px solid var(--ai-border-3)', color: 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 600 }}>{n}</span>)}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12, fontSize: 12, color: 'var(--vd-text-muted)', flexWrap: 'wrap' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IconInfo size={13} /> All times shown in your local time (IST)</span>
        <button onClick={() => lc.pushToast('Matrix data refreshed', 'success')} className="vd-btn" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 0, border: 'none', background: 'none', fontSize: 12, color: 'var(--vd-text-muted)', cursor: 'pointer' }}><IconRefresh size={13} /> Data refreshed 2 min ago</button>
      </div>

      {focus && (
        <PlatformDeviceModal
          focus={focus}
          onClose={() => setFocus(null)}
          onBuildBundle={() => { setFocus(null); onReviewBundle(); }}
        />
      )}
    </div>
  );
}

function LabeledSelect({ label, options, value, onChange, minWidth = 150 }: { label: string; options: string[]; value: string; onChange: (v: string) => void; minWidth?: number }) {
  return (
    <label className="vd-field">
      <span className="vd-field-label">{label}</span>
      <VdSelect value={value} onChange={onChange} options={options} minWidth={minWidth} ariaLabel={label} />
    </label>
  );
}

function MatrixRow({ p, hovered, setHovered, onCell }: { p: PlatformRow; hovered: string | null; setHovered: (v: string | null) => void; onCell: (p: PlatformRow, col: Col, value: number) => void }) {
  const cells: { col: Col; value: number }[] = [
    { col: 'eos', value: p.eos }, { col: 'eovs', value: p.eovs }, { col: 'eol', value: p.eol },
    { col: 'nn1', value: p.nn1 }, { col: 'advisory', value: p.advisory },
  ];
  return (
    <div className="vd-row" style={{ display: 'grid', gridTemplateColumns: MGRID, gap: 10, alignItems: 'center', padding: '13px 20px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff' }}>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.platform}</span>
        <span style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>{p.vendor}</span>
      </span>
      <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)' }}>{p.devices}</span>
      {cells.map((c) => {
        const key = `${p.platform}-${c.col}`;
        const tone = c.value === 0 ? 'ok' : badCols[c.col];
        const style = tone === 'ok'
          ? { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)', border: 'var(--vd-green-border)' }
          : tone === 'red' ? { bg: 'var(--vd-red-bg)', color: 'var(--vd-red-text)', border: 'var(--vd-red-border)' }
          : { bg: 'var(--vd-amber-bg)', color: 'var(--vd-amber-text)', border: 'var(--vd-amber-border)' };
        const disabled = c.value === 0;
        return (
          <span key={c.col} style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <button
              className="vd-btn"
              disabled={disabled}
              aria-label={`${p.platform} ${COL_LABEL[c.col]}: ${c.value} devices`}
              onMouseEnter={() => setHovered(key)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(key)}
              onBlur={() => setHovered(null)}
              onClick={() => !disabled && onCell(p, c.col, c.value)}
              style={{ minWidth: 34, padding: '4px 8px', borderRadius: 8, border: `1px solid ${style.border}`, background: style.bg, color: style.color, fontSize: 12.5, fontWeight: 700, cursor: disabled ? 'default' : 'pointer' }}
            >
              {c.value}
            </button>
            {hovered === key && c.value > 0 && (
              <span role="tooltip" style={{ position: 'absolute', top: '100%', marginTop: 4, background: 'var(--vd-json-bg)', color: '#fff', fontSize: 11, padding: '5px 9px', borderRadius: 7, whiteSpace: 'nowrap', zIndex: 5 }}>
                {COL_TIP[c.col]} — {c.value} devices
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function SortHeader({ label, active, asc, onClick }: { label: string; active: boolean; asc: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-sort={active ? (asc ? 'ascending' : 'descending') : 'none'} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: active ? 'var(--vd-primary)' : 'var(--ai-text-muted)', textTransform: 'uppercase', cursor: 'pointer' }}>
      {label} <IconSortArrows size={11} />
    </button>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: '50%', background: color }} />{label}</span>;
}
