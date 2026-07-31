import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Select as VdSelect } from '../../components/Select';
import { TrendDrawer } from './TrendDrawer';
import {
  productGroups, controls, artifactBreakdown, affectedRecords, kpis, insight,
  trendWeekly, trendMonthly, trendDaily, ragForRate,
} from './data';
import type { ProductGroup, Control, Rag, AffectedRecord } from './data';
import {
  IconSearch, IconDownload, IconRefresh, IconAlertTriangle, IconChevronDown,
  IconArrowUpRight, IconSortArrows, IconArrowDownRight, IconShieldCheck,
} from '../../components/icons';

const RAG_C: Record<Rag, { bg: string; border: string; color: string; label: string }> = {
  green: { bg: 'var(--vd-green-bg)', border: 'var(--vd-green-border)', color: 'var(--vd-green-text)', label: 'Green' },
  amber: { bg: 'var(--vd-amber-bg)', border: 'var(--vd-amber-border)', color: 'var(--vd-amber-text)', label: 'Amber' },
  red: { bg: 'var(--vd-red-bg)', border: 'var(--vd-red-border)', color: 'var(--vd-red-text)', label: 'Red' },
};
const REGIONS = ['All regions', 'AMER', 'EMEA', 'APAC', 'LATAM', 'Global'];
const GROUPS = ['All groups', ...productGroups.map((g) => g.group)];
const RAGS = ['All RAG', 'Red', 'Amber', 'Green'];
const RANGES = ['Last 30 days', 'Last 90 days', 'Last 6 months', 'Year to date'];
type Tab = 'matrix' | 'controls' | 'records';
type Gran = 'daily' | 'weekly' | 'monthly';
const PAGE = 8;

