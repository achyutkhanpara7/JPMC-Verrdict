import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { getParam, writeParams } from '../../lib/url';
import { bundles, riskDevices } from './data';
import type { Bundle, IndividualAlert, Severity } from './data';
import { SevBadge } from './bits';
import { RiskInvestigationDrawer } from './RiskInvestigationDrawer';
import { useLifecycle } from './LifecycleContext';
import { exportAlerts } from './services';
import { Menu } from '../../components/Menu';
import type { MenuItem } from '../../components/Menu';
import { useMeasuredHeight } from '../../lib/useMeasuredHeight';
import { RowsPerPage } from '../../components/Select';
import {
  IconSearch, IconClock, IconShieldCheck, IconChevronDown, IconSortArrows,
  IconCircleCheck, IconSparkle, IconLayers, IconLink, IconNetwork, IconBrackets, IconPulse,
  IconMoreVertical, IconPlusCircle, IconExternal, IconUser,
} from '../../components/icons';
import {
  highPriorityAlerts, lowPriorityAlerts, highPriorityFilterOptions, bundleFilterOptions,
  alertTypeOf, vendorOf, horizonBucketOf, horizonDays, isOverdue, ackKeyOf, bundleVendorOf,
  serialOf, versionOf, triggerRuleOf, criticalityOf, complianceOf, daysAwayLabel, workflowStateLabel,
} from './alertPriority';
import {
  AlertPriorityTabs, AppliedFilterChips, LabeledFilter, AlertTableToolbar, Tag, Spinner,
} from './alertCenterParts';
import type { AppliedChip } from './alertCenterParts';

interface Props {
  onReviewBundle: (id: string) => void;
}

type PriorityView = 'high' | 'low';

export function AlertCenterTab({ onReviewBundle }: Props) {
  const initial = (getParam('av') as PriorityView) || 'high';
  const [view, setView] = useState<PriorityView>(initial === 'low' ? 'low' : 'high');
  const [openDevice, setOpenDevice] = useState<string | null>(null);

  function selectView(next: PriorityView) {
    writeParams({ p: 'lifecycle', ltab: 'alerts', av: next });
    setView(next);
  }

  // Inspect uses the existing investigation drawer; map an alert → its device.
  function inspect(a: IndividualAlert) {
    const dev = riskDevices.find((d) => d.host === a.asset) ?? riskDevices[0];
    setOpenDevice(dev.id);
  }
  const drawerDevice = openDevice ? riskDevices.find((d) => d.id === openDevice) : null;

  return (
    <div>
      {/* Secondary priority tabs — subordinate to the main lifecycle nav. */}
      <AlertPriorityTabs
        active={view}
        onSelect={(id) => selectView(id as PriorityView)}
        tabs={[
          { id: 'high', label: 'Individual Alert', count: highPriorityAlerts.length },
          { id: 'low', label: 'Bundle Alerts', count: lowPriorityAlerts.length },
        ]}
      />

      {/* Both panels stay mounted (toggled) so each tab keeps its own filters,
          selection, sort, and pagination when the user switches back. */}
      <div role="tabpanel" id="ppanel-high" aria-labelledby="ptab-high" hidden={view !== 'high'}>
        <HighPriorityTab onInspect={inspect} onReviewBundle={onReviewBundle} />
      </div>
      <div role="tabpanel" id="ppanel-low" aria-labelledby="ptab-low" hidden={view !== 'low'}>
        <LowPriorityTab onReviewBundle={onReviewBundle} />
      </div>

      {drawerDevice && (
        <RiskInvestigationDrawer
          device={drawerDevice}
          onClose={() => setOpenDevice(null)}
          onCreateRemediation={() => { setOpenDevice(null); onReviewBundle('b1'); }}
        />
      )}
    </div>
  );
}

/* =====================================================================
   HIGH PRIORITY — individual urgent alerts requiring direct action
   ===================================================================== */

