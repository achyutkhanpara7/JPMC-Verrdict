import type { CSSProperties, ComponentType } from 'react';
import type { Page } from '../types';
import {
  IconOverview,
  IconAssets,
  IconLifecycleAlerts,
  IconChangeAssurance,
  IconTrendAnalysis,
  IconChevronLeft,
} from './icons';

interface SidebarProps {
  page: Page;
  collapsed: boolean;
  onNavigate: (page: Page, opts?: { ltab?: string }) => void;
  onToggleCollapse: () => void;
}

interface NavItem {
  label: string;
  Icon: ComponentType<{ size?: number; style?: CSSProperties }>;
  /** Target page, or null for a not-yet-wired (inert) destination. */
  page: Page | null;
  badge?: string;
}
interface NavSection {
  title: string;
  items: NavItem[];
}

const SECTIONS: NavSection[] = [
  { title: 'Overview', items: [{ label: 'Overview', Icon: IconOverview, page: 'overview' }] },
  {
    title: 'Intelligence',
    items: [
      { label: 'Asset Intelligence', Icon: IconAssets, page: 'assets', badge: '474' },
      { label: 'Lifecycle Alerts', Icon: IconLifecycleAlerts, page: 'lifecycle', badge: '339' },
    ],
  },
  {
    title: 'Assurance',
    items: [
      { label: 'Change Assurance', Icon: IconChangeAssurance, page: 'change' },
      { label: 'Trend Analysis', Icon: IconTrendAnalysis, page: 'trend' },
    ],
  },
];

export function Sidebar({ page, collapsed, onNavigate, onToggleCollapse }: SidebarProps) {
  const brandTextStyle: CSSProperties = collapsed ? { display: 'none' } : { display: 'block' };

  return (
    <aside
      style={{
        flex: '0 0 auto',
        width: collapsed ? 'var(--vd-sidebar-w-collapsed)' : 'var(--vd-sidebar-w-expanded)',
        background: 'var(--vd-sidebar-grad)',
        display: 'flex',
        flexDirection: 'column',
        color: '#fff',
        overflow: 'hidden',
        transition: 'width .22s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '22px 22px 20px' }}>
        <div
          style={{
            flex: '0 0 auto',
            width: 42,
            height: 42,
            borderRadius: 13,
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--vd-shadow-logo)',
          }}
        >
          <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 22, color: 'var(--vd-brand-mark)' }}>V</span>
        </div>
        <div style={brandTextStyle}>
          <div style={{ fontFamily: 'Outfit', fontWeight: 700, letterSpacing: 1.5, fontSize: 18, lineHeight: 1 }}>VERRDICT</div>
          <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.72)', marginTop: 3, letterSpacing: 0.2 }}>Network Governance</div>
        </div>
      </div>

      <nav style={{ flex: '1 1 auto', padding: '4px 14px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {SECTIONS.map((section) => (
          <div key={section.title} style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 12 }}>
            {collapsed ? (
              <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '4px 6px' }} />
            ) : (
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', padding: '4px 14px 4px' }}>
                {section.title}
              </div>
            )}
            {section.items.map((item) => {
              const active = item.page != null && item.page === page;
              const inert = item.page == null;
              return (
                <button
                  key={item.label}
                  className={`vd-nav${active ? ' active' : ''}${inert ? ' static' : ''}`}
                  onClick={inert ? undefined : () => onNavigate(item.page as Page)}
                  tabIndex={inert ? -1 : undefined}
                  aria-disabled={inert || undefined}
                  aria-current={active ? 'page' : undefined}
                  style={{ ...navBtnStyle, gap: 10 }}
                >
                  <item.Icon style={{ flex: '0 0 auto' }} />
                  <span style={{ ...brandTextStyle, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 13.5, flex: '1 1 auto', minWidth: 0 }}>{item.label}</span>
                  {item.badge && (
                    <span
                      style={{
                        display: collapsed ? 'none' : 'inline-block',
                        flex: '0 0 auto',
                        background: active ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'rgba(255,255,255,0.16)',
                        color: active ? 'var(--vd-primary)' : '#fff',
                        fontWeight: 700,
                        fontSize: 11,
                        padding: '2px 7px',
                        borderRadius: 999,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <button
        className="vd-nav"
        onClick={onToggleCollapse}
        style={{
          margin: '8px 14px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '11px 14px',
          border: 'none',
          borderTop: '1px solid rgba(255,255,255,0.14)',
          borderRadius: 0,
          fontWeight: 500,
          fontSize: 14,
          textAlign: 'left',
        }}
      >
        <IconChevronLeft style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform .2s' }} />
        <span style={brandTextStyle}>Collapse</span>
      </button>
    </aside>
  );
}

const navBtnStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 13,
  padding: '10px 14px',
  border: 'none',
  borderRadius: 12,
  fontSize: 14.5,
  cursor: 'pointer',
  textAlign: 'left',
  width: '100%',
  minWidth: 0,
};