export function TrendAnalysisPage() {
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(RANGES[1]);
  const [region, setRegion] = useState('All regions');
  const [group, setGroup] = useState('All groups');
  const [rag, setRag] = useState('All RAG');
  const [gran, setGran] = useState<Gran>('weekly');
  const [tab, setTab] = useState<Tab>('matrix');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [drawerGroup, setDrawerGroup] = useState<ProductGroup | null>(null);
  const [drawerControl, setDrawerControl] = useState<Control | null>(null);
  const [methodOpen, setMethodOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, []);

  const ragKey = rag === 'All RAG' ? null : (rag.toLowerCase() as Rag);
  const activeChips = [
    region !== 'All regions' && { k: 'region', label: region, clear: () => setRegion('All regions') },
    group !== 'All groups' && { k: 'group', label: group, clear: () => setGroup('All groups') },
    rag !== 'All RAG' && { k: 'rag', label: `${rag} RAG`, clear: () => setRag('All RAG') },
  ].filter(Boolean) as { k: string; label: string; clear: () => void }[];

  const matrixRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productGroups.filter((g) => {
      if (region !== 'All regions' && g.region !== region) return false;
      if (group !== 'All groups' && g.group !== group) return false;
      if (ragKey && ragForRate(g.overall) !== ragKey) return false;
      if (q && !g.group.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [region, group, ragKey, search]);

  const controlRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return controls.filter((c) => {
      if (ragKey && c.rag !== ragKey) return false;
      if (q && !c.id.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [ragKey, search]);

  const recordRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return affectedRecords.filter((r) => {
      if (region !== 'All regions' && r.region !== region) return false;
      if (group !== 'All groups' && r.group !== group) return false;
      if (ragKey && r.risk !== ragKey) return false;
      if (q && !r.id.toLowerCase().includes(q) && !r.group.toLowerCase().includes(q) && !r.reason.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [region, group, ragKey, search]);

  function switchTab(next: Tab) { setTab(next); setPage(0); setSearch(''); }
  function resetFilters() { setRegion('All regions'); setGroup('All groups'); setRag('All RAG'); }

  function exportCsv() {
    const rows = tab === 'controls' ? controlRows.map((c) => [c.id, c.title, c.applicable, c.passed, c.passRate, c.rag]) :
      tab === 'records' ? recordRows.map((r) => [r.id, r.group, r.region, r.artifact, r.control, r.reason, r.risk, r.status]) :
      matrixRows.map((g) => [g.group, g.region, g.risk, g.implementation, g.testing, g.overall, g.failed, g.total]);
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `trend-${tab}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div style={{ animation: 'vdFadeIn .25s ease' }}>
      {/* Summary + filters/actions on one baseline (scrolls with the page) */}
      <div style={{ marginBottom: 16 }}>
        <div className="vd-toolbar" style={{ alignItems: 'center' }}>
          <p style={{ margin: 0, flex: '1 1 260px', minWidth: 240, fontSize: 13, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>
            <b style={{ color: 'var(--vd-text-heading)' }}>501</b> change records scanned · <b style={{ color: 'var(--vd-green-text)' }}>165</b> compliant · <b style={{ color: 'var(--vd-red-text)' }}>336</b> with gaps. Highest-risk cluster: <b style={{ color: 'var(--vd-text-heading)' }}>EMEA Core Firewall</b> (87%).
          </p>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
            <VdSelect value={range} onChange={setRange} options={RANGES} minWidth={140} ariaLabel="Date range" />
            <VdSelect value={group} onChange={(v) => { setGroup(v); setPage(0); }} options={GROUPS} minWidth={150} ariaLabel="Product group" />
            <VdSelect value={region} onChange={(v) => { setRegion(v); setPage(0); }} options={REGIONS} minWidth={130} ariaLabel="Region" />
            <VdSelect value={rag} onChange={(v) => { setRag(v); setPage(0); }} options={RAGS} minWidth={120} ariaLabel="RAG status" />
            <button onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 450); }} aria-label="Refresh" className="vd-btn vd-btn-icon vd-btn-tb icon-only"><IconRefresh size={15} /></button>
            <button onClick={exportCsv} className="vd-btn vd-btn-outline vd-btn-tb"><IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Download CSV</button>
          </span>
        </div>
        {activeChips.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--vd-text-muted)' }}>Filters:</span>
            {activeChips.map((c) => (
              <span key={c.k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '4px 6px 4px 11px', borderRadius: 999 }}>
                {c.label}
                <button onClick={c.clear} aria-label={`Remove ${c.label}`} className="vd-chip-remove" style={{ width: 16, height: 16, color: 'var(--vd-primary)' }}>×</button>
              </span>
            ))}
            <button onClick={resetFilters} className="vd-btn" style={{ padding: 0, border: 'none', background: 'none', fontSize: 12, fontWeight: 600, color: 'var(--vd-text-secondary)', cursor: 'pointer' }}>Reset all</button>
          </div>
        )}
      </div>

      {/* Executive KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="vd-skel" style={{ height: 96, borderRadius: 14 }} />)
          : kpis.map((k) => <KpiStat key={k.key} k={k} onClick={() => {
              if (k.key === 'highest') { setGroup('EMEA Core Firewall'); switchTab('matrix'); }
              else if (k.key === 'controls') { setRag('Red'); switchTab('controls'); }
              else if (k.key === 'gaps') { setRag('Red'); switchTab('records'); }
            }} />)}
      </div>

      {/* Key insight banner */}
      <div style={{ marginTop: 16, background: '#fff', border: '1px solid var(--vd-red-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 14, padding: 18, flexWrap: 'wrap' }}>
          <span style={{ flex: '0 0 auto', width: 42, height: 42, borderRadius: 12, background: 'var(--vd-red-bg)', color: 'var(--vd-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconAlertTriangle size={20} /></span>
          <div style={{ flex: '1 1 320px', minWidth: 0 }}>
            <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 16, color: 'var(--vd-text-heading)' }}>{insight.title}</div>
            <p style={{ margin: '5px 0 10px', fontSize: 13, color: 'var(--vd-text-secondary)', lineHeight: 1.5, maxWidth: 620 }}>{insight.summary}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <MetaChip label="Group" value={insight.group} />
              <MetaChip label="Gap rate" value={insight.gapRate} tone="red" />
              <MetaChip label="Records" value={insight.records} />
              <MetaChip label="Controls" value={insight.controls.join(', ')} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
            <button onClick={() => { setGroup('EMEA Core Firewall'); switchTab('records'); }} className="vd-btn vd-btn-primary vd-btn-tb" style={{ boxShadow: 'var(--vd-shadow-primary-btn)' }}>View affected records</button>
            <button onClick={() => { setRag('Red'); switchTab('controls'); }} className="vd-btn vd-btn-outline vd-btn-tb">Review control details</button>
          </div>
        </div>
        <button onClick={() => setMethodOpen((o) => !o)} aria-expanded={methodOpen} className="vd-btn" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '11px 18px', border: 'none', borderTop: '1px solid var(--ai-border-2)', background: 'var(--vd-app-bg)', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-secondary)', cursor: 'pointer' }}>
          <IconChevronDown size={14} style={{ transform: methodOpen ? 'rotate(180deg)' : 'none', transition: 'transform .18s ease' }} /> Methodology &amp; regulatory context
        </button>
        {methodOpen && (
          <div style={{ padding: '14px 18px', borderTop: '1px solid var(--ai-border-2)', animation: 'vdFadeIn .18s ease' }}>
            <div style={{ fontSize: 12.5, color: 'var(--vd-text-secondary)' }}>Formula</div>
            <code style={{ display: 'block', marginTop: 6, padding: '10px 12px', background: 'var(--vd-json-bg)', color: 'var(--vd-json-text)', borderRadius: 9, fontSize: 12.5, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{insight.formula}</code>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {insight.regs.map((r) => <div key={r} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: 'var(--vd-text-body)' }}><IconShieldCheck size={15} style={{ color: 'var(--vd-primary)', flex: '0 0 auto', marginTop: 1 }} /> {r}</div>)}
            </div>
          </div>
        )}
      </div>

      {/* Two-column analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 16, marginTop: 16, alignItems: 'start' }}>
        <Card>
          <CardHead title="Failure rate trend" sub="Portfolio gap rate over time vs previous period">
            <div style={{ display: 'inline-flex', gap: 3, padding: 3, background: 'var(--vd-app-bg)', borderRadius: 9 }}>
              {(['daily', 'weekly', 'monthly'] as Gran[]).map((g) => (
                <button key={g} onClick={() => setGran(g)} className="vd-btn" style={{ border: 'none', background: gran === g ? '#fff' : 'transparent', boxShadow: gran === g ? 'var(--vd-shadow-card)' : 'none', color: gran === g ? 'var(--vd-text-heading)' : 'var(--vd-text-secondary)', fontWeight: 600, fontSize: 12, padding: '6px 11px', borderRadius: 7, textTransform: 'capitalize' }}>{g}</button>
              ))}
            </div>
          </CardHead>
          {loading ? <div className="vd-skel" style={{ height: 220, borderRadius: 12 }} /> : <LineChart data={gran === 'daily' ? trendDaily : gran === 'monthly' ? trendMonthly : trendWeekly} />}
        </Card>

        <Card>
          <CardHead title="Highest-risk product groups" sub="Ranked by overall gap rate" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {loading ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="vd-skel" style={{ height: 52, borderRadius: 10 }} />)
              : [...productGroups].sort((a, b) => b.overall - a.overall).slice(0, 5).map((g, i) => (
                <button key={g.group} onClick={() => setDrawerGroup(g)} className="vd-row" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 11, border: '1px solid var(--ai-border-2)', background: '#fff', cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                  <span style={{ flex: '0 0 auto', width: 22, height: 22, borderRadius: 7, background: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)', fontFamily: 'Outfit', fontWeight: 700, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.group}</span>
                    <span style={{ display: 'block', height: 5, borderRadius: 999, background: 'var(--vd-app-bg)', marginTop: 5, overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${g.overall}%`, background: ragColor(ragForRate(g.overall)) }} /></span>
                  </span>
                  <span style={{ flex: '0 0 auto', textAlign: 'right' }}>
                    <span style={{ display: 'block', fontFamily: 'Outfit', fontWeight: 700, fontSize: 15, color: ragColor(ragForRate(g.overall)) }}>{g.overall}%</span>
                    <span style={{ display: 'block', fontSize: 10.5, color: 'var(--vd-text-faint)' }}>{g.failed}/{g.total}</span>
                  </span>
                  <TrendArrow trend={g.trend} />
                </button>
              ))}
          </div>
          <button onClick={() => switchTab('matrix')} className="vd-btn" style={{ marginTop: 10, padding: 0, border: 'none', background: 'none', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>View all product groups</button>
        </Card>
      </div>

      {/* Second analytics row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 16, marginTop: 16, alignItems: 'start' }}>
        <Card>
          <CardHead title="Failure breakdown by artifact type" sub="Which artifact drives the gaps" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}>
            {artifactBreakdown.map((a) => (
              <button key={a.type} onClick={() => switchTab('records')} className="vd-btn" style={{ display: 'flex', alignItems: 'center', gap: 12, border: 'none', background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                <span style={{ width: 104, fontSize: 12.5, color: 'var(--vd-text-secondary)' }}>{a.type}</span>
                <span style={{ flex: 1, height: 12, borderRadius: 999, background: 'var(--vd-app-bg)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${a.rate}%`, background: a.rate >= 35 ? 'var(--vd-red)' : a.rate >= 15 ? 'var(--vd-orange)' : 'var(--vd-green)', transition: 'width .4s ease' }} /></span>
                <span style={{ width: 40, textAlign: 'right', fontSize: 13, fontWeight: 700, color: 'var(--vd-text-heading)' }}>{a.rate}%</span>
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <CardHead title="Control posture" sub="Catalog controls by RAG" />
          <PostureDonut onSelect={(r) => { setRag(r === 'green' ? 'Green' : r === 'amber' ? 'Amber' : 'Red'); switchTab('controls'); }} />
        </Card>
      </div>

      {/* Tabbed details */}
      <div style={{ marginTop: 16, background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '4px 16px 0', borderBottom: '1px solid var(--ai-border-2)', flexWrap: 'wrap' }}>
          <div role="tablist" aria-label="Detail tables" style={{ display: 'flex', gap: 2 }}>
            {([['matrix', 'Product group matrix'], ['controls', 'Control posture'], ['records', 'Affected records']] as [Tab, string][]).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={`vd-tab${tab === id ? ' active' : ''}`} onClick={() => switchTab(id)}>{label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 8, flexWrap: 'wrap' }}>
            <div className="vd-search" style={{ height: 36, minWidth: 200 }}>
              <IconSearch size={14} style={{ color: 'var(--ai-text-faint)' }} />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder={tab === 'controls' ? 'Search control…' : tab === 'records' ? 'Search record…' : 'Search product group…'} />
            </div>
            <button onClick={exportCsv} className="vd-btn vd-btn-outline" style={{ height: 36, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 12px', borderRadius: 9, fontSize: 12.5 }}><IconDownload size={14} style={{ color: 'var(--vd-primary)' }} /> Export view</button>
          </div>
        </div>

        {tab === 'matrix' && <MatrixTable rows={matrixRows} loading={loading} page={page} setPage={setPage} onInspect={setDrawerGroup} />}
        {tab === 'controls' && <ControlsTable rows={controlRows} loading={loading} onInspect={setDrawerControl} />}
        {tab === 'records' && <RecordsTable rows={recordRows} loading={loading} page={page} setPage={setPage} />}
      </div>

      {drawerGroup && <TrendDrawer group={drawerGroup} onClose={() => setDrawerGroup(null)} onViewRecords={() => { setGroup(drawerGroup.group); setDrawerGroup(null); switchTab('records'); }} />}
      {drawerControl && <TrendDrawer control={drawerControl} onClose={() => setDrawerControl(null)} onViewRecords={() => { setRag(drawerControl.rag === 'red' ? 'Red' : drawerControl.rag === 'amber' ? 'Amber' : 'Green'); setDrawerControl(null); switchTab('records'); }} />}
    </div>
  );
}

/* ---------------- shared bits ---------------- */
function ragColor(r: Rag) { return r === 'red' ? 'var(--vd-red)' : r === 'amber' ? 'var(--vd-orange)' : 'var(--vd-green)'; }

function Card({ children }: { children: ReactNode }) {
  return <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: 18 }}>{children}</div>;
}
function CardHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
      <div>
        <h3 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>{title}</h3>
        {sub && <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--vd-text-muted)' }}>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
function MetaChip({ label, value, tone }: { label: string; value: string; tone?: 'red' }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6, fontSize: 12, padding: '5px 11px', borderRadius: 999, background: tone === 'red' ? 'var(--vd-red-bg)' : 'var(--vd-app-bg)', border: `1px solid ${tone === 'red' ? 'var(--vd-red-border)' : 'var(--vd-border)'}` }}>
      <span style={{ color: 'var(--vd-text-muted)' }}>{label}</span>
      <b style={{ color: tone === 'red' ? 'var(--vd-red-text)' : 'var(--vd-text-heading)' }}>{value}</b>
    </span>
  );
}
function TrendArrow({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  if (trend === 'up') return <IconArrowUpRight size={15} style={{ color: 'var(--vd-red)', flex: '0 0 auto' }} />;
  if (trend === 'down') return <IconArrowDownRight size={15} style={{ color: 'var(--vd-green)', flex: '0 0 auto' }} />;
  return <span style={{ flex: '0 0 auto', width: 12, height: 2, background: 'var(--vd-text-faint)', borderRadius: 2 }} />;
}
function RagPill({ rag }: { rag: Rag }) {
  const c = RAG_C[rag];
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, letterSpacing: 0.3, padding: '3px 9px', borderRadius: 999, background: c.bg, border: `1px solid ${c.border}`, color: c.color }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: c.color }} />{c.label}</span>;
}

