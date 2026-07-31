import type { Priority, ViewState } from '../../types';
import { SEVERITY_STYLES } from '../../data/priorities';
import { IconAlertTriangle, IconClock, IconFileDoc, IconSearch, IconFilter, IconCircleCheck, IconChevronDown, IconChevronRight } from '../../components/icons';

function rowIcon(icon: Priority['icon'], size = 18) {
  switch (icon) {
    case 'alert':
      return <IconAlertTriangle size={size} />;
    case 'clock':
      return <IconClock size={size} />;
    case 'swap':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 3l4 4-4 4" />
          <path d="M21 7H7" />
          <path d="M7 21l-4-4 4-4" />
          <path d="M3 17h14" />
        </svg>
      );
    case 'doc':
    default:
      return <IconFileDoc size={size} />;
  }
}

interface WorkQueueProps {
  view: ViewState;
  priorities: Priority[];
  selectedId: string | null;
  onSelect: (p: Priority) => void;
}

export function WorkQueue({ view, priorities, selectedId, onSelect }: WorkQueueProps) {
  const isLoading = view === 'loading';
  const isEmpty = view === 'empty';
  const isReady = view === 'normal' || view === 'empty';

  return (
    <section style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 18, boxShadow: 'var(--vd-shadow-section)', overflow: 'hidden' }}>
      <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--vd-border-hairline)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 18, color: 'var(--vd-text-heading)' }}>What Needs Attention</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--vd-text-muted)' }}>Prioritized by business impact and SLA · 4 of 18 shown</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="vd-search" style={{ minWidth: 170 }}>
              <IconSearch size={15} style={{ color: 'var(--vd-text-faint)' }} />
              <input placeholder="Search priorities" />
            </div>
            <button className="vd-btn vd-btn-outline vd-btn-tb">
              <IconFilter size={15} style={{ color: 'var(--vd-text-secondary)' }} />
              Filter
            </button>
            <button className="vd-btn vd-btn-outline vd-btn-tb">
              <IconCircleCheck size={15} style={{ color: 'var(--vd-teal-deep)' }} />
              Critical &amp; overdue
              <IconChevronDown size={13} style={{ color: 'var(--vd-text-faint)' }} />
            </button>
          </div>
        </div>
      </div>

      {isLoading && (
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="vd-skel" style={{ height: 56 }} />
          ))}
        </div>
      )}

      {isEmpty && (
        <div style={{ padding: '64px 24px', textAlign: 'center' }}>
          <div style={{ width: 60, height: 60, borderRadius: 16, background: 'var(--vd-green-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--vd-green)', margin: '0 auto 14px' }}>
            <IconCircleCheck size={30} />
          </div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 17, color: 'var(--vd-text-heading)' }}>You're all caught up</div>
          <div style={{ fontSize: 13.5, color: 'var(--vd-text-muted)', marginTop: 6 }}>
            No priorities need attention across Global Estate right now. New items appear here as posture changes.
          </div>
        </div>
      )}

      {isReady && !isEmpty && (
        <div>
          {priorities.map((p) => {
            const sev = SEVERITY_STYLES[p.severity];
            const selected = selectedId === p.id;
            return (
              <button
                key={p.id}
                className="vd-row"
                onClick={() => onSelect(p)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '15px 20px',
                  border: 'none',
                  borderBottom: '1px solid var(--vd-border-row)',
                  background: selected ? '#EFF6FC' : '#fff',
                  textAlign: 'left',
                }}
              >
                <span style={{ flex: '0 0 auto', width: 26, height: 26, borderRadius: 8, background: 'var(--vd-chip-bg)', color: 'var(--vd-text-secondary)', fontFamily: 'Outfit', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {p.rank}
                </span>
                <span style={{ flex: '0 0 auto', width: 38, height: 38, borderRadius: 11, background: p.iconBg, color: p.iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {rowIcon(p.icon)}
                </span>
                <span style={{ flex: '1 1 auto', minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)' }}>{p.title}</span>
                  <span style={{ display: 'block', fontSize: 12.5, color: 'var(--vd-text-muted)', marginTop: 2 }}>{p.meta}</span>
                </span>
                <span style={{ flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 11px', borderRadius: 999, background: sev.bg, border: `1px solid ${sev.border}`, fontSize: 12, fontWeight: 600, color: sev.color }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: sev.color }} />
                  {p.severityLabel}
                </span>
                <span style={{ flex: '0 0 auto', display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--vd-link)', fontWeight: 600, fontSize: 13, minWidth: 96, justifyContent: 'flex-end' }}>
                  {p.action}
                  <IconChevronRight size={15} />
                </span>
              </button>
            );
          })}
          <div style={{ padding: '14px 20px' }}>
            <a href="#" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600 }}>
              View all priorities
              <IconChevronRight size={15} />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

