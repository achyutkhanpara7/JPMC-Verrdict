import { useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Severity } from './data';
import { SevBadge } from './bits';
import { Select as VdSelect } from '../../components/Select';
import { useLifecycle } from './LifecycleContext';
import {
  IconSearch, IconPlusCircle, IconDownload, IconUploadCloud, IconFileDoc,
  IconSortArrows, IconInfo, IconX,
} from '../../components/icons';

interface Rule {
  id: string;
  rank: number;
  name: string;
  env: string;
  criticality: string;
  gap: string;
  state: string;
  priority: Severity;
  resolveHours: number;
  bundling: string;
  enabled: boolean;
  updatedBy: string;
  isNew?: boolean;
}

const ENVS = ['Any environment', 'Production', 'Dev', 'QA', 'DMZ', 'Access'];
const CRITS = ['Any criticality', 'High', 'Medium', 'Low'];
const GAPS = ['Any gap type', 'ADVISORY', 'EOL', 'EOS', 'EOVS'];
const STATES = ['Any state', 'outage_risk', 'compliance_drift', 'telemetry_anomaly'];
const PRIORITIES: Severity[] = ['Critical', 'High', 'Medium', 'Low'];
const BUNDLING = ['No bundling', 'by platform', 'by location', 'by maintenance window'];

const GRID = '56px minmax(180px,1.5fr) minmax(190px,1.6fr) 104px 104px 118px 96px 116px 76px';

const SEED_RULES: Rule[] = [
  { id: 'RULE-001', rank: 10, name: 'Mission-critical outage risk', env: 'Production', criticality: 'High', gap: 'Any gap type', state: 'outage_risk', priority: 'Critical', resolveHours: 24, bundling: 'No bundling', enabled: true, updatedBy: 'Raj Nathwani' },
  { id: 'RULE-002', rank: 20, name: 'Mission-critical lifecycle window', env: 'Production', criticality: 'High', gap: 'Any gap type', state: 'compliance_drift', priority: 'High', resolveHours: 120, bundling: 'No bundling', enabled: true, updatedBy: 'Raj Nathwani' },
  { id: 'RULE-003', rank: 30, name: 'Production advisory exposure', env: 'Production', criticality: 'Any criticality', gap: 'ADVISORY', state: 'Any state', priority: 'High', resolveHours: 72, bundling: 'No bundling', enabled: true, updatedBy: 'system-seed' },
  { id: 'RULE-004', rank: 40, name: 'Standard production drift', env: 'Production', criticality: 'Medium', gap: 'Any gap type', state: 'Any state', priority: 'Medium', resolveHours: 840, bundling: 'No bundling', enabled: true, updatedBy: 'system-seed' },
  { id: 'RULE-005', rank: 50, name: 'Dev/lab drift — bundle for maintenance', env: 'Dev', criticality: 'Any criticality', gap: 'Any gap type', state: 'Any state', priority: 'Low', resolveHours: 8760, bundling: 'by platform', enabled: true, updatedBy: 'system-seed' },
  { id: 'RULE-006', rank: 60, name: 'QA/DR drift — bundle for maintenance', env: 'QA', criticality: 'Any criticality', gap: 'Any gap type', state: 'Any state', priority: 'Low', resolveHours: 8760, bundling: 'by platform', enabled: true, updatedBy: 'Admin' },
  { id: 'RULE-999', rank: 999, name: 'Default ranking', env: 'Any environment', criticality: 'Any criticality', gap: 'Any gap type', state: 'Any state', priority: 'Medium', resolveHours: 840, bundling: 'No bundling', enabled: true, updatedBy: 'Borja' },
];

function resolveLabel(h: number): string {
  if (h < 24) return `${h}h`;
  if (h < 168) return `${Math.round(h / 24)}d`;
  if (h < 8760) return `${Math.round(h / 168)}w`;
  return `${Math.round(h / 8760)}y`;
}

