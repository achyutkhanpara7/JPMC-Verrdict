import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { LifecycleTab } from '../../types';
import { getParam, writeParams } from '../../lib/url';
import { EolStatusTab } from './EolStatusTab';
import { MilestoneMatrixTab } from './MilestoneMatrixTab';
import { AlertCenterTab } from './AlertCenterTab';
import { BundleReviewFlow } from './BundleReviewFlow';
import { AuditLedgerTab } from './AuditLedgerTab';
import { RankingRulesTab } from './RankingRulesTab';
import { RiskInvestigationDrawer } from './RiskInvestigationDrawer';
import { eolBanner, eolKpisPrimary, eolKpisMilestone, riskDevices } from './data';
import type { EolTone, MilestoneIcon } from './data';
import { LifecycleProvider, useLifecycle } from './LifecycleContext';
import { VerraAIButton } from '../../components/VerraAIButton';
import { IconAlertTriangle, IconBell, IconClock, IconShieldCheck, IconLayers, IconFileDoc } from '../../components/icons';

const TABS: { id: LifecycleTab; label: string; badgeKey?: 'activeAlerts' }[] = [
  { id: 'eol', label: 'EOL Status' },
  { id: 'matrix', label: 'Milestone matrix' },
  { id: 'alerts', label: 'Alert center', badgeKey: 'activeAlerts' },
  { id: 'rules', label: 'Ranking rules' },
  { id: 'audit', label: 'Audit ledger' },
];

const kpiTone: Record<EolTone, { bg: string; border: string; label: string; value: string }> = {
  neutral: { bg: '#fff', border: 'var(--vd-border)', label: 'var(--vd-text-label)', value: 'var(--vd-text-heading)' },
  red: { bg: 'var(--vd-red-bg)', border: 'var(--vd-red-border)', label: 'var(--vd-red-text)', value: 'var(--vd-red-text)' },
  amber: { bg: 'var(--vd-amber-bg)', border: 'var(--vd-amber-border)', label: 'var(--vd-amber-text)', value: 'var(--vd-text-heading)' },
};

// Map the module's tone vocabulary to the shared top-accent tones.
const accentByTone: Record<EolTone, string> = { neutral: 'info', red: 'critical', amber: 'warning' };

const prefersReducedMotion = typeof window !== 'undefined'
  && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function LifecyclePage() {
  return (
    <LifecycleProvider>
      <LifecycleModule />
    </LifecycleProvider>
  );
}