const trendKpiTone: Record<string, 'critical' | 'warning' | 'healthy' | 'info'> = {
  red: 'critical', amber: 'warning', green: 'healthy',
};

function KpiStat({ k, onClick }: { k: typeof kpis[number]; onClick: () => void }) {
  const accent = k.tone === 'red' ? 'var(--vd-red)' : k.tone === 'amber' ? 'var(--vd-orange)' : k.tone === 'green' ? 'var(--vd-green)' : 'var(--vd-primary)';
  const tone = trendKpiTone[k.tone as string] ?? 'info';
  const up = k.delta > 0;
  const good = k.delta === 0 ? true : k.deltaGood ? up : !up;
  return (
    <button onClick={onClick} className={`vd-kpi vd-surface-${tone}`} style={{ textAlign: 'left', cursor: 'pointer', borderTop: '1px solid var(--vd-border)', borderRight: '1px solid var(--vd-border)', borderBottom: '1px solid var(--vd-border)', borderLeft: `3px solid ${accent}`, borderRadius: 14, padding: '14px 16px', boxShadow: 'var(--vd-shadow-card)' }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', color: 'var(--vd-text-label)' }}>{k.label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
        <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 28, color: 'var(--vd-text-heading)', lineHeight: 1 }}>{k.value}</span>
        {k.delta !== 0 && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 700, color: good ? 'var(--vd-green-text)' : 'var(--vd-red-text)' }}>
            {up ? '▲' : '▼'} {Math.abs(k.delta)}%
          </span>
        )}
      </div>
      <div style={{ fontSize: 12, color: 'var(--vd-text-muted)', marginTop: 3 }}>{k.sub}</div>
    </button>
  );
}