function matchParts(r: Rule): string[] {
  const parts: string[] = [];
  if (r.env !== 'Any environment') parts.push(`env=${r.env}`);
  if (r.criticality !== 'Any criticality') parts.push(`criticality=${r.criticality}`);
  if (r.gap !== 'Any gap type') parts.push(`gap=${r.gap}`);
  if (r.state !== 'Any state') parts.push(`state=${r.state}`);
  return parts;
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function RankingRulesTab() {
  const lc = useLifecycle();
  const [rules, setRules] = useState<Rule[]>(SEED_RULES);
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState('All tiers');
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const sorted = useMemo(() => [...rules].sort((a, b) => a.rank - b.rank), [rules]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((r) => {
      if (tier !== 'All tiers' && r.priority !== tier) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || matchParts(r).join(' ').toLowerCase().includes(q);
    });
  }, [sorted, search, tier]);

  function saveRule(next: Rule) {
    setRules((rs) => rs.map((r) => (r.id === next.id ? { ...next, updatedBy: 'Achyut Khanpara', isNew: false } : r)));
    setEditingId(null);
    lc.pushAudit('Ranking rule updated', `${next.id} “${next.name}” — rank ${next.rank}, ${next.priority}, resolve ${resolveLabel(next.resolveHours)}`);
    lc.pushToast(`Rule ${next.id} saved`, 'success');
  }

  function cancelEdit(rule: Rule) {
    if (rule.isNew) setRules((rs) => rs.filter((r) => r.id !== rule.id));
    setEditingId(null);
  }

  function toggleEnabled(rule: Rule) {
    const enabled = !rule.enabled;
    setRules((rs) => rs.map((r) => (r.id === rule.id ? { ...r, enabled, updatedBy: 'Achyut Khanpara' } : r)));
    lc.pushAudit(`Ranking rule ${enabled ? 'enabled' : 'disabled'}`, `${rule.id} “${rule.name}”`);
    lc.pushToast(`${rule.id} ${enabled ? 'enabled' : 'disabled'}`, 'info');
  }

  function newRule() {
    const n = rules.filter((r) => r.id !== 'RULE-999').length + 1;
    const id = `RULE-${String(n).padStart(3, '0')}-new`;
    const maxRank = Math.max(...rules.filter((r) => r.rank !== 999).map((r) => r.rank), 0);
    const rule: Rule = { id, rank: maxRank + 10, name: 'New ranking rule', env: 'Any environment', criticality: 'Any criticality', gap: 'Any gap type', state: 'Any state', priority: 'Medium', resolveHours: 120, bundling: 'No bundling', enabled: true, updatedBy: 'Achyut Khanpara', isNew: true };
    setRules((rs) => [...rs, rule]);
    setEditingId(id);
  }

  function exportDrl() {
    const drl = sorted.map((r) => `rule "${r.name}" // ${r.id}\n  salience ${1000 - r.rank}\n  when Alert(${matchParts(r).join(', ') || 'any'})\n  then setPriority("${r.priority}"); setSLA(${r.resolveHours}h); ${r.bundling === 'No bundling' ? '' : `bundle("${r.bundling}");`}\nend`).join('\n\n');
    download('ranking-rules.drl', drl, 'text/plain');
    lc.pushToast(`Exported ${sorted.length} rules to ranking-rules.drl`, 'success');
    lc.pushAudit('Rules exported', `${sorted.length} ranking rules exported as DRL`);
  }
  function exportCsv() {
    const header = 'rank,id,name,matches,priority,resolve_within,bundling,enabled,updated_by';
    const body = sorted.map((r) => [r.rank, r.id, `"${r.name}"`, `"${matchParts(r).join(' ') || 'any'}"`, r.priority, resolveLabel(r.resolveHours), r.bundling, r.enabled, r.updatedBy].join(',')).join('\n');
    download('ranking-decision-table.csv', `${header}\n${body}`, 'text/csv');
    lc.pushToast('Decision table exported to CSV', 'success');
  }
  function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) {
      lc.pushToast(`Imported rules from ${f.name} (validation queued)`, 'info');
      lc.pushAudit('Rules import queued', `${f.name} uploaded for validation`);
    }
    e.target.value = '';
  }

  const enabledCount = rules.filter((r) => r.enabled).length;

  return (
    <div style={{ animation: 'vdFadeIn .2s ease' }}>
      {/* intro + actions */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--vd-text-secondary)', maxWidth: 640, lineHeight: 1.55 }}>
          Client-managed ranking rules: the <b style={{ color: 'var(--vd-text-heading)' }}>first enabled match by rank</b> sets each alert's priority tier, resolve-by SLA, and bundling. Every change is recorded in the audit ledger — these are seeded defaults under your control.
        </p>
        <div className="vd-toolbar" style={{ flex: '0 0 auto' }}>
          <button onClick={exportCsv} className="vd-btn vd-btn-outline vd-btn-tb"><IconFileDoc size={14} /> Decision table</button>
          <button onClick={() => fileRef.current?.click()} className="vd-btn vd-btn-outline vd-btn-tb"><IconUploadCloud size={15} style={{ color: 'var(--vd-primary)' }} /> Import CSV</button>
          <button onClick={exportDrl} className="vd-btn vd-btn-outline vd-btn-tb"><IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Export DRL</button>
          <button onClick={newRule} className="vd-btn vd-btn-primary vd-btn-tb" style={{ boxShadow: 'var(--vd-shadow-primary-btn)' }}><IconPlusCircle size={16} /> New rule</button>
          <input ref={fileRef} type="file" accept=".csv" onChange={onImport} style={{ display: 'none' }} />
        </div>
      </div>

      {/* filters */}
      <div className="vd-toolbar" style={{ marginTop: 16 }}>
        <div className="vd-search" style={{ minWidth: 220, flex: '1 1 260px' }}>
          <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search rule name, ID, or match condition…" />
        </div>
        <label className="vd-field">
          <span className="vd-field-label">Severity</span>
          <VdSelect value={tier} onChange={setTier} options={['All tiers', ...PRIORITIES]} minWidth={130} ariaLabel="Severity tier" />
        </label>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, height: 'var(--vd-control-h)', fontSize: 12.5, color: 'var(--vd-text-muted)' }}>
          <b style={{ color: 'var(--vd-text-heading)' }}>{filtered.length}</b> of {rules.length} rules · {enabledCount} enabled
        </span>
      </div>

      {/* table */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, overflow: 'hidden', marginTop: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 1020 }}>
            <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Rank <IconSortArrows size={11} /></span>
              <span>Rule</span><span>Matches</span><span>Severity</span><span>Resolve within</span><span>Bundling</span><span>Enabled</span><span>Updated by</span><span style={{ textAlign: 'right' }}>Actions</span>
            </div>
            {filtered.length === 0 ? (
              <div style={{ padding: '48px 24px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>No rules match</div>
                <div style={{ fontSize: 13, color: 'var(--ai-text-muted)', marginTop: 6 }}>Adjust the search or priority filter.</div>
              </div>
            ) : filtered.map((r) => (
              <RuleRow
                key={r.id}
                r={r}
                editing={editingId === r.id}
                onEdit={() => setEditingId(editingId === r.id ? null : r.id)}
                onToggle={() => toggleEnabled(r)}
                onSave={saveRule}
                onCancel={() => cancelEdit(r)}
              />
            ))}
            {filtered.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 10, alignItems: 'center', padding: '14px 20px', background: 'var(--vd-app-bg)', fontWeight: 600 }}>
                <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 13, color: 'var(--vd-text-heading)' }}>Total</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{filtered.length} rules</span>
                <span style={{ color: 'var(--vd-text-faint)' }}>—</span>
                <span style={{ color: 'var(--vd-text-faint)' }}>—</span>
                <span style={{ color: 'var(--vd-text-faint)' }}>—</span>
                <span style={{ color: 'var(--vd-text-faint)' }}>—</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{filtered.filter((r) => r.enabled).length} enabled</span>
                <span style={{ color: 'var(--vd-text-faint)' }}>—</span>
                <span style={{ color: 'var(--vd-text-faint)' }}>—</span>
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 20px', borderTop: '1px solid var(--ai-border-2)', fontSize: 12, color: 'var(--vd-text-muted)' }}>
          <IconInfo size={13} /> Rules evaluate top-to-bottom by rank; the first enabled match wins. Rank 999 is the fallback default.
        </div>
      </div>
    </div>
  );
}

