import { useState, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { ChangeRecord, ChangeKpi, StatStripItem, CheckState, RiskLevel } from '../../types';
import { changeRecords, changeKpis, statStrip } from '../../data/changeAssurance';
import { ChangeDrawer } from './ChangeDrawer';
import { statePill, pillBase } from './verdictStyles';
import { Select as VdSelect, RowsPerPage } from '../../components/Select';
import {
  IconSearch,
  IconDownload,
  IconArrowUpRight,
  IconCalendar,
  IconChangeAssurance,
  IconAlertTriangle,
  IconClock,
  IconShieldCheck,
  IconGauge,
  IconRefresh,
} from '../../components/icons';

const GRID = '32px minmax(150px,1.35fr) minmax(140px,1.05fr) minmax(104px,0.85fr) 96px 88px 78px 78px 90px 106px 152px';

export function ChangeRecordsTab() {
  const [search, setSearch] = useState('');
  const [verdict, setVerdict] = useState('All');
  const [type, setType] = useState('All');
  const [risk, setRisk] = useState('All');
  const [group, setGroup] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [rescanId, setRescanId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const groups = useMemo(() => ['All', ...Array.from(new Set(changeRecords.map((r) => r.group)))], []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return changeRecords.filter((r) => {
      if (q && !(r.id.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q) || r.group.toLowerCase().includes(q))) return false;
      if (verdict !== 'All' && r.verdict !== verdict) return false;
      if (type !== 'All' && r.type !== type) return false;
      if (risk !== 'All' && r.risk !== risk) return false;
      if (group !== 'All' && r.group !== group) return false;
      return true;
    });
  }, [search, verdict, type, risk, group]);

  const open = openId != null ? changeRecords.find((r) => r.id === openId) ?? null : null;

  function rescan(id: string) {
    setRescanId(id);
    setTimeout(() => setRescanId(null), 1400);
  }
  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  const allChecked = filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const someChecked = filtered.some((r) => selected.has(r.id));
  function toggleAll() {
    setSelected((prev) => {
      if (allChecked) {
        const next = new Set(prev);
        filtered.forEach((r) => next.delete(r.id));
        return next;
      }
      const next = new Set(prev);
      filtered.forEach((r) => next.add(r.id));
      return next;
    });
  }

  return (
    <div>
      {/* KPI cards with trend */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 14 }}>
        {changeKpis.map((k) => <KpiTrendCard key={k.label} k={k} />)}
      </div>

      {/* Stats strip */}
      <div className="vd-deco-arcs" style={{ display: 'flex', flexWrap: 'wrap', marginTop: 14, background: 'var(--vd-insight-bg)', border: '1px solid var(--vd-insight-border)', borderRadius: 14, overflow: 'hidden' }}>
        {statStrip.map((s, i) => (
          <div key={s.label} style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', gap: 13, padding: '15px 20px', borderLeft: i === 0 ? 'none' : '1px solid var(--vd-insight-border)' }}>
            <span style={{ flex: '0 0 auto', width: 40, height: 40, borderRadius: 11, background: '#fff', border: '1px solid var(--vd-insight-border)', color: 'var(--vd-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--vd-inner-highlight)' }}>
              {stripIcon(s.icon)}
            </span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-label)', textTransform: 'uppercase' }}>{s.label}</div>
              <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 17, color: 'var(--vd-text-heading)', marginTop: 2 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--vd-text-muted)', marginTop: 1 }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Records card */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', marginTop: 16, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px 0' }}>
          <h2 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 18, color: 'var(--vd-text-heading)' }}>Change records</h2>
          <p style={{ margin: '5px 0 0', fontSize: 13, color: 'var(--vd-text-secondary)' }}>Review and validate changes with AI verification and assurance verdicts.</p>
        </div>

        {/* Filter toolbar */}
        <div className="vd-toolbar" style={{ padding: '16px 20px' }}>
          <div className="vd-search" style={{ minWidth: 210, flex: '1 1 220px' }}>
            <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search change, group, Jira…" />
          </div>
          <Select label="Verdict" value={verdict} onChange={setVerdict} options={['All', 'Pass', 'Review', 'Gap']} />
          <Select label="Evidence status" value="All" onChange={() => {}} options={['All', 'Complete', 'Partial', 'Missing']} />
          <Select label="Type" value={type} onChange={setType} options={['All', 'Normal', 'Emergency']} />
          <Select label="Severity" value={risk} onChange={setRisk} options={['All', 'High', 'Medium', 'Low']} />
          <Select label="Group" value={group} onChange={setGroup} options={groups} />
          <button className="vd-btn vd-btn-outline vd-btn-tb" style={{ borderColor: 'var(--ai-border-3)' }}>
            <IconCalendar size={14} style={{ color: 'var(--ai-text-faint)' }} />
            Jul 06 – Jul 13
          </button>
          <button className="vd-btn vd-btn-outline vd-btn-tb" style={{ marginLeft: 'auto' }}>
            <IconDownload size={15} style={{ color: 'var(--vd-primary)' }} />
            Download CSV
          </button>
        </div>

        <div style={{ overflowX: 'auto', borderTop: '1px solid var(--ai-border-2)' }}>
          <div style={{ minWidth: 1240 }}>
            <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 12, padding: '11px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={allChecked}
                  ref={(el) => { if (el) el.indeterminate = !allChecked && someChecked; }}
                  onChange={toggleAll}
                  aria-label="Select all changes"
                  style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15, cursor: 'pointer' }}
                />
              </span>
              <span>Change</span>
              <span>Group</span>
              <span>Category</span>
              <span>Type</span>
              <span>Severity</span>
              <span>Impl</span>
              <span>Test</span>
              <span>Tier-2</span>
              <span>Verdict</span>
              <span style={{ textAlign: 'right' }}>Actions</span>
            </div>

            {filtered.length === 0 ? (
              <div style={{ padding: '56px 24px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>No matching changes</div>
                <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust the search or filters above.</div>
              </div>
            ) : (
              filtered.map((r) => (
                <Row key={r.id} r={r} selected={openId === r.id} checked={selected.has(r.id)} onCheck={() => toggle(r.id)} onOpen={() => setOpenId(r.id)} onRescan={() => rescan(r.id)} rescanning={rescanId === r.id} />
              ))
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
          <span>
            {someChecked ? (
              <span style={{ fontWeight: 600, color: 'var(--vd-primary)' }}>{selected.size} selected</span>
            ) : (
              `${filtered.length} of 501 changes`
            )}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
            Rows per page:
            <RowsPerPage />
          </span>
          <Pager />
        </div>
      </div>

      <ChangeDrawer record={open} onClose={() => setOpenId(null)} onRescan={rescan} rescanning={open != null && rescanId === open.id} />
    </div>
  );
}

const changeKpiTone: Record<ChangeKpi['icon'], 'info' | 'warning' | 'healthy' | 'neutral'> = {
  changes: 'info', gap: 'warning', review: 'warning', compliant: 'healthy',
};

function KpiTrendCard({ k }: { k: ChangeKpi }) {
  const tone = changeKpiTone[k.icon];
  return (
    <div className={`vd-kpi vd-surface-${tone}`} data-accent={tone} style={{ border: '1px solid var(--vd-border)', borderRadius: 16, padding: '18px 18px', boxShadow: 'var(--vd-shadow-card)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
        <span className={`vd-icon-box soft ${tone}`} style={{ width: 46, height: 46, borderRadius: 13 }}>
          {kpiIcon(k.icon)}
        </span>
        <div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 28, lineHeight: 1, color: 'var(--vd-text-heading)' }}>{k.value}</div>
          <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', marginTop: 3 }}>{k.label}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 12, fontSize: 12, fontWeight: 600, color: k.deltaColor }}>
        {k.deltaDir !== 'flat' && (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ transform: k.deltaDir === 'down' ? 'scaleY(-1)' : undefined }}>
            <path d="M4 16 L10 10 L14 14 L20 7" />
            <path d="M15 7h5v5" />
          </svg>
        )}
        <span>{k.delta}</span>
      </div>
    </div>
  );
}

