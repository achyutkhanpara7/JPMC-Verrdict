import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { RiskDevice } from './data';
import { Drawer } from '../../components/Drawer';
import { Menu } from '../../components/Menu';
import { useLifecycle } from './LifecycleContext';
import { SevBadge, Chip } from './bits';
import {
  IconX, IconPulse, IconClock, IconNetwork, IconShieldCheck, IconCircleCheck,
  IconAlertTriangle, IconSparkle, IconMapPin, IconMoreVertical, IconDownload,
  IconUser, IconGauge, IconBell,
} from '../../components/icons';

type Tab = 'summary' | 'deps' | 'evidence';
const TAB_ORDER: Tab[] = ['summary', 'deps', 'evidence'];

interface Props {
  device: RiskDevice;
  onClose: () => void;
  /** Open the remediation bundle flow for this device. */
  onCreateRemediation: () => void;
}

const milestones = [
  { label: 'Manufactured', state: 'done' },
  { label: 'Active', state: 'done' },
  { label: 'End of Sale', state: 'done' },
  { label: 'End of Support', state: 'warn' },
  { label: 'End of Life', state: 'todo' },
] as const;

const CHECKLIST = ['Owner notified', 'Impact reviewed', 'Maintenance window confirmed', 'Ticket created'];

export function RiskInvestigationDrawer({ device: d, onClose, onCreateRemediation }: Props) {
  const lc = useLifecycle();
  const [tab, setTab] = useState<Tab>('summary');
  const [checks, setChecks] = useState<boolean[]>([true, false, false, false]);
  const [acking, setAcking] = useState(false);
  const [creating, setCreating] = useState(false);
  const tablistRef = useRef<HTMLDivElement>(null);
  const acknowledged = lc.isAcknowledged(d.id);

  async function handleAck() {
    if (acknowledged || acking) return;
    setAcking(true);
    try {
      await lc.acknowledge(d.id, d.host);
    } finally {
      setAcking(false);
    }
  }

  async function handleCreate() {
    if (creating) return;
    setCreating(true);
    try {
      await lc.createRemediation([d.id], d.host);
      onCreateRemediation();
    } finally {
      setCreating(false);
    }
  }

  function onTablistKey(e: React.KeyboardEvent) {
    const i = TAB_ORDER.indexOf(tab);
    let next = i;
    if (e.key === 'ArrowRight') next = (i + 1) % TAB_ORDER.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TAB_ORDER.length - 1;
    else return;
    e.preventDefault();
    setTab(TAB_ORDER[next]);
    (tablistRef.current?.children[next] as HTMLElement | undefined)?.focus();
  }

  return (
    <Drawer labelledBy="lc-drawer-title" onClose={onClose} width="min(480px,96vw)">
      {/* Header */}
      <div style={{ padding: '18px 22px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-secondary)' }}>Lifecycle risk investigation</span>
          <button aria-label="Close investigation" onClick={onClose} className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconX size={15} />
          </button>
        </div>
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <SevBadge level={d.risk} />
          {acknowledged && <Chip tone="green"><IconCircleCheck size={12} /> Acknowledged</Chip>}
        </div>
        <h2 id="lc-drawer-title" style={{ margin: '10px 0 0', fontFamily: 'Outfit', fontWeight: 700, fontSize: 22, color: 'var(--vd-text-heading)' }}>{d.host}</h2>
        <div style={{ fontSize: 13.5, color: 'var(--vd-text-secondary)', marginTop: 4 }}>{d.model}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--vd-text-muted)', marginTop: 3 }}>
          <IconMapPin size={13} /> {d.location} · {d.environment}
        </div>

        {/* Verdict */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, padding: '12px 14px', border: '1px solid var(--ai-border-2)', borderRadius: 12 }}>
          <span style={{ flex: '0 0 auto', width: 38, height: 38, borderRadius: 10, background: 'var(--vd-red-bg)', color: 'var(--vd-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconSparkle size={18} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)' }}>Verdict</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{d.verdict}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)' }}>AI confidence</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--vd-primary)' }}>{d.aiConfidence}%</div>
          </div>
        </div>

        {/* Tabs */}
        <div ref={tablistRef} onKeyDown={onTablistKey} style={{ display: 'flex', gap: 4, marginTop: 14, borderBottom: '1px solid var(--ai-border)' }} role="tablist" aria-label="Investigation detail">
          <DrawerTab id="summary" active={tab === 'summary'} onClick={setTab}>Summary</DrawerTab>
          <DrawerTab id="deps" active={tab === 'deps'} onClick={setTab}>Dependencies <Count>{d.dependencies}</Count></DrawerTab>
          <DrawerTab id="evidence" active={tab === 'evidence'} onClick={setTab}>Evidence <Count>6</Count></DrawerTab>
        </div>
      </div>

      {/* Body */}
      <div className="vd-scroll" style={{ flex: '1 1 auto', overflowY: 'auto', padding: 22 }}>
        <div role="tabpanel" id={`lc-panel-${tab}`} aria-labelledby={`lc-tab-${tab}`}>
          {tab === 'summary' && <Summary d={d} checks={checks} setChecks={setChecks} />}
          {tab === 'deps' && <DepsTab d={d} />}
          {tab === 'evidence' && <EvidenceTab />}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '14px 22px', borderTop: '1px solid var(--ai-border-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={handleAck} disabled={acknowledged || acking} className="vd-btn vd-btn-outline" style={{ padding: '10px 16px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 7 }}>
            {acking ? <Spinner /> : acknowledged ? <IconCircleCheck size={15} style={{ color: 'var(--vd-green)' }} /> : null}
            {acknowledged ? 'Acknowledged' : acking ? 'Acknowledging…' : 'Acknowledge'}
          </button>
          <button onClick={handleCreate} disabled={creating} className="vd-btn vd-btn-primary" style={{ padding: '10px 16px', borderRadius: 11, fontSize: 13.5, boxShadow: 'var(--vd-shadow-primary-btn)', display: 'flex', alignItems: 'center', gap: 7 }}>
            {creating && <Spinner light />}
            {creating ? 'Creating…' : 'Create remediation'}
          </button>
          <Menu
            ariaLabel="More actions"
            trigger={({ toggle, ref, open }) => (
              <button ref={ref} onClick={toggle} aria-haspopup="menu" aria-expanded={open} className="vd-btn vd-btn-outline" style={{ marginLeft: 'auto', padding: '10px 12px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                <IconMoreVertical size={15} /> More
              </button>
            )}
            items={[
              { label: 'Assign owner', icon: <IconUser size={15} />, onSelect: () => lc.pushToast('Assign owner — opening picker', 'info') },
              { label: 'Change severity', icon: <IconGauge size={15} />, onSelect: () => lc.pushToast('Change severity — opening picker', 'info') },
              { label: 'Add note', icon: <IconShieldCheck size={15} />, onSelect: () => lc.pushToast('Add note — opening editor', 'info') },
              { label: 'Export evidence', icon: <IconDownload size={15} />, onSelect: () => { lc.pushAudit('Evidence exported', `${d.host} evidence package exported`); lc.pushToast('Evidence package exported', 'success'); } },
              { label: 'Suppress alert', icon: <IconBell size={15} />, danger: true, onSelect: () => { lc.pushAudit('Alert suppressed', `${d.host} suppressed for 30 days`); lc.pushToast(`${d.host} suppressed for 30 days`, 'info'); } },
            ]}
          />
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--vd-text-faint)', marginTop: 10 }}>Do not immediately generate Jira without review.</div>
      </div>
    </Drawer>
  );
}

