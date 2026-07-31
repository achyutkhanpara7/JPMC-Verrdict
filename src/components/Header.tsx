import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Page } from '../types';
import {
  IconOverview, IconAssets, IconChangeAssurance, IconLifecycleAlerts, IconTrendAnalysis,
  IconBell, IconUser, IconSettings, IconSliders, IconInfo,
} from './icons';

interface HeaderProps {
  page: Page;
  onSignOut?: () => void;
}

const TITLES: Record<Page, string> = {
  overview: 'Overview',
  assets: 'Asset Intelligence',
  change: 'Change Assurance',
  lifecycle: 'Lifecycle Alerts',
  trend: 'Trend Analysis',
};

const SUBTITLES: Record<Page, string> = {
  overview: 'Network Estate · 474 Assets · Updated 2 min ago',
  assets: 'Network Governance · 474 Assets · Updated 2 min ago',
  change: 'ServiceNow · 501 change records · Updated 2 min ago',
  lifecycle: 'Lifecycle & Failure Management · 339 active alerts · Updated 2 min ago',
  trend: 'Assurance analytics · 501 change records · Updated 2 min ago',
};

export function Header({ page, onSignOut }: HeaderProps) {
  const title = TITLES[page];
  const subtitle = SUBTITLES[page];

  return (
    <header
      style={{
        flex: '0 0 auto',
        background: '#fff',
        borderBottom: '1px solid var(--vd-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '11px 24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
        <div
          style={{
            flex: '0 0 auto',
            width: 42,
            height: 42,
            borderRadius: 12,
            background: 'var(--vd-blue-tint-bg, #EAF1F7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--vd-brand-mark)',
          }}
        >
          {page === 'assets' ? <IconAssets size={20} /> : page === 'change' ? <IconChangeAssurance size={20} /> : page === 'lifecycle' ? <IconLifecycleAlerts size={20} /> : page === 'trend' ? <IconTrendAnalysis size={20} /> : <IconOverview size={20} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 18, color: 'var(--vd-text-heading)', lineHeight: 1.1 }}>
            {title}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--vd-text-secondary)', marginTop: 2 }}>{subtitle}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button aria-label="Notifications" className="vd-btn vd-btn-icon" style={{ position: 'relative', width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconBell />
          <span style={{ position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: '50%', background: 'var(--vd-notif-dot)', border: '1.5px solid #fff' }} />
        </button>
        <div style={{ width: 1, height: 30, background: 'var(--vd-border-header)' }} />
        <ProfileMenu name="Achyut Khanpara" role="Platform Admin" email="achyut.k@worldlink-us.com" initials="AK" onSignOut={onSignOut} />
      </div>
    </header>
  );
}

interface ProfileItem {
  key: string;
  label: string;
  icon: ReactNode;
  danger?: boolean;
}

function LogoutIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

const PROFILE_ITEMS: ProfileItem[] = [
  { key: 'profile', label: 'View profile', icon: <IconUser size={16} /> },
  { key: 'settings', label: 'Account settings', icon: <IconSettings size={16} /> },
  { key: 'prefs', label: 'Preferences', icon: <IconSliders size={16} /> },
  { key: 'help', label: 'Help & support', icon: <IconInfo size={16} /> },
  { key: 'logout', label: 'Log out', icon: <LogoutIcon size={16} />, danger: true },
];

/**
 * Accessible account dropdown. Portalled so it never clips; supports
 * outside-click + Esc dismissal, arrow-key navigation, and focus return to
 * the trigger. Reuses the app's menu styling tokens.
 */
function ProfileMenu({ name, role, email, initials, onSignOut }: { name: string; role: string; email: string; initials: string; onSignOut?: () => void }) {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<{ right: number; top: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setRect({ right: Math.max(12, window.innerWidth - r.right), top: r.bottom + 8 });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const onScroll = () => place();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open, place]);

  // Focus the first item when the menu opens.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  function close() {
    setOpen(false);
    btnRef.current?.focus();
  }

  function onMenuKey(e: React.KeyboardEvent) {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(idx + 1, items.length - 1)]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(idx - 1, 0)]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
  }

  function select(key: string) {
    close();
    // Only Log out is wired to real behavior; the rest are placeholders.
    if (key === 'logout') onSignOut?.();
  }

  return (
    <>
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className="vd-btn vd-btn-ghost"
        style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '6px 10px 6px 6px', borderRadius: 12, background: open ? '#F4F8FC' : undefined }}
      >
        <span
          style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            background: 'var(--vd-avatar-grad)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {initials}
        </span>
        <span style={{ textAlign: 'left', lineHeight: 1.2 }}>
          <span style={{ display: 'block', fontWeight: 600, fontSize: 14, color: 'var(--vd-text-heading)' }}>{name}</span>
          <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-secondary)' }}>{role}</span>
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6E7681" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .18s ease' }} aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && rect && createPortal(
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKey}
          style={{
            position: 'fixed',
            top: rect.top,
            right: rect.right,
            width: 268,
            background: '#fff',
            border: '1px solid var(--vd-border-strong)',
            borderRadius: 14,
            boxShadow: 'var(--vd-shadow-lift)',
            zIndex: 2100,
            overflow: 'hidden',
            animation: 'vdMenuIn .14s cubic-bezier(.22,1,.36,1)',
          }}
        >
          {/* Header — identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--ai-border-2)' }}>
            <span style={{ flex: '0 0 auto', width: 40, height: 40, borderRadius: 11, background: 'var(--vd-avatar-grad)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 14.5 }}>{initials}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
              <div style={{ fontSize: 12, color: 'var(--vd-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</div>
              <span style={{ display: 'inline-block', marginTop: 5, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '2px 8px', borderRadius: 999 }}>{role}</span>
            </div>
          </div>

          {/* Items */}
          <div style={{ padding: 6 }}>
            {PROFILE_ITEMS.map((it) => (
              <div key={it.key}>
                {it.danger && <div style={{ height: 1, background: 'var(--ai-border-2)', margin: '6px 8px' }} />}
                <ProfileMenuItem item={it} onSelect={() => select(it.key)} />
              </div>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function ProfileMenuItem({ item, onSelect }: { item: ProfileItem; onSelect: () => void }) {
  const [hover, setHover] = useState(false);
  const danger = item.danger;
  const bg = hover ? (danger ? 'var(--vd-red-bg)' : '#F4F8FC') : 'transparent';
  const color = danger ? 'var(--vd-red-text)' : 'var(--ai-text-body)';
  return (
    <button
      role="menuitem"
      onClick={onSelect}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="vd-btn"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        width: '100%',
        textAlign: 'left',
        padding: '9px 11px',
        borderRadius: 9,
        border: 'none',
        background: bg,
        color,
        fontSize: 13.5,
        fontWeight: 500,
        cursor: 'pointer',
      }}
    >
      <span style={{ flex: '0 0 auto', display: 'flex', color: danger ? 'var(--vd-red)' : 'var(--vd-text-faint)' }}>{item.icon}</span>
      {item.label}
    </button>
  );
}
