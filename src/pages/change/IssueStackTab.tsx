import { useState } from 'react';
import type { IssueCluster } from '../../types';
import { issueClusters, priorityDrivers, slaAtRisk } from '../../data/changeAssurance';
import { priorityDot } from './verdictStyles';
import {
  IconSearch,
  IconChevronDown,
  IconChevronRight,
  IconPlusCircle,
  IconDownload,
  IconAlertTriangle,
} from '../../components/icons';
import { Select as VdSelect, RowsPerPage } from '../../components/Select';

const CLUSTER_GRID = '30px 84px minmax(140px,1.2fr) 100px minmax(180px,1.5fr) 100px 82px 170px';

export function IssueStackTab() {
  const [expanded, setExpanded] = useState<string | null>(issueClusters[0]?.id ?? null);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 16, alignItems: 'start' }}>
      {/* Main clusters card */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '18px 20px 0', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 18, color: 'var(--vd-text-heading)' }}>Risk-ranked issue stack</h2>
            <p style={{ margin: '5px 0 0', fontSize: 13, color: 'var(--vd-text-secondary)' }}>Prioritized clusters of related evidence and control failures.</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="vd-btn vd-btn-primary vd-btn-tb" style={{ boxShadow: 'var(--vd-shadow-primary-btn)' }}>
              <IconPlusCircle size={16} /> Create remediation plan
            </button>
            <button className="vd-btn vd-btn-outline vd-btn-tb">
              <IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Export CSV
            </button>
          </div>
        </div>

        <div className="vd-toolbar" style={{ padding: '16px 20px' }}>
          <div className="vd-search" style={{ minWidth: 200, flex: '1 1 200px' }}>
            <IconSearch size={15} style={{ color: 'var(--ai-text-faint)' }} />
            <input placeholder="Search issue clusters…" />
          </div>
          <FilterSelect label="Severity" />
          <FilterSelect label="SLA" />
          <FilterSelect label="Group" />
          <FilterSelect label="Owner" />
          <FilterSelect label="Evidence type" />
        </div>

        <div style={{ overflowX: 'auto', borderTop: '1px solid var(--ai-border-2)' }}>
          <div style={{ minWidth: 860 }}>
            <div style={{ display: 'grid', gridTemplateColumns: CLUSTER_GRID, gap: 10, padding: '11px 20px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
              <span />
              <span>Severity</span>
              <span>Issue cluster</span>
              <span>Affected</span>
              <span>Evidence failure</span>
              <span>Owner</span>
              <span>Resolve by</span>
              <span style={{ textAlign: 'right' }}>Action</span>
            </div>
            {issueClusters.map((c) => (
              <ClusterRow key={c.id} c={c} expanded={expanded === c.id} onToggle={() => setExpanded(expanded === c.id ? null : c.id)} />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
          <span>1–5 of 35 clusters</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
            Rows per page:
            <RowsPerPage />
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 700 }}>1</span>
            <span style={{ minWidth: 26, height: 26, padding: '0 7px', borderRadius: 8, border: '1px solid var(--ai-border-3)', color: 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 600 }}>2</span>
            <span style={{ minWidth: 26, height: 26, padding: '0 7px', borderRadius: 8, border: '1px solid var(--ai-border-3)', color: 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12.5, fontWeight: 600 }}>›</span>
          </span>
        </div>
      </div>

      {/* Priority drivers panel */}
      <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: '20px 20px 22px', position: 'sticky', top: 0 }}>
        <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>Priority drivers</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 18 }}>
          {priorityDrivers.map((d) => (
            <div key={d.label}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 22, color: 'var(--vd-text-heading)' }}>{d.pct}%</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', marginTop: 1 }}>{d.label}</div>
              <div style={{ height: 6, borderRadius: 6, background: 'var(--vd-app-bg)', marginTop: 8, overflow: 'hidden' }}>
                <div style={{ width: `${d.pct}%`, height: '100%', borderRadius: 6, background: 'var(--vd-primary)' }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 22, padding: '14px 16px', background: 'var(--vd-amber-bg)', border: '1px solid var(--vd-amber-border)', borderRadius: 13, cursor: 'pointer' }}>
          <IconAlertTriangle size={20} style={{ color: 'var(--vd-orange)', flex: '0 0 auto' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--vd-amber-text)' }}>SLA at risk</div>
            <div style={{ fontSize: 12.5, color: 'var(--vd-amber-text)', opacity: 0.85 }}>{slaAtRisk.count} {slaAtRisk.label}</div>
          </div>
          <IconChevronRight size={16} style={{ color: 'var(--vd-amber-text)' }} />
        </div>
      </div>
    </div>
  );
}