interface ColumnDef { key: string; label: string; w: string; optional?: boolean; sortable?: boolean; align?: 'right' }
// Columns mirror the approved High Priority reference layout. Min widths are
// kept small so the full set always fits the content width (fr units absorb
// the slack) — this prevents the row from overflowing and clipping Actions.
const HIGH_COLUMNS: ColumnDef[] = [
  { key: 'severity', label: 'Severity', w: '92px', sortable: true },
  { key: 'trigger', label: 'Trigger', w: 'minmax(150px,1.6fr)' },
  { key: 'asset', label: 'Asset', w: 'minmax(112px,1fr)' },
  { key: 'platform', label: 'Platform', w: 'minmax(96px,0.8fr)', optional: true },
  { key: 'version', label: 'Version', w: '84px', optional: true },
  { key: 'days', label: 'Days', w: '78px', sortable: true },
  { key: 'state', label: 'State', w: '116px' },
  { key: 'owner', label: 'Owner', w: '58px', optional: true },
];
const DEFAULT_HIDDEN = new Set<string>();
const SEV_RANK: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const HIGH_PAGE = 10;
type SortKey = 'severity' | 'days';

const H_ALL = {
  severity: 'All severities', type: 'All types', status: 'All statuses',
  horizon: 'All horizons', environment: 'All environments', vendor: 'All vendors', owner: 'All owners',
};

