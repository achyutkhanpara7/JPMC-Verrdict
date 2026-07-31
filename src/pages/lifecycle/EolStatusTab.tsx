import { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useMeasuredHeight } from '../../lib/useMeasuredHeight';
import type { EolRow, EolStatus } from './data';
import { eolRows, riskDevices } from './data';
import { SegmentBar } from '../../components/AssetVisuals';
import { Select as VdSelect, RowsPerPage } from '../../components/Select';
import { RiskInvestigationDrawer } from './RiskInvestigationDrawer';
import {
  IconSearch, IconDownload, IconRefresh, IconChevronRight, IconSortArrows,
} from '../../components/icons';

// Lifecycle column must fit the 10-box SegmentBar (~137px) without
// compressing; Status is widened so the badge + chevron never clip and
// there is clear space between the lifecycle blocks and the badge.
const GRID = 'minmax(150px,1.5fr) 90px 1.1fr 1.2fr 1.1fr 168px 150px';
const PAGE = 25;

const statusStyle: Record<EolStatus, { bg: string; color: string }> = {
  Breached: { bg: 'var(--vd-red-bg)', color: 'var(--vd-red-text)' },
  '18-mo window': { bg: 'var(--vd-orange-bg)', color: 'var(--vd-orange-text)' },
  Advisory: { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' },
  Healthy: { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
};

export function EolStatusTab({ onReviewBundle }: { onReviewBundle: () => void }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  // Measure the (sticky) filter toolbar so the table header can pin right
  // below it, stacked under the shared sticky chrome (--lc-sticky-top).
  const [toolbarRef, toolbarH] = useMeasuredHeight<HTMLDivElement>(58);
  const headTop = `calc(var(--lc-sticky-top, 48px) + ${toolbarH}px)`;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eolRows.filter((r) => {
      if (statusFilter !== 'All statuses' && r.status !== statusFilter) return false;
      if (q && !(r.platform.toLowerCase().includes(q) || r.serial.toLowerCase().includes(q) || r.version.toLowerCase().includes(q) || r.vendor.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * PAGE, safePage * PAGE + PAGE);
  const from = filtered.length === 0 ? 0 : safePage * PAGE + 1;
  const to = Math.min(filtered.length, safePage * PAGE + PAGE);

  // Representative device for the investigation drawer (most critical).
  const investigate = riskDevices.find((d) => d.risk === 'Critical') ?? riskDevices[0];

  return (
    <div>
      {/* Toolbar — sticky below the shared chrome. Alert banner + lifecycle
          KPIs now live in the shared page-level header above the tabs. */}
      <div
        ref={toolbarRef}
        className="vd-toolbar"
        style={{ position: 'sticky', top: 'var(--lc-sticky-top, 48px)', zIndex: 12, background: 'var(--vd-app-bg)', paddingTop: 8, paddingBottom: 8 }}
      >
        <div className="vd-search" style={{ minWidth: 220, flex: '1 1 240px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search platform, serial, version…" />
        </div>
        <LabeledSelect label="Scope" options={['All infrastructure', 'Production', 'DMZ', 'Access']} />
        <LabeledSelect label="Timeline" options={['Any timeline', 'Next 90 days', 'Next 180 days', 'Within 18 months']} />
        <LabeledSelect label="Status" options={['All statuses', 'Breached', '18-mo window', 'Advisory', 'Healthy']} value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(0); }} />
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <button className="vd-btn vd-btn-outline vd-btn-tb"><IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Download CSV</button>
          <button aria-label="Refresh" className="vd-btn vd-btn-icon vd-btn-tb icon-only"><IconRefresh size={15} /></button>
        </span>
      </div>

      {/* Table — overflow-x lives on the inner scroller only; the header row is
          sticky to the page, stacked under the toolbar + shared chrome. */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, marginTop: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div>
            <div style={{ position: 'sticky', top: headTop, zIndex: 8, display: 'grid', gridTemplateColumns: GRID, gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 11, fontWeight: 600, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', background: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>Hardware platform <IconSortArrows size={11} /></span>
              <span>Vendor</span><span>Software version</span><span>Serial</span><span>EOL / EOS date</span><span>Lifecycle</span><span>Status</span>
            </div>
            {rows.length === 0 ? (
              <div style={{ padding: '56px 24px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>No matching devices</div>
                <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust your search.</div>
              </div>
            ) : rows.map((r) => <Row key={r.id} r={r} selected={openId === r.id} onOpen={() => setOpenId(r.id)} />)}
            {filtered.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 10, alignItems: 'center', padding: '15px 20px', background: 'var(--vd-app-bg)', fontWeight: 600 }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--vd-text-heading)' }}>Total</span>
                <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{filtered.reduce((a, r) => a + r.count, 0)} devices</span>
                <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
          <span>{filtered.length} of 331 devices</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>Rows per page:
            <RowsPerPage />
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <PagerBtn disabled={safePage === 0} onClick={() => setPage(0)}>⏮</PagerBtn>
            <PagerBtn disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>◀</PagerBtn>
            <span style={{ minWidth: 26, height: 26, borderRadius: '50%', background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700 }}>{safePage + 1}</span>
            <PagerBtn disabled={safePage >= pageCount - 1} onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}>▶</PagerBtn>
            <PagerBtn disabled={safePage >= pageCount - 1} onClick={() => setPage(pageCount - 1)}>⏭</PagerBtn>
          </span>
          <span>{from}–{to} of 331</span>
        </div>
      </div>

      {openId && (
        <RiskInvestigationDrawer
          device={investigate}
          onClose={() => setOpenId(null)}
          onCreateRemediation={() => { setOpenId(null); onReviewBundle(); }}
        />
      )}
    </div>
  );
}

function Row({ r, onOpen, selected }: { r: EolRow; onOpen: () => void; selected?: boolean }) {
  const s = statusStyle[r.status];
  return (
    <div
      className="vd-row" role="button" tabIndex={0} aria-pressed={selected}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
      style={{ display: 'grid', gridTemplateColumns: GRID, gap: 10, alignItems: 'center', padding: '15px 20px', borderBottom: '1px solid var(--ai-border-2)', background: selected ? '#EFF6FC' : '#fff', boxShadow: selected ? 'inset 3px 0 0 var(--vd-primary)' : 'none' }}
    >
      <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.platform}</span>
      <span style={{ fontSize: 13, color: 'var(--ai-text-body)' }}>{r.vendor}</span>
      <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.version}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
        <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.serial}</span>
        <span style={{ flex: '0 0 auto', fontSize: 10, fontWeight: 700, color: 'var(--vd-orange-text)', background: 'var(--vd-orange-bg)', padding: '1px 6px', borderRadius: 6 }}>×{r.count}</span>
      </span>
      <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.date}</span>
      <span><SegmentBar months={r.months} /></span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', padding: '3px 9px', borderRadius: 999, background: s.bg, color: s.color, whiteSpace: 'nowrap' }}>
          {r.status === '18-mo window' ? '18-mo window' : r.status}
        </span>
        <IconChevronRight size={14} style={{ color: 'var(--ai-text-faint)', marginLeft: 'auto' }} />
      </span>
    </div>
  );
}

function LabeledSelect({ label, options, value, onChange }: { label: string; options: string[]; value?: string; onChange?: (v: string) => void }) {
  const [internal, setInternal] = useState(options[0]);
  const v = value ?? internal;
  const set = onChange ?? setInternal;
  return (
    <label className="vd-field">
      <span className="vd-field-label">{label}</span>
      <VdSelect value={v} onChange={set} options={options} minWidth={150} ariaLabel={label} />
    </label>
  );
}

function PagerBtn({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} disabled={disabled} className="vd-btn" style={{ minWidth: 30, height: 30, padding: '0 9px', borderRadius: 8, border: '1px solid var(--ai-border-3)', background: '#fff', color: disabled ? '#C0C9D3' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, cursor: disabled ? 'default' : 'pointer' }}>{children}</button>
  );
}