/* ---------------- charts ---------------- */
function LineChart({ data }: { data: { label: string; current: number; previous: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 220, padX = 8, padTop = 16, padBottom = 26;
  const max = Math.max(...data.map((d) => Math.max(d.current, d.previous))) + 6;
  const min = Math.min(...data.map((d) => Math.min(d.current, d.previous))) - 6;
  const range = max - min || 1;
  const x = (i: number) => padX + (i / (data.length - 1)) * (W - padX * 2);
  const y = (v: number) => padTop + (1 - (v - min) / range) * (H - padTop - padBottom);
  const line = (key: 'current' | 'previous') => data.map((d, i) => `${x(i)},${y(d[key])}`).join(' ');
  const area = `${x(0)},${H - padBottom} ${line('current')} ${x(data.length - 1)},${H - padBottom}`;
  const peak = data.reduce((m, d, i) => (d.current > data[m].current ? i : m), 0);

  return (
    <div style={{ position: 'relative' }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Failure rate trend, current vs previous period">
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={padX} x2={W - padX} y1={padTop + g * (H - padTop - padBottom)} y2={padTop + g * (H - padTop - padBottom)} stroke="var(--vd-chart-grid)" strokeWidth={1} />
        ))}
        <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="rgba(0,120,207,0.20)" /><stop offset="70%" stopColor="rgba(0,120,207,0.04)" /><stop offset="100%" stopColor="rgba(0,120,207,0)" /></linearGradient></defs>
        <polygon points={area} fill="url(#tg)" />
        <polyline points={line('previous')} fill="none" stroke="var(--vd-text-faint)" strokeWidth={1.6} strokeDasharray="5 4" strokeLinecap="round" />
        <polyline points={line('current')} fill="none" stroke="var(--vd-primary)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        {/* anomaly marker at peak */}
        <circle cx={x(peak)} cy={y(data[peak].current)} r={5} fill="var(--vd-red)" stroke="#fff" strokeWidth={2} />
        {data.map((d, i) => (
          <g key={d.label}>
            {hover === i && <circle cx={x(i)} cy={y(d.current)} r={4.5} fill="var(--vd-primary)" stroke="#fff" strokeWidth={2} />}
            <rect x={x(i) - (W / data.length) / 2} y={0} width={W / data.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }} />
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize={9.5} fill="var(--vd-text-faint)">{d.label}</text>
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div className="vd-chart-tip" style={{ position: 'absolute', left: `${(x(hover) / W) * 100}%`, top: 0, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
          <div className="vd-chart-tip-label">{data[hover].label}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><span style={{ width: 9, height: 3, borderRadius: 2, background: 'var(--vd-chart-1)' }} /> Current: <b>{data[hover].current}%</b></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: 0.85 }}><span style={{ width: 9, height: 0, borderTop: '2px dashed var(--vd-tooltip-muted)' }} /> Previous: {data[hover].previous}%</div>
        </div>
      )}
      <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 12, color: 'var(--vd-text-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 14, height: 3, borderRadius: 2, background: 'var(--vd-primary)' }} /> Current period</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 14, height: 0, borderTop: '2px dashed var(--vd-text-faint)' }} /> Previous period</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--vd-red)' }} /> Anomaly</span>
      </div>
    </div>
  );
}

