import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLifecycle } from './LifecycleContext';
import type { AuditEvent } from './LifecycleContext';
import { Select as VdSelect, RowsPerPage } from '../../components/Select';
import { useMeasuredHeight } from '../../lib/useMeasuredHeight';
import {
  IconSearch, IconDownload, IconRefresh, IconShieldCheck, IconChevronRight, IconLink, IconClock,
} from '../../components/icons';

/* ---------------- seed data (mirrors the reference ledger) ---------------- */
interface LedgerEntry {
  seq: number;
  ts: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
}

const BASE_MS = Date.UTC(2026, 6, 15, 16, 53, 26);
function fmt(ms: number): string {
  return new Date(ms).toISOString().replace('T', ' ').slice(0, 19);
}

const TOP: Omit<LedgerEntry, 'ts'>[] = [
  { seq: 381, actor: 'Borja', role: 'Platform Admin', action: 'remediation.applied', entity: 'ddabaeffc3710f108e32d72d05013105' },
  { seq: 380, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'rules.rule_changed', entity: 'RULE-002' },
  { seq: 379, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'rules.rule_changed', entity: 'RULE-001' },
  { seq: 378, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'rules.rule_changed', entity: 'RULE-001' },
  { seq: 377, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'rules.rule_changed', entity: 'RULE-001' },
  { seq: 376, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'rules.rule_changed', entity: 'RULE-001' },
  { seq: 375, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'verra.action_confirmed', entity: 'ALERT-7A4DAB8102' },
  { seq: 374, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'compliance.escalated', entity: 'ALERT-7A4DAB8102' },
  { seq: 373, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'remediation.authorized', entity: 'ALERT-7A4DAB8102' },
  { seq: 372, actor: 'Raj Nathwani', role: 'Platform Admin', action: 'verra.action_confirmed', entity: 'ALERT-819346BA7C' },
];

const GEN_ACTORS = [
  ['Venkata Mowva', 'Platform Admin'], ['Abhishekkumar Yadav', 'Network Ops'],
  ['Raj Nathwani', 'Platform Admin'], ['Sarah M.', 'Network Ops'], ['system-seed', 'System'],
];
const GEN_ACTIONS = ['verra.action_confirmed', 'remediation.authorized', 'compliance.escalated', 'rules.rule_changed', 'evidence.exported', 'alert.acknowledged'];

const SEED_LEDGER: LedgerEntry[] = [
  ...TOP.map((t, i) => ({ ...t, ts: fmt(BASE_MS - i * 61 * 1000) })),
  ...Array.from({ length: 22 }, (_, k) => {
    const seq = 371 - k;
    const [actor, role] = GEN_ACTORS[k % GEN_ACTORS.length];
    const action = GEN_ACTIONS[k % GEN_ACTIONS.length];
    const entity = action === 'rules.rule_changed' ? `RULE-${String((k % 6) + 1).padStart(3, '0')}` : `ALERT-${((0xa10 + k * 7).toString(16).toUpperCase())}${(k * 131 % 9973).toString(16).toUpperCase().padStart(4, '0')}`;
    return { seq, actor, role, action, entity, ts: fmt(BASE_MS - (10 + k) * 1800 * 1000) };
  }),
];
const SEED_MAX_SEQ = 381;