function Summary({ d, checks, setChecks }: { d: RiskDevice; checks: boolean[]; setChecks: (fn: (c: boolean[]) => boolean[]) => void }) {
  return (
    <>
      <SectionLabel>Why it fired</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 10 }}>
        <WhyTile icon={<IconPulse size={15} />} tone="Critical" value={d.packetLoss} label="Packet loss" sub="in 24h" />
        <WhyTile icon={<IconClock size={15} />} tone="High" value={d.supportEnds} label="Vendor support ends in" />
        <WhyTile icon={<IconNetwork size={15} />} tone="High" value={String(d.dependencies)} label="Downstream devices" />
        <WhyTile icon={<IconAlertTriangle size={15} />} tone="Critical" value={String(d.criticalServices)} label="Critical services" />
      </div>

      <SectionLabel style={{ marginTop: 22 }}>Lifecycle status</SectionLabel>
      <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', margin: '4px 0 12px' }}>{d.lifecycle} · {d.lifecycleMeta}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {milestones.map((m) => (
          <div key={m.label} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ height: 4, borderRadius: 2, margin: '0 2px', background: m.state === 'done' ? 'var(--vd-green)' : m.state === 'warn' ? 'var(--vd-orange)' : 'var(--ai-border-3)' }} />
            <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center' }}>
              {m.state === 'done' ? <IconCircleCheck size={15} style={{ color: 'var(--vd-green)' }} />
                : m.state === 'warn' ? <IconAlertTriangle size={15} style={{ color: 'var(--vd-orange)' }} />
                : <span style={{ width: 13, height: 13, borderRadius: '50%', border: '2px solid var(--ai-border-3)', display: 'inline-block' }} />}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--vd-text-muted)', marginTop: 5, lineHeight: 1.3 }}>{m.label}</div>
          </div>
        ))}
      </div>

      <SectionLabel style={{ marginTop: 22 }}>Source confidence</SectionLabel>
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        <SourceChip title="Splunk live" sub="Real-time metrics" />
        <SourceChip title="Cisco EoX" sub="Verified" />
        <SourceChip title="CMDB" sub="Updated 8m ago" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 22 }}>
        <div>
          <SectionLabel>Ownership</SectionLabel>
          <Meta k="Team" v={d.owner} icon={<IconNetwork size={13} />} />
          <Meta k="Owner" v="Sarah M." icon={<IconShieldCheck size={13} />} />
          <Meta k="Maintenance window" v="Jul 18 · 1–3 AM CT" icon={<IconClock size={13} />} />
        </div>
        <div>
          <SectionLabel>Governance checklist</SectionLabel>
          {CHECKLIST.map((label, i) => (
            <label key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={checks[i]}
                onChange={() => setChecks((c) => c.map((v, j) => (j === i ? !v : v)))}
                style={{ accentColor: 'var(--vd-primary)', marginTop: 1, width: 15, height: 15, flex: '0 0 auto' }}
              />
              <span style={{ fontSize: 12.5, color: checks[i] ? 'var(--vd-text-body)' : 'var(--vd-text-muted)' }}>{label}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

function DepsTab({ d }: { d: RiskDevice }) {
  const deps = [
    { name: 'dist-agg-nyc-1', role: 'Distribution uplink', crit: true },
    { name: 'svc-payments-api', role: 'Critical service', crit: true },
    { name: 'access-nyc-fl3', role: 'Access layer', crit: false },
    { name: 'mon-collector-02', role: 'Telemetry collector', crit: false },
  ];
  return (
    <>
      <SectionLabel>Downstream dependencies ({d.dependencies})</SectionLabel>
      <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', margin: '4px 0 12px' }}>Blast radius if this device fails during the maintenance window.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {deps.map((x) => (
          <div key={x.name} style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid var(--ai-border-2)', borderRadius: 11, padding: '11px 13px' }}>
            <span style={{ flex: '0 0 auto', width: 30, height: 30, borderRadius: 8, background: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconNetwork size={15} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{x.name}</div>
              <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)' }}>{x.role}</div>
            </div>
            {x.crit && <Chip tone="blue">Critical</Chip>}
          </div>
        ))}
        <div style={{ fontSize: 12, color: 'var(--vd-text-faint)', textAlign: 'center', padding: '6px 0' }}>+ {Math.max(0, d.dependencies - deps.length)} more downstream devices</div>
      </div>
    </>
  );
}

function EvidenceTab() {
  const items = [
    { t: 'Running config snapshot', s: 'Captured 8m ago · SHA verified' },
    { t: 'Cisco EoX record', s: 'Vendor-verified milestone dates' },
    { t: 'Splunk telemetry export', s: 'Packet-loss series, 24h' },
    { t: 'CMDB ownership record', s: 'Team + maintenance window' },
    { t: 'Prior change history', s: '3 related changes, 12 months' },
    { t: 'Risk scoring rationale', s: 'Verra model inputs + weights' },
  ];
  return (
    <>
      <SectionLabel>Evidence package (6 items verified)</SectionLabel>
      <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', margin: '4px 0 12px' }}>Audit-ready proofs attached to any remediation created from this device.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((x) => (
          <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid var(--ai-border-2)', borderRadius: 11, padding: '11px 13px' }}>
            <IconCircleCheck size={16} style={{ color: 'var(--vd-green)', flex: '0 0 auto' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{x.t}</div>
              <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)' }}>{x.s}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function DrawerTab({ id, active, onClick, children }: { id: Tab; active: boolean; onClick: (t: Tab) => void; children: ReactNode }) {
  return (
    <button
      role="tab"
      id={`lc-tab-${id}`}
      aria-selected={active}
      aria-controls={`lc-panel-${id}`}
      tabIndex={active ? 0 : -1}
      onClick={() => onClick(id)}
      className="vd-btn"
      style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', borderBottom: `2px solid ${active ? 'var(--vd-primary)' : 'transparent'}`, color: active ? 'var(--vd-primary)' : 'var(--vd-text-muted)', fontWeight: 600, fontSize: 13.5, padding: '10px 8px', cursor: 'pointer' }}
    >
      {children}
    </button>
  );
}

function Count({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 11, fontWeight: 700, background: 'var(--vd-app-bg)', color: 'var(--vd-text-muted)', padding: '1px 7px', borderRadius: 999 }}>{children}</span>;
}

function SectionLabel({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-heading)', ...style }}>{children}</div>;
}

function WhyTile({ icon, tone, value, label, sub }: { icon: ReactNode; tone: 'Critical' | 'High'; value: string; label: string; sub?: string }) {
  const color = tone === 'Critical' ? 'var(--vd-red)' : 'var(--vd-orange)';
  return (
    <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 11, padding: 11 }}>
      <span style={{ color }}>{icon}</span>
      <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 17, color: 'var(--vd-text-heading)', marginTop: 6 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: 'var(--vd-text-muted)', marginTop: 2, lineHeight: 1.3 }}>{label}</div>
      {sub && <div style={{ fontSize: 10.5, color: 'var(--vd-text-faint)' }}>{sub}</div>}
    </div>
  );
}

function SourceChip({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ flex: '1 1 120px', border: '1px solid var(--ai-border-2)', borderRadius: 10, padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
      <IconCircleCheck size={15} style={{ color: 'var(--vd-green)', flex: '0 0 auto' }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{title}</div>
        <div style={{ fontSize: 11, color: 'var(--vd-text-muted)' }}>{sub}</div>
      </div>
    </div>
  );
}

function Meta({ k, v, icon }: { k: string; v: string; icon: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
      <span style={{ color: 'var(--vd-text-faint)', flex: '0 0 auto' }}>{icon}</span>
      <div>
        <div style={{ fontSize: 11, color: 'var(--vd-text-muted)' }}>{k}</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--vd-text-body)' }}>{v}</div>
      </div>
    </div>
  );
}

function Spinner({ light }: { light?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: 13, height: 13, borderRadius: '50%', border: `2px solid ${light ? 'rgba(255,255,255,0.45)' : 'var(--ai-border-3)'}`, borderTopColor: light ? '#fff' : 'var(--vd-primary)', display: 'inline-block', animation: 'vdSpin .7s linear infinite' }}
    />
  );
}