function PostureDonut({ onSelect }: { onSelect: (r: Rag) => void }) {
  const counts: { rag: Rag; value: number }[] = [
    { rag: 'green', value: controls.filter((c) => c.rag === 'green').length },
    { rag: 'amber', value: controls.filter((c) => c.rag === 'amber').length },
    { rag: 'red', value: controls.filter((c) => c.rag === 'red').length },
  ];
  const total = counts.reduce((a, c) => a + c.value, 0) || 1;
  let acc = 0;
  const stops = counts.map((c) => { const s = (acc / total) * 360; acc += c.value; return `${ragColor(c.rag)} ${s}deg ${(acc / total) * 360}deg`; }).join(',');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <div role="img" aria-label={`Control posture: ${counts.map((c) => `${c.value} ${c.rag}`).join(', ')}`} style={{ flex: '0 0 auto', position: 'relative', width: 116, height: 116, borderRadius: '50%', background: `conic-gradient(${stops})` }}>
        <div style={{ position: 'absolute', inset: 17, background: '#fff', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 22, color: 'var(--vd-text-heading)' }}>{total}</span>
          <span style={{ fontSize: 10.5, color: 'var(--vd-text-faint)' }}>controls</span>
        </div>
      </div>
      <div style={{ flex: '1 1 130px', display: 'flex', flexDirection: 'column', gap: 8, minWidth: 130 }}>
        {counts.map((c) => (
          <button key={c.rag} onClick={() => onSelect(c.rag)} className="vd-btn" style={{ display: 'flex', alignItems: 'center', gap: 9, border: 'none', background: 'none', padding: '2px 0', cursor: 'pointer', fontSize: 13 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: ragColor(c.rag) }} />
            <span style={{ color: 'var(--vd-text-secondary)', textTransform: 'capitalize' }}>{c.rag}</span>
            <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--vd-text-heading)' }}>{c.value}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- tables ---------------- */
const MGRID = 'minmax(160px,1.6fr) 74px 74px 74px 110px 60px 84px 74px';
function MatrixTable({ rows, loading, page, setPage, onInspect }: { rows: ProductGroup[]; loading: boolean; page: number; setPage: (n: number) => void; onInspect: (g: ProductGroup) => void }) {
  const [asc, setAsc] = useState(false);
  const sorted = [...rows].sort((a, b) => (asc ? a.overall - b.overall : b.overall - a.overall));
  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 820 }}>
          <div style={{ display: 'grid', gridTemplateColumns: MGRID, gap: 8, padding: '11px 18px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', position: 'sticky', top: 0, background: '#fff' }}>
            <span>Product group</span><span style={{ textAlign: 'center' }}>Severity</span><span style={{ textAlign: 'center' }}>Impl.</span><span style={{ textAlign: 'center' }}>Test</span>
            <button onClick={() => setAsc((s) => !s)} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: 'var(--vd-primary)', textTransform: 'uppercase', cursor: 'pointer' }}>Overall <IconSortArrows size={11} /></button>
            <span style={{ textAlign: 'center' }}>Trend</span><span>Status</span><span style={{ textAlign: 'right' }}>Action</span>
          </div>
          {loading ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="vd-skel" style={{ height: 44, margin: '8px 18px' }} />)
            : sorted.length === 0 ? <Empty label="No product groups match your filters" />
            : sorted.map((g) => {
              const rag = ragForRate(g.overall);
              return (
                <div key={g.group} className="vd-row" role="button" tabIndex={0} onClick={() => onInspect(g)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInspect(g); } }} style={{ display: 'grid', gridTemplateColumns: MGRID, gap: 8, alignItems: 'center', padding: '13px 18px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff', cursor: 'pointer' }}>
                  <span style={{ minWidth: 0 }}><span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{g.group}</span><span style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>{g.region}</span></span>
                  <PctCell v={g.risk} /><PctCell v={g.implementation} /><PctCell v={g.testing} />
                  <span style={{ textAlign: 'center', fontFamily: 'Outfit', fontWeight: 700, fontSize: 14, color: ragColor(rag) }}>{g.overall}%</span>
                  <span style={{ display: 'flex', justifyContent: 'center' }}><TrendArrow trend={g.trend} /></span>
                  <span><RagPill rag={rag} /></span>
                  <span style={{ textAlign: 'right' }}><button onClick={(e) => { e.stopPropagation(); onInspect(g); }} className="vd-btn vd-btn-outline" style={{ padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 }}>Inspect</button></span>
                </div>
              );
            })}
        </div>
      </div>
      <TableFoot count={rows.length} noun="product groups" page={page} setPage={setPage} />
    </div>
  );
}
function PctCell({ v }: { v: number }) {
  const tone = v === 0 ? 'var(--vd-green-text)' : v >= 40 ? 'var(--vd-red-text)' : 'var(--vd-amber-text)';
  const bg = v === 0 ? 'var(--vd-green-bg)' : v >= 40 ? 'var(--vd-red-bg)' : 'var(--vd-amber-bg)';
  return <span style={{ justifySelf: 'center', fontSize: 12, fontWeight: 700, color: tone, background: bg, padding: '2px 8px', borderRadius: 7 }}>{v}%</span>;
}