interface RemediationRequest {
  id: string;
  jira: string;
  asset: string;
  serial: string;
  from: string;
  to: string;
  deadline: string;
  status: 'submitted' | 'in_review' | 'blocked' | 'authorized';
  requestedBy: string;
}
const REMEDIATION: RemediationRequest[] = [
  { id: 'REM-D8B577BF1A', jira: 'NG-80', asset: 'br-west-330-100f-00311', serial: 'FOR22892914', from: '7.2.8', to: '7.4.3', deadline: '2027-04-08', status: 'submitted', requestedBy: 'Raj Nathwani' },
  { id: 'REM-DB18C012E0', jira: 'NG-79', asset: 'nyc-dc1-9300-00397', serial: 'CIS70A3497D', from: '17.6.5', to: '17.12.2', deadline: '2026-05-03', status: 'submitted', requestedBy: 'Raj Nathwani' },
  { id: 'REM-F36E68A2DA', jira: 'NG-78', asset: 'br-west-330-mx204-00362', serial: 'JUN3653D576', from: '21.4R3-S5', to: '22.4R3', deadline: '2027-04-08', status: 'submitted', requestedBy: 'Raj Nathwani' },
  { id: 'REM-84CE4848C1', jira: 'NG-77', asset: 'br-north-014-9300-00321', serial: 'CIS1A451781', from: '16.12.10', to: '17.12.2', deadline: '2025-06-17', status: 'in_review', requestedBy: 'Raj Nathwani' },
  { id: 'REM-A08C2BD012', jira: 'NG-76', asset: 'lon-dc1-9300-pri053', serial: 'CISE6165F4F', from: '17.12.2', to: '17.12.2', deadline: '2030-09-24', status: 'submitted', requestedBy: 'Raj Nathwani' },
  { id: 'REM-F4BAF792DF', jira: 'NG-75', asset: 'br-east-118-1001-x-00286', serial: 'CISB10BFFA8', from: '16.12.10', to: '17.9.4', deadline: '2025-10-05', status: 'blocked', requestedBy: 'Raj Nathwani' },
  { id: 'REM-557A0C53B8', jira: 'NG-74', asset: 'lon-dc1-9500-sec050', serial: 'CISF2E23257', from: '17.12.2', to: '17.12.2', deadline: '2030-09-24', status: 'submitted', requestedBy: 'Venkata Mowva' },
  { id: 'REM-D54200C358', jira: 'NG-73', asset: 'nyc-dc1-9500-00208', serial: 'CISE1AE2576', from: '17.9.4', to: '17.12.2', deadline: '2029-06-01', status: 'submitted', requestedBy: 'Abhishekkumar Yadav' },
  { id: 'REM-C697A50090', jira: 'NG-72', asset: 'br-south-221-srx1500-00302', serial: 'JUN46206611', from: '21.4R3-S5', to: '22.4R3', deadline: '2027-04-08', status: 'submitted', requestedBy: 'Abhishekkumar Yadav' },
  { id: 'REM-82D6974318', jira: 'NG-71', asset: 'br-south-221-9500-00259', serial: 'CIS505437FA', from: '17.9.4', to: '17.12.2', deadline: '2029-06-01', status: 'submitted', requestedBy: 'Venkata Mowva' },
  { id: 'REM-6631AC90E2', jira: 'NG-70', asset: 'nyc-dc1-asr1001-00142', serial: 'CIS9F31A02C', from: '16.12.10', to: '17.9.4', deadline: '2026-08-20', status: 'in_review', requestedBy: 'Sarah M.' },
  { id: 'REM-1D0F55A7B4', jira: 'NG-69', asset: 'chi-dc2-9800-00071', serial: 'CIS7712BE90', from: '17.9.3', to: '17.12.2', deadline: '2026-06-30', status: 'submitted', requestedBy: 'Raj Nathwani' },
  { id: 'REM-A3F1092C7E', jira: 'NG-68', asset: 'dal-dc1-9500-00188', serial: 'CIS3319A0B2', from: '17.9.4', to: '17.12.2', deadline: '2026-09-14', status: 'in_review', requestedBy: 'Sarah M.' },
  { id: 'REM-B7C2D45180', jira: 'NG-67', asset: 'lon-dc2-pa3220-00274', serial: 'PA3220X1188', from: '11.1.2-h4', to: '11.1.3', deadline: '2027-01-22', status: 'submitted', requestedBy: 'James L.' },
  { id: 'REM-4E9AA13F62', jira: 'NG-66', asset: 'sfo-dc1-9300-00119', serial: 'CIS88B2C019', from: '16.12.10', to: '17.12.2', deadline: '2025-08-30', status: 'blocked', requestedBy: 'Raj Nathwani' },
  { id: 'REM-9C0B77E521', jira: 'NG-65', asset: 'nyc-dc2-qfx5120-00341', serial: 'JUN51204410', from: '22.4R1.10', to: '22.4R3', deadline: '2027-03-11', status: 'submitted', requestedBy: 'Venkata Mowva' },
  { id: 'REM-2F5D8810AC', jira: 'NG-64', asset: 'chi-dc1-600f-00093', serial: 'FOR6HD3918', from: '7.2.8', to: '7.4.3', deadline: '2027-05-19', status: 'submitted', requestedBy: 'Abhishekkumar Yadav' },
  { id: 'REM-6A1E39B4D7', jira: 'NG-63', asset: 'sea-dc1-7050x3-00266', serial: 'ARI7050X30', from: '4.29.3M', to: '4.30.1F', deadline: '2028-02-01', status: 'submitted', requestedBy: 'Sarah M.' },
  { id: 'REM-E80CFA2213', jira: 'NG-62', asset: 'phx-acc-6300m-00412', serial: 'ARU6300M14', from: '10.09', to: '10.11', deadline: '2026-11-30', status: 'in_review', requestedBy: 'Field Services' },
  { id: 'REM-15B9D07E44', jira: 'NG-61', asset: 'tor-dc1-mx204-00355', serial: 'JUN2043551', from: '21.4R3', to: '22.4R3', deadline: '2027-06-15', status: 'submitted', requestedBy: 'Raj Nathwani' },
  { id: 'REM-703CE9A1F8', jira: 'NG-60', asset: 'fra-dc1-7280r3-00201', serial: 'ARI7280R30', from: '4.30.1F', to: '4.31.0F', deadline: '2028-08-01', status: 'submitted', requestedBy: 'Venkata Mowva' },
  { id: 'REM-C2470FB9A5', jira: 'NG-59', asset: 'bos-dc1-9300-00311', serial: 'CIS9300B11', from: '17.12.2', to: '17.12.2', deadline: '2028-10-01', status: 'submitted', requestedBy: 'Sarah M.' },
  { id: 'REM-8DA6551C30', jira: 'NG-58', asset: 'syd-dmz-cp5800-00288', serial: 'CHK5800288', from: 'R81.20', to: 'R81.20', deadline: '2029-03-01', status: 'submitted', requestedBy: 'Abhishekkumar Yadav' },
  { id: 'REM-31E7B0429C', jira: 'NG-57', asset: 'tok-dc1-pa3220-00308', serial: 'PA3220T308', from: '11.1.3', to: '11.2.0', deadline: '2028-09-01', status: 'in_review', requestedBy: 'James L.' },
  { id: 'REM-5B94FD2E71', jira: 'NG-56', asset: 'den-acc-6300m-00427', serial: 'ARU6300M27', from: '10.11', to: '10.12', deadline: '2027-12-01', status: 'submitted', requestedBy: 'Field Services' },
];