function LifecycleModule() {
  const initial = (getParam('ltab') as LifecycleTab) || 'eol';
  const [tab, setTab] = useState<LifecycleTab>(
    ['eol', 'matrix', 'alerts', 'rules', 'audit'].includes(initial) ? initial : 'eol',
  );
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [bannerReview, setBannerReview] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [chromeH, setChromeH] = useState(48);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);

  // Collapse the shared KPI header into a compact sticky summary once the full
  // header scrolls out of the main scroll container. A sentinel just below the
  // KPIs drives it, so the trigger tracks the real header height responsively.
  useEffect(() => {
    const root = document.getElementById('vd-main');
    const el = sentinelRef.current;
    if (!root || !el) return;
    const io = new IntersectionObserver(([e]) => setCollapsed(!e.isIntersecting), { root, threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Measure the sticky chrome (compact summary + tabs) so the tab filters and
  // table headers can pin flush beneath it. A ResizeObserver keeps the offset
  // correct through the collapse animation (measuring once on toggle would
  // capture the height before the summary finishes expanding → overlap).
  useEffect(() => {
    const el = chromeRef.current;
    if (!el) return;
    const update = () => setChromeH(el.offsetHeight);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function select(next: LifecycleTab) {
    writeParams({ p: 'lifecycle', ltab: next });
    setReviewing(null);
    setTab(next);
  }

  const investigate = riskDevices.find((d) => d.risk === 'Critical') ?? riskDevices[0];

  if (reviewing) {
    // Focused workflow — hide the shared header + FAB so nothing overlaps the
    // authorization panel's actions.
    return (
      <div style={{ animation: 'vdFadeIn .2s ease' }}>
        <BundleReviewFlow
          bundleId={reviewing}
          onBack={() => setReviewing(null)}
          onAuthorized={() => { setReviewing(null); setTab('audit'); }}
        />
      </div>
    );
  }

  const transition = prefersReducedMotion ? 'none' : 'max-height .24s ease, opacity .2s ease, padding .24s ease';

  return (
    <div style={{ animation: 'vdFadeIn .25s ease', ['--lc-sticky-top' as string]: `${chromeH}px` } as CSSProperties}>
      {/* ===== Shared lifecycle header (banner + KPIs) — above the tabs and
          consistent across every tab. Scrolls away; collapses to the sticky
          compact summary below. ===== */}
      <div>
        {/* Critical red lifecycle alert banner — semantic red kept, with a
            faint arc pattern + layered depth so it reads as the page's hero
            alert without becoming an overwhelming solid block. */}
        <div style={{ position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 16, padding: '15px 20px', borderRadius: 14, background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'460\' height=\'120\'%3E%3Cg fill=\'none\' stroke=\'%23ffffff\' stroke-opacity=\'0.10\'%3E%3Ccircle cx=\'404\' cy=\'12\' r=\'52\'/%3E%3Ccircle cx=\'404\' cy=\'12\' r=\'96\'/%3E%3Ccircle cx=\'404\' cy=\'12\' r=\'140\'/%3E%3C/g%3E%3C/svg%3E") right center no-repeat, linear-gradient(120deg,#C93A2C 0%,#A93226 58%,#8E2A1F 100%)', color: '#fff', flexWrap: 'wrap', boxShadow: '0 2px 10px rgba(120,24,18,0.22), 0 16px 34px rgba(120,24,18,0.22)', border: '1px solid rgba(255,255,255,0.14)' }} role="alert">
          <span style={{ flex: '0 0 auto', width: 38, height: 38, borderRadius: 11, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)' }}><IconAlertTriangle size={18} /></span>
          <div style={{ flex: '1 1 300px', minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.9 }}>Critical · 18-month EOL window reached</div>
            <div style={{ fontSize: 13.5, marginTop: 2 }}>{eolBanner.platform} · {eolBanner.serial} — {eolBanner.message}</div>
          </div>
          <button onClick={() => setBannerReview(true)} className="vd-btn" style={{ flex: '0 0 auto', background: '#fff', color: '#A93226', border: 'none', fontWeight: 600, fontSize: 13, padding: '9px 16px', borderRadius: 10, cursor: 'pointer' }}>Review alert</button>
        </div>

        {/* Primary lifecycle KPI cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 14, marginTop: 16 }}>
          {eolKpisPrimary.map((k) => {
            const t = kpiTone[k.tone];
            return (
              <div key={k.key} className="vd-kpi" data-accent={accentByTone[k.tone]} style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, padding: '18px 20px', boxShadow: 'var(--vd-shadow-card)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', color: t.label }}>{k.label}</span>
                  {k.tone === 'red' && <IconBell size={17} style={{ color: 'var(--vd-red)' }} />}
                </div>
                <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 34, color: t.value, lineHeight: 1.1, marginTop: 6 }}>{k.value}</div>
                <div style={{ fontSize: 12.5, color: k.tone === 'neutral' ? 'var(--vd-text-muted)' : t.label, marginTop: 4, opacity: k.tone === 'neutral' ? 1 : 0.9 }}>{k.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Secondary lifecycle KPI cards — borderless, with a soft accent
            corner wash + faint watermark for depth (no left rule). */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginTop: 14 }}>
          {eolKpisMilestone.map((k) => (
            <div key={k.key} className="vd-kpi" style={{ position: 'relative', overflow: 'hidden', background: '#fff', borderRadius: 16, padding: '16px 18px', boxShadow: 'var(--vd-shadow-card)', display: 'flex', alignItems: 'center', gap: 14 }}>
              {/* soft accent wash in the top-right corner */}
              <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `radial-gradient(150px 96px at 100% 0%, ${k.accentBg} 0%, transparent 72%)`, pointerEvents: 'none' }} />
              {/* faint oversized milestone watermark */}
              <span aria-hidden="true" style={{ position: 'absolute', right: -10, bottom: -16, color: k.accent, opacity: 0.08, transform: 'scale(2.5)', transformOrigin: 'bottom right', pointerEvents: 'none' }}>{milestoneIcon(k.icon)}</span>
              <span style={{ position: 'relative', zIndex: 1, flex: '0 0 auto', width: 48, height: 48, borderRadius: 14, background: k.accentBg, color: k.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--vd-inner-highlight), inset 0 0 0 1px rgba(255,255,255,0.5)' }}>
                {milestoneIcon(k.icon)}
              </span>
              <div style={{ position: 'relative', zIndex: 1, minWidth: 0 }} title={k.label}>
                <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: k.accent, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.short}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 1 }}>
                  <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 30, color: 'var(--vd-text-heading)', lineHeight: 1.05 }}>{k.value}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vd-text-muted)' }}>Alerts</span>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--vd-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>{fullName(k.label)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sentinel — collapse once the full header has scrolled past. */}
      <div ref={sentinelRef} style={{ height: 1 }} aria-hidden="true" />

      {/* ===== Sticky chrome: compact summary (when collapsed) + tabs. The
          upward solid box-shadow masks the scroll container's top padding so
          scrolling content never peeks above the pinned bar. ===== */}
      <div
        ref={chromeRef}
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'var(--vd-app-bg)',
          marginTop: 18,
          // When pinned, mask the scroll-container's top padding with a solid
          // app-bg block (no visible drop shadow — flat look).
          boxShadow: collapsed ? '0 -26px 0 0 var(--vd-app-bg)' : 'none',
        }}
      >
        {/* Compact summary row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
            overflow: 'hidden',
            maxHeight: collapsed ? 44 : 0,
            opacity: collapsed ? 1 : 0,
            padding: collapsed ? '4px 0 10px' : 0,
            transition,
          }}
          aria-hidden={!collapsed}
        >
          <span style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>Lifecycle Alerts</span>
          <CompactStat value={String(eolKpisPrimary[0].value)} label="Active" />
          <CompactStat value={String(eolKpisPrimary[1].value)} label="Breached" dot="var(--vd-red)" severity="Critical" />
          <CompactStat value={String(eolKpisPrimary[2].value)} label="Advance notices" dot="var(--vd-amber-text)" severity="Warning" />
        </div>

        {/* Tab navigation */}
        <div style={{ display: 'flex', gap: 2, borderBottom: '1px solid var(--ai-border)', flexWrap: 'wrap', overflowX: 'auto' }} role="tablist" aria-label="Lifecycle module">
          {TABS.map((t) => (
            <TabButton key={t.id} t={t} active={tab === t.id} onSelect={() => select(t.id)} />
          ))}
        </div>
      </div>

      {/* ===== Tab-specific filters + content (the only part that changes) ===== */}
      <div style={{ marginTop: 18 }}>
        {tab === 'eol' && <EolStatusTab onReviewBundle={() => setReviewing('b1')} />}
        {tab === 'matrix' && <MilestoneMatrixTab onReviewBundle={() => setReviewing('b1')} />}
        {tab === 'alerts' && <AlertCenterTab onReviewBundle={(id) => setReviewing(id)} />}
        {tab === 'rules' && <RankingRulesTab />}
        {tab === 'audit' && <AuditLedgerTab />}
      </div>

      {bannerReview && (
        <RiskInvestigationDrawer
          device={investigate}
          onClose={() => setBannerReview(false)}
          onCreateRemediation={() => { setBannerReview(false); setReviewing('b1'); }}
        />
      )}

      <VerraAIButton />
    </div>
  );
}