const CGRID = '110px minmax(180px,1.8fr) 110px 84px 100px 90px 74px 74px';
function ControlsTable({ rows, loading, onInspect }: { rows: Control[]; loading: boolean; onInspect: (c: Control) => void }) {
  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 860 }}>
          <div style={{ display: 'grid', gridTemplateColumns: CGRID, gap: 8, padding: '11px 18px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
            <span>Control</span><span>Title</span><span style={{ textAlign: 'right' }}>Applicable</span><span style={{ textAlign: 'right' }}>Passed</span><span>Pass rate</span><span>Status</span><span style={{ textAlign: 'center' }}>Trend</span><span style={{ textAlign: 'right' }}>Action</span>
          </div>
          {loading ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="vd-skel" style={{ height: 44, margin: '8px 18px' }} />)
            : rows.length === 0 ? <Empty label="No controls match your filters" />
            : rows.map((c) => (
              <div key={c.id} className="vd-row" role="button" tabIndex={0} onClick={() => onInspect(c)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInspect(c); } }} style={{ display: 'grid', gridTemplateColumns: CGRID, gap: 8, alignItems: 'center', padding: '13px 18px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff', cursor: 'pointer' }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vd-text-heading)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{c.id}</span>
                <span style={{ fontSize: 13, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</span>
                <span style={{ textAlign: 'right', fontSize: 12.5, color: 'var(--ai-text-body)' }}>{c.applicable.toLocaleString()}</span>
                <span style={{ textAlign: 'right', fontSize: 12.5, color: 'var(--ai-text-body)' }}>{c.passed.toLocaleString()}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><span style={{ flex: 1, height: 6, borderRadius: 999, background: 'var(--vd-app-bg)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${c.passRate}%`, background: ragColor(c.rag) }} /></span><b style={{ fontSize: 12, color: 'var(--vd-text-heading)' }}>{c.passRate}%</b></span>
                <span><RagPill rag={c.rag} /></span>
                <span style={{ display: 'flex', justifyContent: 'center' }}><TrendArrow trend={c.trend} /></span>
                <span style={{ textAlign: 'right' }}><button onClick={(e) => { e.stopPropagation(); onInspect(c); }} className="vd-btn vd-btn-outline" style={{ padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 }}>Inspect</button></span>
              </div>
            ))}
        </div>
      </div>
      <div style={{ padding: '12px 18px', borderTop: '1px solid var(--ai-border-2)', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>{rows.length} of {controls.length} controls</div>
    </div>
  );
}

const RGRID = '120px minmax(140px,1.3fr) 80px 110px 90px minmax(160px,1.6fr) 78px 96px';
function RecordsTable({ rows, loading, page, setPage }: { rows: AffectedRecord[]; loading: boolean; page: number; setPage: (n: number) => void }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE));
  const safe = Math.min(page, pageCount - 1);
  const view = rows.slice(safe * PAGE, safe * PAGE + PAGE);
  const allSel = view.length > 0 && view.every((r) => sel.has(r.id));
  return (
    <div>
      {sel.size > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', background: 'var(--vd-insight-bg)', borderBottom: '1px solid var(--vd-insight-border)', fontSize: 12.5, color: 'var(--vd-text-secondary)' }}>
          <b style={{ color: 'var(--vd-text-heading)' }}>{sel.size}</b> selected
          <button className="vd-btn vd-btn-outline" style={{ marginLeft: 'auto', padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 }}><IconDownload size={13} style={{ color: 'var(--vd-primary)' }} /> Export selected</button>
        </div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 940 }}>
          <div style={{ display: 'grid', gridTemplateColumns: `34px ${RGRID}`, gap: 8, padding: '11px 18px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
            <span><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? new Set() : new Set(view.map((r) => r.id)))} aria-label="Select page" style={{ accentColor: 'var(--vd-primary)', width: 14, height: 14 }} /></span>
            <span>Record</span><span>Group</span><span>Region</span><span>Artifact</span><span>Control</span><span>Failure reason</span><span>Severity</span><span>Status</span>
          </div>
          {loading ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="vd-skel" style={{ height: 42, margin: '8px 18px' }} />)
            : view.length === 0 ? <Empty label="No affected records match your filters" />
            : view.map((r) => (
              <label key={r.id} className="vd-row" style={{ display: 'grid', gridTemplateColumns: `34px ${RGRID}`, gap: 8, alignItems: 'center', padding: '12px 18px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff', cursor: 'pointer' }}>
                <span><input type="checkbox" checked={sel.has(r.id)} onChange={() => setSel((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; })} aria-label={`Select ${r.id}`} style={{ accentColor: 'var(--vd-primary)', width: 14, height: 14 }} /></span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.id}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.group}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ai-text-muted)' }}>{r.region}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)' }}>{r.artifact}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vd-text-secondary)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.control}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</span>
                <span><RagPill rag={r.risk} /></span>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: r.status === 'Remediated' ? 'var(--vd-green-text)' : r.status === 'In review' ? 'var(--vd-amber-text)' : 'var(--vd-red-text)' }}>{r.status}</span>
              </label>
            ))}
        </div>
      </div>
      <TableFoot count={rows.length} noun="records" page={safe} setPage={setPage} pageCount={pageCount} />
    </div>
  );
}