/* ---------------- helpers ---------------- */
function shortHash(n: number): string {
  let h = (0x811c9dc5 ^ n) >>> 0;
  h = Math.imul(h, 0x01000193) >>> 0;
  h = Math.imul(h ^ (n * 2654435761), 0x85ebca6b) >>> 0;
  return ((h >>> 0).toString(16).padStart(8, '0') + ((Math.imul(h, 7) >>> 0).toString(16).padStart(4, '0'))).slice(0, 12);
}

const ACTION_TONE: Record<string, { bg: string; color: string }> = {
  'remediation.authorized': { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
  'remediation.applied': { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
  'remediation.drafted': { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' },
  'rules.rule_changed': { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' },
  'verra.action_confirmed': { bg: 'rgba(129,88,216,0.10)', color: 'var(--ai-purple)' },
  'compliance.escalated': { bg: 'var(--vd-orange-bg)', color: 'var(--vd-orange-text)' },
  'alert.acknowledged': { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' },
  'evidence.exported': { bg: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)' },
  'ledger.exported': { bg: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)' },
};
function actionTone(a: string) {
  return ACTION_TONE[a] ?? { bg: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)' };
}

const STATUS_TONE: Record<RemediationRequest['status'], { bg: string; color: string; label: string }> = {
  submitted: { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)', label: 'submitted' },
  in_review: { bg: 'var(--vd-amber-bg)', color: 'var(--vd-amber-text)', label: 'in_review' },
  blocked: { bg: 'var(--vd-red-bg)', color: 'var(--vd-red-text)', label: 'blocked' },
  authorized: { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)', label: 'authorized' },
};

function mapAction(a: string): string {
  const s = a.toLowerCase();
  if (s.includes('authorized')) return 'remediation.authorized';
  if (s.includes('acknowledged')) return 'alert.acknowledged';
  if (s.includes('rule')) return 'rules.rule_changed';
  if (s.includes('exported')) return 'ledger.exported';
  if (s.includes('drafted') || s.includes('remediation')) return 'remediation.drafted';
  if (s.includes('suppress') || s.includes('escalat')) return 'compliance.escalated';
  return 'verra.action_confirmed';
}
function extractEntity(detail: string): string {
  const m = detail.match(/RULE-[\w-]+|NG-\d+|ALERT-\w+|[A-Z]{2,}[A-Z0-9]*(?:-[A-Z0-9]+)+/);
  return m ? m[0] : '—';
}
function toLedger(a: AuditEvent, seq: number): LedgerEntry {
  return { seq, ts: a.ts, actor: a.actor, role: 'Platform Admin', action: mapAction(a.action), entity: extractEntity(a.detail) };
}

const LGRID = '46px 172px minmax(140px,1.1fr) minmax(150px,1.3fr) minmax(150px,1.3fr) 116px 116px';
const RGRID = 'minmax(140px,1.2fr) 80px minmax(170px,1.5fr) minmax(120px,1fr) minmax(150px,1.3fr) 108px 104px minmax(140px,1.2fr)';
const PAGE = 25;
const STATUS_OPTIONS = ['All statuses', 'submitted', 'in_review', 'blocked', 'authorized'];

type View = 'ledger' | 'remediation';

export function AuditLedgerTab() {
  const lc = useLifecycle();
  const [stickyRef, stickyH] = useMeasuredHeight<HTMLDivElement>(120);
  const headTop = `calc(var(--lc-sticky-top, 48px) + ${stickyH}px)`;
  const [view, setView] = useState<View>('ledger');
  // ledger controls
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('All actions');
  const [lpage, setLpage] = useState(0);
  // remediation controls
  const [remSearch, setRemSearch] = useState('');
  const [remStatus, setRemStatus] = useState('All statuses');
  const [rpage, setRpage] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const entries = useMemo<LedgerEntry[]>(() => {
    const live = lc.audit.map((a, i) => toLedger(a, SEED_MAX_SEQ + lc.audit.length - i));
    return [...live, ...SEED_LEDGER];
  }, [lc.audit]);

  const actionOptions = useMemo(() => ['All actions', ...Array.from(new Set(entries.map((e) => e.action)))], [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (action !== 'All actions' && e.action !== action) return false;
      if (!q) return true;
      return e.actor.toLowerCase().includes(q) || e.action.toLowerCase().includes(q) || e.entity.toLowerCase().includes(q) || String(e.seq).includes(q);
    });
  }, [entries, search, action]);

  const remFiltered = useMemo(() => {
    const q = remSearch.trim().toLowerCase();
    return REMEDIATION.filter((r) => {
      if (remStatus !== 'All statuses' && r.status !== remStatus) return false;
      if (!q) return true;
      return r.id.toLowerCase().includes(q) || r.jira.toLowerCase().includes(q) || r.asset.toLowerCase().includes(q) || r.serial.toLowerCase().includes(q) || r.requestedBy.toLowerCase().includes(q);
    });
  }, [remSearch, remStatus]);

  const lPageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const lSafe = Math.min(lpage, lPageCount - 1);
  const lRows = filtered.slice(lSafe * PAGE, lSafe * PAGE + PAGE);

  const rPageCount = Math.max(1, Math.ceil(remFiltered.length / PAGE));
  const rSafe = Math.min(rpage, rPageCount - 1);
  const rRows = remFiltered.slice(rSafe * PAGE, rSafe * PAGE + PAGE);

  function exportCsv() {
    let filename: string; let header: string; let body: string; let count: number;
    if (view === 'ledger') {
      filename = 'audit-ledger.csv';
      header = 'seq,timestamp_utc,actor,role,action,entity,entry_hash,chained_to';
      body = filtered.map((e) => [e.seq, e.ts, `"${e.actor}"`, e.role, e.action, e.entity, shortHash(e.seq), shortHash(e.seq - 1)].join(',')).join('\n');
      count = filtered.length;
    } else {
      filename = 'remediation-requests.csv';
      header = 'request,jira,asset,serial,from,to,deadline,status,requested_by';
      body = remFiltered.map((r) => [r.id, r.jira, r.asset, r.serial, r.from, r.to, r.deadline, r.status, `"${r.requestedBy}"`].join(',')).join('\n');
      count = remFiltered.length;
    }
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url; el.download = filename; el.click();
    URL.revokeObjectURL(url);
    lc.pushToast(`Exported ${count} ${view === 'ledger' ? 'ledger entries' : 'remediation requests'} to CSV`, 'success');
  }

  function refreshJira() {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); lc.pushToast('Jira statuses refreshed', 'success'); }, 900);
  }

  return (
    <div style={{ animation: 'vdFadeIn .2s ease', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* dataset switcher + filters — sticky beneath the shared chrome */}
      <div ref={stickyRef} style={{ position: 'sticky', top: 'var(--lc-sticky-top, 48px)', zIndex: 12, background: 'var(--vd-app-bg)', display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 8, paddingBottom: 10 }}>
      <div className="vd-toolbar" style={{ alignItems: 'center' }}>
        <div role="tablist" aria-label="Audit dataset" style={{ display: 'inline-flex', gap: 3, padding: 3, height: 'var(--vd-control-h)', background: 'var(--vd-app-bg)', borderRadius: 'var(--vd-control-radius)' }}>
          <SegBtn active={view === 'ledger'} onClick={() => setView('ledger')} label="Ledger entries" count={entries.length} />
          <SegBtn active={view === 'remediation'} onClick={() => setView('remediation')} label="Remediation requests" count={REMEDIATION.length} />
        </div>
        {view === 'ledger' ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 'var(--vd-control-h)', padding: '0 12px', borderRadius: 999, background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)', color: 'var(--vd-green-text)', fontSize: 12.5, fontWeight: 600 }}>
            <IconShieldCheck size={14} /> Hash chain verified — {entries.length} entries intact
          </span>
        ) : (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 'var(--vd-control-h)', padding: '0 12px', borderRadius: 999, background: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)', fontSize: 12.5, fontWeight: 600 }}>
            <IconLink size={14} /> {REMEDIATION.length} requests queued for ITSM
          </span>
        )}
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          {view === 'remediation' && (
            <button onClick={refreshJira} disabled={refreshing} className="vd-btn vd-btn-primary vd-btn-tb" style={{ boxShadow: 'var(--vd-shadow-primary-btn)' }}>
              <IconRefresh size={14} style={{ animation: refreshing ? 'vdSpin .8s linear infinite' : undefined }} /> {refreshing ? 'Refreshing…' : 'Refresh all Jira statuses'}
            </button>
          )}
          <button onClick={exportCsv} className="vd-btn vd-btn-outline vd-btn-tb"><IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Download CSV</button>
          {view === 'ledger' && <button onClick={() => lc.pushToast('Re-verifying hash chain…', 'info')} aria-label="Re-verify chain" className="vd-btn vd-btn-icon vd-btn-tb icon-only"><IconRefresh size={15} /></button>}
        </span>
      </div>

      {/* contextual filters */}
      <div className="vd-toolbar">
        {view === 'ledger' ? (
          <>
            <div className="vd-search" style={{ minWidth: 220, flex: '1 1 260px' }}>
              <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setLpage(0); }} placeholder="Search actor, action, or entity…" />
            </div>
            <label className="vd-field">
              <span className="vd-field-label">Action</span>
              <VdSelect value={action} onChange={(v) => { setAction(v); setLpage(0); }} options={actionOptions} minWidth={190} ariaLabel="Filter by action" />
            </label>
            <span style={{ display: 'flex', alignItems: 'center', height: 'var(--vd-control-h)', fontSize: 12.5, color: 'var(--vd-text-muted)' }}><b style={{ color: 'var(--vd-text-heading)', marginRight: 4 }}>{filtered.length}</b> of {entries.length} entries</span>
          </>
        ) : (
          <>
            <div className="vd-search" style={{ minWidth: 220, flex: '1 1 260px' }}>
              <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
              <input value={remSearch} onChange={(e) => { setRemSearch(e.target.value); setRpage(0); }} placeholder="Search request, Jira, asset, serial, owner…" />
            </div>
            <label className="vd-field">
              <span className="vd-field-label">Status</span>
              <VdSelect value={remStatus} onChange={(v) => { setRemStatus(v); setRpage(0); }} options={STATUS_OPTIONS} minWidth={150} ariaLabel="Filter by status" />
            </label>
            <span style={{ display: 'flex', alignItems: 'center', height: 'var(--vd-control-h)', fontSize: 12.5, color: 'var(--vd-text-muted)' }}><b style={{ color: 'var(--vd-text-heading)', marginRight: 4 }}>{remFiltered.length}</b> of {REMEDIATION.length} requests</span>
          </>
        )}
      </div>
      </div>

      {/* active table */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16 }}>
        {view === 'ledger' ? (
          <>
            <div style={{ minWidth: 0 }}>
              <div>
                <div style={{ position: 'sticky', top: headTop, zIndex: 8, display: 'grid', gridTemplateColumns: LGRID, gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', background: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
                  <span>#</span><span>Timestamp (UTC)</span><span>Actor</span><span>Action</span><span>Entity</span><span>Entry hash</span><span>Chained to</span>
                </div>
                {lRows.length === 0 ? <Empty label="No ledger entries match" /> : lRows.map((e) => (
                  <div key={e.seq} className="vd-row" style={{ display: 'grid', gridTemplateColumns: LGRID, gap: 10, alignItems: 'center', padding: '13px 20px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vd-text-faint)' }}>{e.seq}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{e.ts}</span>
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.actor}</span>
                      <span style={{ display: 'block', fontSize: 11, color: 'var(--ai-text-faint)' }}>{e.role}</span>
                    </span>
                    <span><ActionChip action={e.action} /></span>
                    <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.entity}</span>
                    <Hash>{shortHash(e.seq)}</Hash>
                    <Hash chained>{shortHash(e.seq - 1)}</Hash>
                  </div>
                ))}
                {filtered.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: LGRID, gap: 10, alignItems: 'center', padding: '13px 20px', background: 'var(--vd-app-bg)', fontWeight: 600 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vd-text-heading)' }}>Total</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{filtered.length} entries</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                  </div>
                )}
              </div>
            </div>
            <Pager label={`${filtered.length} ledger entries`} page={lSafe} pageCount={lPageCount} total={filtered.length} onPage={setLpage} />
          </>
        ) : (
          <>
            <div style={{ minWidth: 0 }}>
              <div>
                <div style={{ position: 'sticky', top: headTop, zIndex: 8, display: 'grid', gridTemplateColumns: RGRID, gap: 10, padding: '11px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', background: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
                  <span>Request</span><span>Jira</span><span>Asset</span><span>Serial</span><span>Current → Target</span><span>Deadline</span><span>Status</span><span>Requested by</span>
                </div>
                {rRows.length === 0 ? <Empty label="No remediation requests match" /> : rRows.map((r) => (
                  <div key={r.id} className="vd-row" style={{ display: 'grid', gridTemplateColumns: RGRID, gap: 10, alignItems: 'center', padding: '13px 20px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.id}</span>
                    <button onClick={() => lc.pushToast(`Opening ${r.jira} in Jira`, 'info')} className="vd-btn" style={{ padding: 0, border: 'none', background: 'none', fontSize: 12.5, fontWeight: 700, color: 'var(--vd-primary)', cursor: 'pointer', textAlign: 'left' }}>{r.jira}</button>
                    <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.asset}</span>
                    <span style={{ fontSize: 12, color: 'var(--ai-text-muted)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.serial}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ color: 'var(--vd-text-muted)' }}>{r.from}</span>
                      <IconChevronRight size={12} style={{ color: 'var(--ai-text-faint)' }} />
                      <span style={{ fontWeight: 600, color: 'var(--vd-text-heading)' }}>{r.to}</span>
                    </span>
                    <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.deadline}</span>
                    <span><StatusBadge status={r.status} /></span>
                    <span style={{ fontSize: 12.5, color: 'var(--vd-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.requestedBy}</span>
                  </div>
                ))}
                {remFiltered.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: RGRID, gap: 10, alignItems: 'center', padding: '13px 20px', background: 'var(--vd-app-bg)', fontWeight: 600 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vd-text-heading)' }}>Total</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{remFiltered.length} requests</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                    <span style={{ color: 'var(--ai-text-faint)' }}>—</span>
                  </div>
                )}
              </div>
            </div>
            <Pager label={`${remFiltered.length} remediation requests`} page={rSafe} pageCount={rPageCount} total={remFiltered.length} onPage={setRpage} />
          </>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--vd-text-muted)', padding: '0 4px' }}>
        <IconClock size={13} /> {view === 'ledger' ? 'Append-only, hash-chained record — entries cannot be edited or deleted.' : 'Requests sync to ITSM (Jira); statuses update on refresh.'}
      </div>
    </div>
  );
}

function SegBtn({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className="vd-btn"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: '100%', border: 'none', background: active ? '#fff' : 'transparent', boxShadow: active ? 'var(--vd-shadow-card)' : 'none', color: active ? 'var(--vd-text-heading)' : 'var(--vd-text-secondary)', fontWeight: 600, fontSize: 13, padding: '0 14px', borderRadius: 8, cursor: 'pointer' }}
    >
      {label}
      <span style={{ fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 999, background: active ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'rgba(120,130,145,0.16)', color: active ? 'var(--vd-primary)' : 'var(--vd-text-muted)' }}>{count}</span>
    </button>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>{label}</div>
      <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust the search or filter above.</div>
    </div>
  );
}