function kpiIcon(icon: ChangeKpi['icon']) {
  switch (icon) {
    case 'changes': return <IconChangeAssurance size={20} />;
    case 'gap': return <IconAlertTriangle size={20} />;
    case 'review': return <IconClock size={20} />;
    case 'compliant': return <IconShieldCheck size={20} />;
  }
}

function stripIcon(icon: StatStripItem['icon']) {
  switch (icon) {
    case 'posture': return <IconGauge size={19} />;
    case 'sla': return <IconCalendar size={17} />;
    case 'sync': return <IconRefresh size={17} />;
  }
}

/** Uppercase PASS / REVIEW / FAIL check pill (Impl, Test, Tier-2 columns). */
function CheckPill({ state }: { state: CheckState }) {
  const s = statePill(state);
  const label = state === 'Pass' ? 'PASS' : state === 'Review' ? 'REVIEW' : 'FAIL';
  return (
    <span style={{ ...pillBase, fontSize: 10.5, letterSpacing: 0.5, padding: '3px 11px', background: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
      {label}
    </span>
  );
}

type CheckKind = 'Implementation' | 'Test' | 'Tier-2';
const CHECK_STATE_LABEL: Record<CheckState, string> = { Pass: 'Passed', Review: 'Needs review', Gap: 'Failed' };
/** Per-check, per-state explanation surfaced as a hover tooltip. */
const CHECK_DETAIL: Record<CheckKind, Record<CheckState, string>> = {
  Implementation: {
    Pass: 'Change was implemented as documented — the applied configuration diff matches the approved plan.',
    Review: 'Implementation was applied but a step deviated from the plan; a reviewer must confirm before it clears.',
    Gap: 'Implementation evidence is incomplete — the applied configuration could not be reconciled to the plan.',
  },
  Test: {
    Pass: 'Post-change test plan ran and every success criterion and rollback check passed.',
    Review: 'Evidence is complete but the AI test-plan quality check was inconclusive; needs manual sign-off.',
    Gap: 'The test plan names validation activities but defines no measurable success criteria or rollback validation.',
  },
  'Tier-2': {
    Pass: 'Tier-2 deep-evidence and AI verification passed; the change is cleared.',
    Review: 'Tier-2 verification flagged this change for reviewer confirmation before it can be cleared.',
    Gap: 'Tier-2 verification found a gap in evidence or rollback validation, blocking the verdict.',
  },
};

/** Check pill with a hover/focus tooltip (portalled so table overflow never
 *  clips it) explaining the Impl / Test / Tier-2 result. */
function CheckCell({ state, kind }: { state: CheckState; kind: CheckKind }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const show = () => { const r = ref.current?.getBoundingClientRect(); if (r) setPos({ left: r.left, top: r.bottom + 8 }); };
  const hide = () => setPos(null);
  return (
    <span
      ref={ref}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      tabIndex={0}
      aria-label={`${kind}: ${CHECK_STATE_LABEL[state]}. ${CHECK_DETAIL[kind][state]}`}
      style={{ display: 'flex', alignItems: 'center', outline: 'none', cursor: 'default' }}
    >
      <CheckPill state={state} />
      {pos && createPortal(
        <div role="tooltip" style={{ position: 'fixed', left: pos.left, top: pos.top, zIndex: 2200, width: 252, background: 'var(--vd-json-bg)', color: '#fff', fontSize: 11.5, lineHeight: 1.45, padding: '9px 12px', borderRadius: 9, boxShadow: 'var(--vd-shadow-lift)', pointerEvents: 'none' }}>
          <div style={{ fontWeight: 700, marginBottom: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{kind}</span>
            <span style={{ opacity: 0.6 }}>·</span>
            <span>{CHECK_STATE_LABEL[state]}</span>
          </div>
          <div style={{ color: 'var(--vd-json-text)' }}>{CHECK_DETAIL[kind][state]}</div>
        </div>,
        document.body,
      )}
    </span>
  );
}

const RISK_COLOR: Record<RiskLevel, string> = {
  High: 'var(--vd-red-text)',
  Medium: 'var(--vd-amber-text)',
  Low: 'var(--vd-green-text)',
};

const VERDICT_META: Record<CheckState, { label: string; color: string }> = {
  Pass: { label: 'Compliant', color: 'var(--vd-green-text)' },
  Review: { label: 'Needs review', color: 'var(--vd-amber-text)' },
  Gap: { label: 'Gap', color: 'var(--vd-red-text)' },
};

function Row({ r, selected, checked, onCheck, onOpen, onRescan, rescanning }: { r: ChangeRecord; selected: boolean; checked: boolean; onCheck: () => void; onOpen: () => void; onRescan: () => void; rescanning: boolean }) {
  const verdict = VERDICT_META[r.verdict];
  return (
    <div
      className="vd-row"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}
      style={{
        display: 'grid', gridTemplateColumns: GRID, gap: 12, alignItems: 'center',
        padding: '13px 20px', borderBottom: '1px solid var(--ai-border-2)',
        borderLeft: selected ? '3px solid var(--vd-primary)' : '3px solid transparent',
        background: selected ? '#EFF6FC' : checked ? '#F6FAFE' : '#fff',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center' }}>
        <input type="checkbox" checked={checked} onClick={(e) => e.stopPropagation()} onChange={onCheck} aria-label={`Select ${r.id}`} style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15, cursor: 'pointer' }} />
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-primary)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.id}</span>
          <IconArrowUpRight size={12} style={{ color: 'var(--ai-text-faint)', flex: '0 0 auto' }} />
        </span>
        <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-secondary)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.summary}</span>
        {r.jira && (
          <span style={{ display: 'inline-block', marginTop: 5, fontSize: 10.5, fontWeight: 600, color: 'var(--vd-primary)', background: 'var(--vd-insight-bg)', border: '1px solid var(--vd-insight-border)', padding: '1px 7px', borderRadius: 6, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
            Jira {r.jira}
          </span>
        )}
      </span>
      <span style={{ fontSize: 13, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.group}</span>
      <span style={{ fontSize: 12.5, color: 'var(--ai-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.category}</span>
      <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', whiteSpace: 'nowrap' }}>{r.type}</span>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: RISK_COLOR[r.risk], whiteSpace: 'nowrap' }}>{r.risk}</span>
      <CheckCell state={r.implementation} kind="Implementation" />
      <CheckCell state={r.test} kind="Test" />
      <CheckCell state={r.tier2} kind="Tier-2" />
      <span style={{ fontSize: 13, fontWeight: 700, color: verdict.color, whiteSpace: 'nowrap' }}>{verdict.label}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
        <button onClick={(e) => { e.stopPropagation(); onOpen(); }} className="vd-btn vd-btn-outline" style={{ padding: '6px 13px', borderRadius: 9, fontSize: 12.5, fontWeight: 600 }}>Inspect</button>
        <button onClick={(e) => { e.stopPropagation(); onRescan(); }} disabled={rescanning} className="vd-btn vd-btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 9, fontSize: 12.5, fontWeight: 600 }}>
          <IconRefresh size={13} style={{ color: 'var(--vd-primary)', animation: rescanning ? 'vdSpin .9s linear infinite' : undefined }} />
          {rescanning ? 'Scanning…' : 'Rescan'}
        </button>
      </span>
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="vd-field">
      <span className="vd-field-label">{label}</span>
      <VdSelect value={value} onChange={onChange} options={options} minWidth={104} ariaLabel={label} />
    </label>
  );
}

function Pager() {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <PagerBtn disabled>‹</PagerBtn>
      <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700 }}>1</span>
      <PagerBtn>2</PagerBtn>
      <PagerBtn>3</PagerBtn>
      <span style={{ color: 'var(--ai-text-faint)', padding: '0 2px' }}>…</span>
      <PagerBtn>21</PagerBtn>
      <PagerBtn>›</PagerBtn>
    </span>
  );
}

function PagerBtn({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <span style={{ minWidth: 26, height: 26, padding: '0 7px', borderRadius: 8, border: '1px solid var(--ai-border-3)', color: disabled ? '#C0C9D3' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 600, cursor: disabled ? 'default' : 'pointer' }}>{children}</span>
  );
}