function TableFoot({ count, noun, page, setPage, pageCount }: { count: number; noun: string; page: number; setPage: (n: number) => void; pageCount?: number }) {
  const pc = pageCount ?? Math.max(1, Math.ceil(count / PAGE));
  const from = count === 0 ? 0 : page * PAGE + 1;
  const to = Math.min(count, page * PAGE + PAGE);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 18px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
      <span>{count} {noun}</span>
      <span style={{ marginLeft: 'auto' }}>{from}–{to} of {count}</span>
      <span style={{ display: 'flex', gap: 4 }}>
        <FootBtn disabled={page === 0} onClick={() => setPage(page - 1)}>←</FootBtn>
        <FootBtn disabled={page >= pc - 1} onClick={() => setPage(page + 1)}>→</FootBtn>
      </span>
    </div>
  );
}
function FootBtn({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} disabled={disabled} className="vd-btn" style={{ minWidth: 30, height: 30, padding: '0 9px', borderRadius: 8, border: '1px solid var(--ai-border-3)', background: '#fff', color: disabled ? '#C0C9D3' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, cursor: disabled ? 'default' : 'pointer' }}>{children}</button>;
}
function Empty({ label }: { label: string }) {
  return (
    <div style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>{label}</div>
      <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Try clearing filters or broadening your search.</div>
    </div>
  );
}