function ClusterRow({ c, expanded, onToggle }: { c: IssueCluster; expanded: boolean; onToggle: () => void }) {
  const urgent = c.slaUrgent;
  return (
    <div>
      <div
        className="vd-row"
        onClick={onToggle}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') onToggle(); }}
        style={{ display: 'grid', gridTemplateColumns: CLUSTER_GRID, gap: 10, alignItems: 'center', padding: '14px 20px', borderBottom: expanded ? 'none' : '1px solid var(--ai-border-2)', background: expanded ? '#F8FBFE' : '#fff' }}
      >
        <span style={{ color: 'var(--vd-text-muted)', display: 'flex' }}>
          {expanded ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: priorityDot(c.priority), flex: '0 0 auto' }} />
          {c.priority}
        </span>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vd-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.cluster}</span>
        <span style={{ fontSize: 13, color: 'var(--ai-text-body)' }}>{c.affected} changes</span>
        <span style={{ fontSize: 13, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.failure}</span>
        <span style={{ fontSize: 13, color: c.owner === 'Unassigned' ? 'var(--vd-text-faint)' : 'var(--ai-text-body)', fontStyle: c.owner === 'Unassigned' ? 'italic' : undefined }}>{c.owner}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: urgent ? 'var(--vd-red-text)' : 'var(--vd-text-secondary)' }}>{c.resolveBy}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
          <button onClick={(e) => e.stopPropagation()} className="vd-btn vd-btn-outline" style={{ padding: '6px 12px', borderRadius: 9, fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', borderColor: 'var(--vd-border-input)', whiteSpace: 'nowrap' }}>Review changes</button>
          <button aria-label="More" onClick={(e) => e.stopPropagation()} className="vd-btn vd-btn-outline" style={{ width: 30, height: 30, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
            <IconChevronDown size={13} style={{ color: 'var(--vd-text-muted)' }} />
          </button>
        </span>
      </div>

      {expanded && (
        <div style={{ padding: '4px 20px 18px 50px', borderBottom: '1px solid var(--ai-border-2)', background: '#F8FBFE', animation: 'vdFadeIn .2s ease' }}>
          <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
            <div style={{ padding: '10px 14px', fontSize: 12, fontWeight: 600, color: 'var(--vd-text-secondary)', borderBottom: '1px solid var(--vd-border-row)' }}>
              {c.changes.length} affected changes in this cluster
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '120px minmax(160px,1.6fr) 1.3fr 130px 80px', gap: 10, padding: '9px 14px', fontSize: 10, fontWeight: 700, letterSpacing: 0.3, color: 'var(--ai-text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--vd-border-row)', whiteSpace: 'nowrap' }}>
              <span>Change ID</span>
              <span>Change summary</span>
              <span>Failed check</span>
              <span>Last updated</span>
              <span style={{ textAlign: 'right' }}>Action</span>
            </div>
            {c.changes.map((ch, i) => (
              <div key={ch.id} style={{ display: 'grid', gridTemplateColumns: '120px minmax(160px,1.6fr) 1.3fr 130px 80px', gap: 10, alignItems: 'center', padding: '11px 14px', borderTop: i === 0 ? 'none' : '1px solid var(--vd-border-row)' }}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{ch.id}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.summary}</span>
                <span style={{ fontSize: 12.5, color: 'var(--vd-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.failedCheck}</span>
                <span style={{ fontSize: 12, color: 'var(--vd-text-muted)', whiteSpace: 'nowrap' }}>{ch.updated}</span>
                <span style={{ textAlign: 'right' }}>
                  <button className="vd-btn vd-btn-outline" style={{ padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 }}>Inspect</button>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const ISSUE_FILTERS: Record<string, string[]> = {
  Severity: ['All severities', 'Critical', 'High', 'Medium', 'Low'],
  SLA: ['All SLAs', 'Breached', 'At risk', 'On track'],
  Group: ['All groups', 'Network Core', 'Edge', 'Data Center', 'Campus'],
  Owner: ['All owners', 'Unassigned', 'Assigned to me'],
  'Evidence type': ['All evidence', 'Config diff', 'Approval', 'Rollback plan', 'Test result'],
};
function FilterSelect({ label }: { label: string }) {
  const options = ISSUE_FILTERS[label] ?? [`All ${label.toLowerCase()}`];
  const [value, setValue] = useState(options[0]);
  return <VdSelect value={value} onChange={setValue} options={options} minWidth={128} ariaLabel={label} />;
}