function RuleRow({ r, editing, onEdit, onToggle, onSave, onCancel }: { r: Rule; editing: boolean; onEdit: () => void; onToggle: () => void; onSave: (r: Rule) => void; onCancel: () => void }) {
  const parts = matchParts(r);
  return (
    <div style={{ borderBottom: '1px solid var(--ai-border-2)', background: editing ? 'var(--vd-insight-bg)' : '#fff' }}>
      <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 10, alignItems: 'center', padding: '14px 20px', opacity: r.enabled ? 1 : 0.62 }}>
        <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 14, color: r.rank === 999 ? 'var(--vd-text-faint)' : 'var(--vd-text-heading)' }}>{r.rank}</span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 13.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{r.name}</span>
          <span style={{ display: 'block', fontSize: 11.5, color: 'var(--ai-text-faint)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.id}</span>
        </span>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {parts.length === 0 ? <MatchChip fallback>any (fallback)</MatchChip> : parts.map((p) => <MatchChip key={p}>{p}</MatchChip>)}
        </span>
        <span><SevBadge level={r.priority} /></span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-body)' }}>{resolveLabel(r.resolveHours)}</span>
        <span>{r.bundling === 'No bundling' ? <span style={{ color: 'var(--vd-text-faint)' }}>—</span> : <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 11.5, fontWeight: 600, color: 'var(--ai-purple)', background: 'rgba(129,88,216,0.10)', padding: '3px 9px', borderRadius: 999 }}>{r.bundling}</span>}</span>
        <span><Toggle on={r.enabled} onChange={onToggle} label={`${r.name} enabled`} /></span>
        <span style={{ fontSize: 12, color: 'var(--vd-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.updatedBy}</span>
        <span style={{ textAlign: 'right' }}>
          <button onClick={onEdit} aria-expanded={editing} className="vd-btn vd-btn-outline" style={{ padding: '6px 14px', borderRadius: 9, fontSize: 12.5, fontWeight: 600 }}>{editing ? 'Close' : 'Edit'}</button>
        </span>
      </div>
      {editing && <RuleEditor r={r} onSave={onSave} onCancel={onCancel} />}
    </div>
  );
}