function ActionChip({ action }: { action: string }) {
  const t = actionTone(action);
  return <span style={{ display: 'inline-flex', fontSize: 11.5, fontWeight: 600, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: t.color, background: t.bg, padding: '3px 9px', borderRadius: 7, whiteSpace: 'nowrap' }}>{action}</span>;
}
function StatusBadge({ status }: { status: RemediationRequest['status'] }) {
  const t = STATUS_TONE[status];
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: t.color, background: t.bg, padding: '3px 10px', borderRadius: 999 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: t.color }} />{t.label}</span>;
}
function Hash({ children, chained }: { children: ReactNode; chained?: boolean }) {
  return <span style={{ fontSize: 11.5, color: chained ? 'var(--ai-text-faint)' : 'var(--vd-text-muted)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{children}…</span>;
}
function Pager({ label, page, pageCount, total, onPage }: { label: string; page: number; pageCount: number; total: number; onPage: (p: number) => void }) {
  const from = total === 0 ? 0 : page * PAGE + 1;
  const to = Math.min(total, page * PAGE + PAGE);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
      <span>{label}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>Rows per page: <RowsPerPage /></span>
      <span>{from}–{to} of {total}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <PagerBtn disabled={page === 0} onClick={() => onPage(page - 1)}>←</PagerBtn>
        <PagerBtn disabled={page >= pageCount - 1} onClick={() => onPage(page + 1)}>→</PagerBtn>
      </span>
    </div>
  );
}
function PagerBtn({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} disabled={disabled} className="vd-btn" style={{ minWidth: 30, height: 30, padding: '0 9px', borderRadius: 8, border: '1px solid var(--ai-border-3)', background: '#fff', color: disabled ? '#C0C9D3' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, cursor: disabled ? 'default' : 'pointer' }}>{children}</button>;
}