function HighPriorityTab({ onInspect, onReviewBundle }: { onInspect: (a: IndividualAlert) => void; onReviewBundle: (id: string) => void }) {
  const lc = useLifecycle();
  const opts = useMemo(() => highPriorityFilterOptions(), []);
  const [search, setSearch] = useState('');
  const [f, setF] = useState({ ...H_ALL });
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set(DEFAULT_HIDDEN));
  const [exporting, setExporting] = useState(false);
  const [toolbarRef, toolbarH] = useMeasuredHeight<HTMLDivElement>(58);
  const headTop = `calc(var(--lc-sticky-top, 48px) + ${toolbarH}px)`;

  function displayedStatus(a: IndividualAlert): string {
    return workflowStateLabel(lc.isAcknowledged(ackKeyOf(a)) ? 'Acknowledged' : a.state);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = highPriorityAlerts.filter((a) => {
      if (f.severity !== H_ALL.severity && a.priority !== f.severity) return false;
      if (f.type !== H_ALL.type && alertTypeOf(a) !== f.type) return false;
      if (f.status !== H_ALL.status && displayedStatus(a) !== f.status) return false;
      if (f.horizon !== H_ALL.horizon && horizonBucketOf(a) !== f.horizon) return false;
      if (f.environment !== H_ALL.environment && criticalityOf(a) !== f.environment) return false;
      if (f.vendor !== H_ALL.vendor && vendorOf(a.assetModel) !== f.vendor) return false;
      if (f.owner !== H_ALL.owner && a.team !== f.owner) return false;
      if (q && !`${a.id} ${serialOf(a)} ${a.assetModel} ${versionOf(a.assetModel)} ${a.team} ${vendorOf(a.assetModel)} ${triggerRuleOf(a)}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort) {
      rows = [...rows].sort((a, b) => {
        const d = sort.key === 'severity'
          ? SEV_RANK[a.priority] - SEV_RANK[b.priority]
          : (horizonDays(a) ?? 9e9) - (horizonDays(b) ?? 9e9);
        return sort.dir === 'asc' ? d : -d;
      });
    }
    return rows;
    // displayedStatus depends on lc ack state; include counts to re-run
  }, [search, f, sort, lc.counts]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageCount = Math.max(1, Math.ceil(filtered.length / HIGH_PAGE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * HIGH_PAGE, safePage * HIGH_PAGE + HIGH_PAGE);
  const from = filtered.length === 0 ? 0 : safePage * HIGH_PAGE + 1;
  const to = Math.min(filtered.length, safePage * HIGH_PAGE + HIGH_PAGE);

  const visibleCols = HIGH_COLUMNS.filter((c) => !hidden.has(c.key));
  const template = `30px ${visibleCols.map((c) => c.w).join(' ')} 116px`;

  const chips: AppliedChip[] = [
    f.severity !== H_ALL.severity && { key: 'sev', label: 'Severity', value: f.severity, onRemove: () => patch('severity', H_ALL.severity) },
    f.type !== H_ALL.type && { key: 'type', label: 'Type', value: f.type, onRemove: () => patch('type', H_ALL.type) },
    f.status !== H_ALL.status && { key: 'status', label: 'Status', value: f.status, onRemove: () => patch('status', H_ALL.status) },
    f.horizon !== H_ALL.horizon && { key: 'hz', label: 'Horizon', value: f.horizon, onRemove: () => patch('horizon', H_ALL.horizon) },
    f.environment !== H_ALL.environment && { key: 'env', label: 'Environment', value: f.environment, onRemove: () => patch('environment', H_ALL.environment) },
    f.vendor !== H_ALL.vendor && { key: 'vendor', label: 'Vendor', value: f.vendor, onRemove: () => patch('vendor', H_ALL.vendor) },
    f.owner !== H_ALL.owner && { key: 'owner', label: 'Owner', value: f.owner, onRemove: () => patch('owner', H_ALL.owner) },
  ].filter(Boolean) as AppliedChip[];

  function patch(key: keyof typeof f, value: string) { setF((s) => ({ ...s, [key]: value })); setPage(0); }
  function clearAll() { setF({ ...H_ALL }); setSearch(''); setPage(0); }
  function toggleSort(key: SortKey) {
    setSort((s) => (s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  }

  const pageIds = rows.map((r) => r.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  function toggleAll() {
    setSelected((s) => {
      const n = new Set(s);
      if (allOnPage) pageIds.forEach((id) => n.delete(id));
      else pageIds.forEach((id) => n.add(id));
      return n;
    });
  }
  function toggleOne(id: string) {
    setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  }

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await exportAlerts({ view: 'high-priority', count: filtered.length });
      lc.pushToast(`Exported ${res.rows} high-priority alerts to ${res.filename}`, 'success');
    } catch (e) {
      lc.pushToast(e instanceof Error ? e.message : 'Export failed', 'error');
    } finally { setExporting(false); }
  }

  const selectedAlerts = filtered.filter((a) => selected.has(a.id));
  const bulkItems: MenuItem[] = [
    { label: `Acknowledge ${selected.size} selected`, icon: <IconCircleCheck size={15} />, onSelect: () => { selectedAlerts.forEach((a) => lc.acknowledge(ackKeyOf(a), a.asset)); setSelected(new Set()); } },
    { label: 'Create remediation request', icon: <IconPlusCircle size={15} />, onSelect: () => { lc.createRemediation(selectedAlerts.map(ackKeyOf), `${selected.size} alerts`); setSelected(new Set()); } },
    { label: 'Export selected', icon: <IconExternal size={15} />, onSelect: handleExport },
  ];
  const columnItems: MenuItem[] = HIGH_COLUMNS.filter((c) => c.optional).map((c) => ({
    label: `${hidden.has(c.key) ? 'Show' : 'Hide'} ${c.label}`,
    icon: hidden.has(c.key) ? undefined : <IconCircleCheck size={14} />,
    onSelect: () => setHidden((h) => { const n = new Set(h); if (n.has(c.key)) n.delete(c.key); else n.add(c.key); return n; }),
  }));

  return (
    <div style={{ marginTop: 18 }}>
      <h3 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>High-priority individual alerts</h3>
      <p style={{ margin: '5px 0 14px', fontSize: 13, color: 'var(--vd-text-secondary)' }}>Review urgent lifecycle and advisory alerts that require individual action.</p>

      {/* Filters — sticky beneath the shared chrome, own to this tab. */}
      <div ref={toolbarRef} className="vd-toolbar" style={{ position: 'sticky', top: 'var(--lc-sticky-top, 48px)', zIndex: 12, background: 'var(--vd-app-bg)', paddingTop: 8, paddingBottom: 8 }}>
        <div className="vd-search" style={{ minWidth: 220, flex: '1 1 260px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search alert ID, asset, model, serial, owner, or vendor…" />
        </div>
        <LabeledFilter label="Severity" value={f.severity} onChange={(v) => patch('severity', v)} options={[H_ALL.severity, ...opts.severity]} minWidth={130} />
        <LabeledFilter label="Alert type" value={f.type} onChange={(v) => patch('type', v)} options={[H_ALL.type, ...opts.type]} minWidth={120} />
        <LabeledFilter label="Status" value={f.status} onChange={(v) => patch('status', v)} options={[H_ALL.status, ...opts.status]} minWidth={140} />
        <LabeledFilter label="Time horizon" value={f.horizon} onChange={(v) => patch('horizon', v)} options={[H_ALL.horizon, ...opts.horizon]} minWidth={140} />
        <LabeledFilter label="Environment" value={f.environment} onChange={(v) => patch('environment', v)} options={[H_ALL.environment, ...opts.environment]} minWidth={140} />
        <LabeledFilter label="Vendor" value={f.vendor} onChange={(v) => patch('vendor', v)} options={[H_ALL.vendor, ...opts.vendor]} minWidth={120} />
        <LabeledFilter label="Owner" value={f.owner} onChange={(v) => patch('owner', v)} options={[H_ALL.owner, ...opts.owner]} minWidth={140} />
        <AlertTableToolbar columnItems={columnItems} onExport={handleExport} exporting={exporting} bulkItems={bulkItems} selectedCount={selected.size} />
      </div>

      <AppliedFilterChips chips={chips} onClearAll={clearAll} resultLabel={`${filtered.length} of ${highPriorityAlerts.length} high-priority alerts`} />

      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, marginTop: 10 }}>
        <div>
          {/* Header — sticky to the page (no overflow wrapper, so the sticky
              containing block stays #vd-main). The grid is responsive:
              minmax/fr columns compress rather than forcing h-scroll. */}
          <div style={{ position: 'sticky', top: headTop, zIndex: 8, display: 'grid', gridTemplateColumns: template, gap: 10, padding: '11px 16px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', background: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
            <span><input type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all on page" style={{ accentColor: 'var(--vd-primary)', width: 14, height: 14 }} /></span>
            {visibleCols.map((c) => (
              <span key={c.key} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {c.sortable ? (
                  <button onClick={() => toggleSort(c.key as SortKey)} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4, font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', color: sort?.key === c.key ? 'var(--vd-primary)' : 'inherit', cursor: 'pointer' }}>
                    {c.label} <IconSortArrows size={11} />
                  </button>
                ) : c.label}
              </span>
            ))}
            <span style={{ textAlign: 'right' }}>Actions</span>
          </div>
          {rows.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>No matching alerts</div>
              <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust the search or filters above.</div>
            </div>
          ) : rows.map((a) => (
            <HighRow key={a.id} a={a} cols={visibleCols} template={template} status={displayedStatus(a)} checked={selected.has(a.id)} onCheck={() => toggleOne(a.id)} onInspect={() => onInspect(a)} lc={lc} onReviewBundle={onReviewBundle} />
          ))}
          {filtered.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: template, gap: 10, alignItems: 'center', padding: '13px 16px', background: 'var(--vd-app-bg)', fontWeight: 600 }}>
              <span aria-hidden="true" />
              {visibleCols.map((c) => (
                <span key={c.key} style={{ minWidth: 0, fontSize: 12.5, fontWeight: c.key === 'severity' || c.key === 'trigger' ? 700 : 600, color: c.key === 'severity' || c.key === 'trigger' ? 'var(--vd-text-heading)' : 'var(--ai-text-faint)' }}>
                  {c.key === 'severity' ? 'Total' : c.key === 'trigger' ? `${filtered.length} alerts` : '—'}
                </span>
              ))}
              <span aria-hidden="true" />
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
          <span>{selected.size > 0 ? <span style={{ fontWeight: 600, color: 'var(--vd-primary)' }}>{selected.size} selected</span> : `${filtered.length} alerts`}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>Rows per page:<RowsPerPage options={['10', '25', '50']} /></span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <PagerBtn disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>◀</PagerBtn>
            <span style={{ minWidth: 26, height: 26, borderRadius: '50%', background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700 }}>{safePage + 1}</span>
            <PagerBtn disabled={safePage >= pageCount - 1} onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}>▶</PagerBtn>
          </span>
          <span>{from}–{to} of {filtered.length}</span>
        </div>
      </div>
    </div>
  );
}

function HighRow({ a, cols, template, status, checked, onCheck, onInspect, lc, onReviewBundle }: {
  a: IndividualAlert; cols: ColumnDef[]; template: string; status: string; checked: boolean; onCheck: () => void; onInspect: () => void;
  lc: ReturnType<typeof useLifecycle>; onReviewBundle: (id: string) => void;
}) {
  const overdue = isOverdue(a);
  const rowActions: MenuItem[] = [
    { label: 'View details', icon: <IconExternal size={15} />, onSelect: onInspect },
    { label: status === 'Acknowledged' ? 'Acknowledged' : 'Acknowledge', icon: <IconCircleCheck size={15} />, onSelect: () => lc.acknowledge(ackKeyOf(a), a.asset) },
    { label: 'Create remediation request', icon: <IconPlusCircle size={15} />, onSelect: () => lc.createRemediation([ackKeyOf(a)], a.asset) },
    { label: 'Assign owner', icon: <IconUser size={15} />, onSelect: () => lc.pushToast(`Assign owner for ${a.asset} — opening…`, 'info') },
    { label: 'Authorize…', icon: <IconShieldCheck size={15} />, onSelect: () => onReviewBundle('b1') },
  ];

  const stateColor = status.startsWith('Remediation') || status === 'Authorized'
    ? 'var(--vd-green-text)'
    : status === 'New' ? 'var(--vd-primary)' : 'var(--vd-text-muted)';
  const ownerInitial = (a.team.trim()[0] ?? '—').toUpperCase();

  function cell(c: ColumnDef): ReactNode {
    switch (c.key) {
      case 'severity': return <SevBadge level={a.priority} />;
      case 'trigger': {
        const env = criticalityOf(a);
        const envTone = env === 'Mission-critical'
          ? { color: 'var(--vd-red-text)', bg: 'var(--vd-red-bg)' }
          : env === 'Business-critical'
            ? { color: 'var(--vd-orange-text)', bg: 'var(--vd-orange-bg)' }
            : { color: 'var(--vd-text-secondary)', bg: 'var(--vd-chip-bg)' };
        return (
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 5, minWidth: 0, paddingBlock: 2 }}>
            <span title={`Automatic trigger: ${triggerRuleOf(a)}`} style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 5, maxWidth: '100%', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: 'var(--vd-red-text)', background: 'var(--vd-red-bg)', border: '1px solid var(--vd-red-border)', padding: '3px 9px', borderRadius: 10, lineHeight: 1.3 }}>
              {a.triggerIcon === 'clock' ? <IconClock size={12} style={{ flex: '0 0 auto', marginTop: 1 }} /> : <IconShieldCheck size={12} style={{ flex: '0 0 auto', marginTop: 1 }} />}
              <span>Automatic trigger: {triggerRuleOf(a)}</span>
            </span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: envTone.color, background: envTone.bg, padding: '2px 8px', borderRadius: 999 }}>Environment: {env}</span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '2px 8px', borderRadius: 999 }}>State: {complianceOf(a)}</span>
          </span>
        );
      }
      case 'asset': return <span title={serialOf(a)} style={{ display: 'block', fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{serialOf(a)}</span>;
      case 'platform': return <span title={a.assetModel} style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.assetModel}</span>;
      case 'version': return <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{versionOf(a.assetModel)}</span>;
      case 'days': return <span style={{ fontSize: 12.5, fontWeight: 600, color: overdue ? 'var(--vd-red-text)' : 'var(--ai-text-body)' }}>{daysAwayLabel(a)}</span>;
      case 'state': return <span style={{ fontSize: 12.5, fontWeight: 600, color: stateColor }}>{status}</span>;
      case 'owner': return (
        <span title={a.team} aria-label={`Owner: ${a.team}`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: '50%', background: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)', fontSize: 11.5, fontWeight: 700 }}>{ownerInitial}</span>
      );
      default: return null;
    }
  }

  return (
    <div className="vd-row" style={{ display: 'grid', gridTemplateColumns: template, gap: 10, alignItems: 'center', padding: '13px 16px', borderBottom: '1px solid var(--ai-border-2)', background: checked ? '#EFF6FC' : '#fff', boxShadow: checked ? 'inset 3px 0 0 var(--vd-primary)' : 'none' }}>
      <span><input type="checkbox" checked={checked} onChange={onCheck} aria-label={`Select ${serialOf(a)}`} style={{ accentColor: 'var(--vd-primary)', width: 14, height: 14 }} /></span>
      {cols.map((c) => <span key={c.key} style={{ minWidth: 0 }}>{cell(c)}</span>)}
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
        <button onClick={onInspect} className="vd-btn vd-btn-outline" style={{ padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, color: 'var(--vd-primary)' }}>Review</button>
        <Menu
          ariaLabel={`Actions for ${a.id}`}
          items={rowActions}
          trigger={({ toggle, ref, open }) => (
            <button ref={ref} onClick={toggle} aria-expanded={open} aria-label={`More actions for ${a.id}`} className="vd-btn vd-btn-icon" style={{ width: 30, height: 30, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconMoreVertical size={15} />
            </button>
          )}
        />
      </span>
    </div>
  );
}

/* =====================================================================
   LOW PRIORITY — lower-urgency alerts grouped as recommended bundles
   ===================================================================== */

const L_ALL = { status: 'All statuses', risk: 'All severities', vendor: 'All vendors' };

function LowPriorityTab({ onReviewBundle }: { onReviewBundle: (id: string) => void }) {
  const lc = useLifecycle();
  const opts = useMemo(() => bundleFilterOptions(), []);
  const [search, setSearch] = useState('');
  const [f, setF] = useState({ ...L_ALL });
  const [exporting, setExporting] = useState(false);
  const [toolbarRef] = useMeasuredHeight<HTMLDivElement>(58);

  function bundleStatus(b: Bundle): string { return lc.isAuthorizedBundle(b.id) ? 'Authorized' : 'Recommended'; }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bundles.filter((b) => {
      if (f.status !== L_ALL.status && bundleStatus(b) !== f.status) return false;
      if (f.risk !== L_ALL.risk && b.combinedRisk !== f.risk) return false;
      if (f.vendor !== L_ALL.vendor && bundleVendorOf(b) !== f.vendor) return false;
      if (q && !`${b.title} ${b.platform} ${bundleVendorOf(b)}`.toLowerCase().includes(q)) return false;
      return true;
    });
    // bundleStatus depends on authorized set
  }, [search, f, lc.counts]); // eslint-disable-line react-hooks/exhaustive-deps

  function patch(key: keyof typeof f, value: string) { setF((s) => ({ ...s, [key]: value })); }
  function clearAll() { setF({ ...L_ALL }); setSearch(''); }

  const chips: AppliedChip[] = [
    f.status !== L_ALL.status && { key: 'status', label: 'Status', value: f.status, onRemove: () => patch('status', L_ALL.status) },
    f.risk !== L_ALL.risk && { key: 'risk', label: 'Severity', value: f.risk, onRemove: () => patch('risk', L_ALL.risk) },
    f.vendor !== L_ALL.vendor && { key: 'vendor', label: 'Vendor', value: f.vendor, onRemove: () => patch('vendor', L_ALL.vendor) },
  ].filter(Boolean) as AppliedChip[];

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await exportAlerts({ view: 'low-priority-bundles', count: filtered.length });
      lc.pushToast(`Exported ${res.rows} alerts across ${filtered.length} bundles to ${res.filename}`, 'success');
    } catch (e) {
      lc.pushToast(e instanceof Error ? e.message : 'Export failed', 'error');
    } finally { setExporting(false); }
  }

  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <h3 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>Recommended bundles</h3>
        <IconSparkle size={14} style={{ color: 'var(--vd-primary)' }} />
      </div>
      <p style={{ margin: '5px 0 14px', fontSize: 13, color: 'var(--vd-text-secondary)' }}>
        Lower-priority alerts grouped by model, location, lifecycle milestone, and maintenance-window alignment.
      </p>

      <div ref={toolbarRef} className="vd-toolbar" style={{ position: 'sticky', top: 'var(--lc-sticky-top, 48px)', zIndex: 12, background: 'var(--vd-app-bg)', paddingTop: 8, paddingBottom: 8 }}>
        <div className="vd-search" style={{ minWidth: 220, flex: '1 1 280px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bundle, model, vendor, location, or owner…" />
        </div>
        <LabeledFilter label="Bundle status" value={f.status} onChange={(v) => patch('status', v)} options={[L_ALL.status, ...opts.status]} minWidth={150} />
        <LabeledFilter label="Severity" value={f.risk} onChange={(v) => patch('risk', v)} options={[L_ALL.risk, ...opts.risk]} minWidth={120} />
        <LabeledFilter label="Vendor" value={f.vendor} onChange={(v) => patch('vendor', v)} options={[L_ALL.vendor, ...opts.vendor]} minWidth={130} />
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <button onClick={handleExport} disabled={exporting} className="vd-btn vd-btn-outline vd-btn-tb">
            {exporting ? <Spinner /> : <IconExternal size={14} style={{ color: 'var(--vd-primary)' }} />} {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
        </span>
      </div>

      <AppliedFilterChips
        chips={chips}
        onClearAll={clearAll}
        resultLabel={`${lowPriorityAlerts.length} lower-priority alerts · ${filtered.length} of ${bundles.length} recommended bundles`}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
        {filtered.length === 0 ? (
          <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, padding: '48px 24px', textAlign: 'center', boxShadow: 'var(--vd-shadow-card)' }}>
            <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>No matching bundles</div>
            <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust the search or filters above.</div>
          </div>
        ) : filtered.map((b) => <BundleCard key={b.id} b={b} authorized={lc.isAuthorizedBundle(b.id)} onReview={() => onReviewBundle(b.id)} />)}
      </div>

      {filtered.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, padding: '10px 14px', background: 'var(--vd-app-bg)', borderRadius: 12, fontSize: 12.5, color: 'var(--vd-text-secondary)', flexWrap: 'wrap' }}>
          Bundles are grouped by:
          <Tag>Same model</Tag><Tag>Same location</Tag><Tag>Same maintenance window</Tag>
        </div>
      )}
    </div>
  );
}

function bundleIcon(icon: Bundle['icon']) {
  if (icon === 'wifi') return <IconPulse size={18} />;
  if (icon === 'shield') return <IconShieldCheck size={18} />;
  if (icon === 'server') return <IconLayers size={18} />;
  return <IconBrackets size={18} />;
}

function BundleCard({ b, onReview, authorized }: { b: Bundle; onReview: () => void; authorized: boolean }) {
  const [open, setOpen] = useState(false);
  const memberHosts = ['CORE-SW-NYC-01', 'CORE-SW-NYC-02', 'CORE-SW-NYC-03', 'CORE-SW-NYC-04'].slice(0, b.compatible);
  const moreActions: MenuItem[] = [
    { label: 'Inspect included alerts', icon: <IconExternal size={15} />, onSelect: onReview },
    { label: 'Assign owner', icon: <IconUser size={15} />, onSelect: () => setOpen(true) },
    { label: 'Download', icon: <IconLink size={15} />, onSelect: onReview },
  ];
  return (
    <div style={{ border: `1px solid ${authorized ? 'var(--vd-green-border)' : 'var(--vd-border)'}`, borderRadius: 14, background: '#fff', padding: '16px 18px', boxShadow: 'var(--vd-shadow-card)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <span style={{ flex: '0 0 auto', width: 42, height: 42, borderRadius: 11, background: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--vd-inner-highlight)' }}>{bundleIcon(b.icon)}</span>
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>{b.title}</span>
            {authorized && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: 'var(--vd-green-text)', background: 'var(--vd-green-bg)', padding: '2px 8px', borderRadius: 999 }}><IconCircleCheck size={11} /> Authorized</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <Tag>{b.compatible} compatible alerts</Tag><Tag>{b.platform}</Tag><Tag>{bundleVendorOf(b)}</Tag><Tag>Same window</Tag>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <Meta label="Combined risk"><SevBadge level={b.combinedRisk} subtle /></Meta>
          <Meta label={b.due} icon={<IconClock size={13} />}>Earliest milestone</Meta>
          <Meta label={`${b.dependencies}`} icon={<IconLink size={13} />}>Dependencies</Meta>
          <Meta label={`${b.criticalServices}`} icon={<IconNetwork size={13} />}>Critical services</Meta>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={onReview} className="vd-btn vd-btn-outline" style={{ padding: '9px 14px', borderRadius: 10, fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)' }}>Review {b.compatible} alerts</button>
            <button onClick={onReview} disabled={authorized} className="vd-btn vd-btn-primary" style={{ padding: '9px 14px', borderRadius: 10, fontSize: 12.5, boxShadow: 'var(--vd-shadow-primary-btn)', opacity: authorized ? 0.55 : 1 }}>{authorized ? 'Authorized' : 'Review bundle'}</button>
            <Menu
              ariaLabel={`More actions for ${b.title}`}
              items={moreActions}
              trigger={({ toggle, ref, open: mopen }) => (
                <button ref={ref} onClick={toggle} aria-expanded={mopen} aria-label={`More actions for ${b.title}`} className="vd-btn vd-btn-icon" style={{ width: 34, height: 34, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconMoreVertical size={15} />
                </button>
              )}
            />
            <button onClick={() => setOpen((o) => !o)} aria-label={open ? 'Collapse bundle' : 'Expand bundle'} aria-expanded={open} className="vd-btn vd-btn-icon" style={{ width: 34, height: 34, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconChevronDown size={15} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .18s ease' }} />
            </button>
          </div>
        </div>
      </div>
      {open && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--ai-border-2)', animation: 'vdFadeIn .2s ease' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Compatible alerts in this bundle</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {memberHosts.map((h) => (
              <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 11px', border: '1px solid var(--ai-border-2)', borderRadius: 9 }}>
                <IconClock size={14} style={{ color: 'var(--vd-orange)', flex: '0 0 auto' }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-primary)' }}>{h}</span>
                <span style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>{b.platform}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--vd-text-muted)' }}>Compatible · same window</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 10, fontSize: 12, color: 'var(--vd-text-muted)' }}>
            <IconSparkle size={13} style={{ color: 'var(--vd-primary)' }} /> Grouped because they share model, location, and maintenance window.
          </div>
        </div>
      )}
    </div>
  );
}

function Meta({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{icon}{label}</div>
      <div style={{ fontSize: 11, color: 'var(--vd-text-muted)', marginTop: 2 }}>{children}</div>
    </div>
  );
}

function PagerBtn({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} disabled={disabled} className="vd-btn" style={{ minWidth: 30, height: 30, padding: '0 9px', borderRadius: 8, border: '1px solid var(--ai-border-3)', background: '#fff', color: disabled ? '#C0C9D3' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, cursor: disabled ? 'default' : 'pointer' }}>{children}</button>;
}