function RuleEditor({ r, onSave, onCancel }: { r: Rule; onSave: (r: Rule) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState<Rule>(r);
  const set = <K extends keyof Rule>(k: K, v: Rule[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const valid = draft.name.trim().length > 0 && draft.resolveHours > 0 && draft.rank > 0;

  return (
    <div style={{ padding: '4px 20px 20px', animation: 'vdFadeIn .18s ease' }}>
      <div style={{ background: '#fff', border: '1px solid var(--ai-border-3)', borderRadius: 14, padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-heading)', textTransform: 'uppercase' }}>{r.isNew ? 'New rule' : `Edit ${r.id}`}</span>
          <button onClick={onCancel} aria-label="Cancel edit" className="vd-btn vd-btn-icon" style={{ width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconX size={13} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12 }}>
          <EField label="Rule name" wide>
            <input value={draft.name} onChange={(e) => set('name', e.target.value)} style={inputStyle} />
          </EField>
          <EField label="Environment"><VdSelect value={draft.env} onChange={(v) => set('env', v)} options={ENVS} ariaLabel="Environment" style={fullSelect} /></EField>
          <EField label="Criticality"><VdSelect value={draft.criticality} onChange={(v) => set('criticality', v)} options={CRITS} ariaLabel="Criticality" style={fullSelect} /></EField>
          <EField label="Gap type"><VdSelect value={draft.gap} onChange={(v) => set('gap', v)} options={GAPS} ariaLabel="Gap type" style={fullSelect} /></EField>
          <EField label="Match state"><VdSelect value={draft.state} onChange={(v) => set('state', v)} options={STATES} ariaLabel="Match state" style={fullSelect} /></EField>
          <EField label="Severity tier"><VdSelect value={draft.priority} onChange={(v) => set('priority', v as Severity)} options={PRIORITIES} ariaLabel="Severity tier" style={fullSelect} /></EField>
          <EField label="Resolve within (hours)">
            <input type="number" min={1} value={draft.resolveHours} onChange={(e) => set('resolveHours', Number(e.target.value))} style={inputStyle} />
          </EField>
          <EField label="Evaluation rank">
            <input type="number" min={1} value={draft.rank} onChange={(e) => set('rank', Number(e.target.value))} style={inputStyle} />
          </EField>
          <EField label="Bundling"><VdSelect value={draft.bundling} onChange={(v) => set('bundling', v)} options={BUNDLING} ariaLabel="Bundling" style={fullSelect} /></EField>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
          <button onClick={() => onSave(draft)} disabled={!valid} className="vd-btn vd-btn-primary" style={{ padding: '10px 18px', borderRadius: 10, fontSize: 13.5, opacity: valid ? 1 : 0.55, cursor: valid ? 'pointer' : 'not-allowed', boxShadow: 'var(--vd-shadow-primary-btn)' }}>Save changes</button>
          <button onClick={onCancel} className="vd-btn vd-btn-ghost" style={{ padding: '10px 14px', borderRadius: 10, fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>Cancel</button>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--vd-text-muted)' }}>Resolves in <b style={{ color: 'var(--vd-text-heading)' }}>{resolveLabel(draft.resolveHours || 1)}</b> · saving records an audit event</span>
        </div>
      </div>
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className="vd-btn"
      style={{ position: 'relative', width: 40, height: 22, borderRadius: 999, border: 'none', padding: 0, cursor: 'pointer', background: on ? 'var(--vd-green-strong)' : 'var(--ai-border-3)', transition: 'background .18s ease' }}
    >
      <span style={{ position: 'absolute', top: 2, left: on ? 20 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)', transition: 'left .18s cubic-bezier(.22,1,.36,1)' }} />
    </button>
  );
}

function MatchChip({ children, fallback }: { children: ReactNode; fallback?: boolean }) {
  return (
    <span style={{ fontSize: 11, fontWeight: 600, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: fallback ? 'var(--vd-text-faint)' : 'var(--vd-text-secondary)', background: 'var(--vd-app-bg)', border: '1px solid var(--vd-border)', padding: '2px 8px', borderRadius: 7, whiteSpace: 'nowrap' }}>{children}</span>
  );
}

function EField({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 5, gridColumn: wide ? '1 / -1' : undefined }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vd-text-secondary)' }}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle = { width: '100%', height: 'var(--vd-control-h)', border: '1px solid var(--ai-border-3)', borderRadius: 'var(--vd-control-radius)', padding: '0 12px', fontSize: 13, fontFamily: 'inherit', color: 'var(--ai-text-body)', background: '#fff' } as const;
const fullSelect = { width: '100%', display: 'flex' } as const;