function fullName(label: string): string {
  const m = label.match(/\(([^)]+)\)/);
  if (m) return m[1];
  if (label === 'N/N-1') return 'Versions behind';
  if (label === 'Advisory') return 'Security advisory';
  return label;
}

function milestoneIcon(icon: MilestoneIcon) {
  switch (icon) {
    case 'clock': return <IconClock size={20} />;
    case 'shield': return <IconShieldCheck size={20} />;
    case 'alert': return <IconAlertTriangle size={20} />;
    case 'layers': return <IconLayers size={20} />;
    case 'bell': return <IconBell size={20} />;
    case 'doc': return <IconFileDoc size={20} />;
  }
}

function CompactStat({ value, label, dot, severity }: { value: string; label: string; dot?: string; severity?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--vd-text-secondary)', whiteSpace: 'nowrap' }}>
      <span aria-hidden="true" style={{ width: 1, height: 16, background: 'var(--ai-border-3)' }} />
      {dot && <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: dot }} />}
      <b style={{ color: 'var(--vd-text-heading)', fontWeight: 700 }}>{value}</b>
      {label}
      {severity && <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: dot }}>· {severity}</span>}
    </span>
  );
}

function TabButton({ t, active, onSelect }: { t: { id: LifecycleTab; label: string; badgeKey?: 'activeAlerts' }; active: boolean; onSelect: () => void }) {
  const { activeAlerts } = useLifecycle();
  const badge = t.badgeKey === 'activeAlerts' ? String(activeAlerts) : undefined;
  return (
    <button role="tab" aria-selected={active} className={`vd-tab${active ? ' active' : ''}`} onClick={onSelect}>
      {t.label}
      {badge && (
        <span style={{ background: active ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'var(--vd-app-bg)', color: active ? 'var(--vd-primary)' : 'var(--ai-text-muted)', fontWeight: 700, fontSize: 11, padding: '2px 8px', borderRadius: 999 }}>{badge}</span>
      )}
    </button>
  );
}
