import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { bundleReview, sevStyle } from './data';
import { SevBadge, Chip } from './bits';
import { Modal } from '../../components/Modal';
import { Select as VdSelect } from '../../components/Select';
import { useLifecycle } from './LifecycleContext';
import type { BundleDraftPayload } from './services';
import {
  IconChevronRight, IconCircleCheck, IconNetwork, IconBrackets, IconCalendar,
  IconSparkle, IconFileDoc, IconAlertTriangle,
} from '../../components/icons';

interface Props {
  bundleId: string;
  onBack: () => void;
  onAuthorized: () => void;
}

const STEPS = ['Select alerts', 'Review impact', 'Authorize', 'Track execution'];
type Stage = 'review' | 'authorized';

const OWNERS = ['Network Operations', 'Service Owner', 'Security Engineering', 'Field Services'];
const WINDOWS = ['Jul 18, 2025 · 1:00 AM – 3:00 AM CT', 'Jul 19, 2025 · 2:00 AM – 4:00 AM CT', 'Jul 25, 2025 · 1:00 AM – 3:00 AM CT'];
const PROJECTS = ['NG – Network Governance', 'INFRA – Infrastructure', 'SEC – Security Ops'];
const CHECK_LABELS = [
  'I have reviewed the affected devices',
  'I have reviewed the dependencies and services',
  'I have reviewed the impact and maintenance window',
  'I have reviewed the evidence package',
];

export function BundleReviewFlow({ bundleId, onBack, onAuthorized }: Props) {
  const b = bundleReview;
  const lc = useLifecycle();
  const draft = useMemo(() => lc.loadDraft(bundleId), [lc, bundleId]);

  const allHosts = b.affectedDevices.map((d) => d.host);
  const [selected, setSelected] = useState<Set<string>>(new Set(draft?.selectedDevices ?? allHosts));
  const [owner, setOwner] = useState(draft?.ticketOwner ?? OWNERS[0]);
  const [window, setWindow] = useState(draft?.maintenanceWindow ?? WINDOWS[0]);
  const [project, setProject] = useState(draft?.jiraProject ?? PROJECTS[0]);
  const [note, setNote] = useState(draft?.note ?? 'Approved remediation bundle for New York core switches.');
  const [checks, setChecks] = useState<boolean[]>(draft?.checks ?? [true, true, true, true]);

  const [stage, setStage] = useState<Stage>('review');
  const [confirming, setConfirming] = useState(false);
  const [authorizing, setAuthorizing] = useState(false);
  const [ticketKey, setTicketKey] = useState<string | null>(null);
  const [showCancel, setShowCancel] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(() => {
    const sel = b.affectedDevices.filter((d) => selected.has(d.host));
    return {
      devices: sel.length,
      downstream: sel.reduce((a, d) => a + d.deps, 0),
      criticalServices: sel.reduce((a, d) => a + d.criticalSvc, 0),
    };
  }, [selected, b.affectedDevices]);

  const allChecked = checks.every(Boolean);
  const canAuthorize = selected.size > 0 && allChecked && !!owner && !!window && !!project && stage === 'review';

  const dirty =
    selected.size !== allHosts.length ||
    note !== 'Approved remediation bundle for New York core switches.' ||
    checks.some((c) => !c) ||
    owner !== OWNERS[0] || window !== WINDOWS[0] || project !== PROJECTS[0];

  const payload: BundleDraftPayload = { selectedDevices: [...selected], ticketOwner: owner, maintenanceWindow: window, jiraProject: project, note, checks };

  function toggleDevice(host: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(host)) n.delete(host);
      else n.add(host);
      return n;
    });
  }
  function toggleAll() {
    setSelected((s) => (s.size === allHosts.length ? new Set() : new Set(allHosts)));
  }

  async function confirmAuthorize() {
    setAuthorizing(true);
    setError(null);
    try {
      const key = await lc.authorizeBundle({ bundleId, title: b.title, alerts: selected.size, jiraProject: project, payload });
      setTicketKey(key);
      setStage('authorized');
      setConfirming(false);
      setTimeout(() => onAuthorized(), 1600);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Authorization failed');
    } finally {
      setAuthorizing(false);
    }
  }

  async function handleSaveDraft() {
    await lc.saveDraft(bundleId, payload);
  }

  function handleCancel() {
    if (dirty && stage === 'review') setShowCancel(true);
    else onBack();
  }

  const stepState = (i: number): 'done' | 'active' | 'pending' => {
    if (stage === 'authorized') return i <= 2 ? 'done' : 'active';
    return i === 0 ? 'done' : i === 1 ? 'active' : 'pending';
  };

  return (
    <div style={{ animation: 'vdFadeIn .25s ease' }}>
      {/* breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--vd-text-muted)', padding: '2px 4px 16px' }}>
        <button onClick={handleCancel} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, fontSize: 13, color: 'var(--vd-text-secondary)', cursor: 'pointer', fontWeight: 500 }}>Lifecycle Alerts</button>
        <IconChevronRight size={13} />
        <span style={{ color: 'var(--vd-text-heading)', fontWeight: 600 }}>Review remediation bundle</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 16, alignItems: 'start' }}>
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* stepper */}
          <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: '18px 22px', display: 'flex', alignItems: 'center' }}>
            {STEPS.map((s, i) => {
              const state = stepState(i);
              return (
                <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i === STEPS.length - 1 ? '0 0 auto' : '1 1 auto' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 28, height: 28, borderRadius: '50%', flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: state === 'done' ? 'var(--vd-green)' : state === 'active' ? 'var(--vd-primary)' : '#EDF1F7', color: state === 'pending' ? '#8A94A6' : '#fff' }}>
                      {state === 'done' ? <IconCircleCheck size={16} /> : i + 1}
                    </span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: state === 'pending' ? 500 : 700, color: state === 'pending' ? '#8A94A6' : 'var(--vd-text-heading)' }}>{s}</div>
                      <div style={{ fontSize: 11.5, color: state === 'done' ? 'var(--vd-green-text)' : state === 'active' ? 'var(--vd-primary)' : 'var(--vd-text-faint)' }}>{state === 'done' ? 'Complete' : state === 'active' ? 'Active' : 'Pending'}</div>
                    </div>
                  </div>
                  {i !== STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: stepState(i + 1) !== 'pending' ? 'var(--vd-primary)' : 'var(--ai-border-3)', margin: '0 16px' }} />}
                </div>
              );
            })}
          </div>

          {/* bundle header */}
          <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ flex: '0 0 auto', width: 48, height: 48, borderRadius: 13, background: 'var(--vd-orange-bg)', color: 'var(--vd-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconBrackets size={22} /></span>
              <div>
                <h2 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, color: 'var(--vd-text-heading)' }}>{b.title}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 7, flexWrap: 'wrap' }}>
                  <Chip>{selected.size} alerts</Chip>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--vd-red-text)' }}><span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--vd-red)' }} />{b.impact}</span>
                  <Chip tone="blue"><IconSparkle size={12} /> AI suggested</Chip>
                </div>
              </div>
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-heading)', marginTop: 20 }}>Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginTop: 12 }}>
              <SummaryStat icon={<IconBrackets size={17} />} value={totals.devices} label="Devices" />
              <SummaryStat icon={<IconNetwork size={17} />} value={totals.downstream} label="Downstream dependencies" />
              <SummaryStat icon={<IconNetwork size={17} />} value={totals.criticalServices} label="Critical services" />
              <SummaryStat icon={<IconCalendar size={17} />} value={b.earliestMilestone} label="Earliest milestone" accent />
            </div>
          </div>

          {/* affected devices */}
          <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '18px 20px 12px', flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>Affected devices ({totals.devices} of {allHosts.length})</h3>
              {selected.size === 0 && <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vd-red-text)' }}>Select at least one device to authorize</span>}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: 640 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '34px 1.6fr 1.2fr 1.4fr 1fr 1fr', gap: 8, padding: '10px 20px', borderTop: '1px solid var(--ai-border-2)', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase' }}>
                  <span><input type="checkbox" checked={selected.size === allHosts.length} ref={(el) => { if (el) el.indeterminate = selected.size > 0 && selected.size < allHosts.length; }} onChange={toggleAll} aria-label="Select all devices" style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15 }} /></span>
                  <span>Device</span><span>Condition</span><span>Lifecycle</span><span>Dependencies</span><span>Source confidence</span>
                </div>
                {b.affectedDevices.map((d) => {
                  const sel = selected.has(d.host);
                  return (
                    <label key={d.host} style={{ display: 'grid', gridTemplateColumns: '34px 1.6fr 1.2fr 1.4fr 1fr 1fr', gap: 8, alignItems: 'center', padding: '13px 20px', borderBottom: '1px solid var(--ai-border-2)', cursor: 'pointer', background: sel ? '#fff' : 'var(--vd-app-bg)' }}>
                      <span><input type="checkbox" checked={sel} onChange={() => toggleDevice(d.host)} aria-label={`Select ${d.host}`} style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15 }} /></span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-primary)' }}>{d.host}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 600, color: sevStyle(d.condTone).color }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: sevStyle(d.condTone).color }} />{d.condition}
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: 12.5, color: 'var(--ai-text-body)' }}>{d.lifecycle}</span>
                        <span style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: sevStyle(d.condTone).color }}>{d.lifecycleDays}</span>
                      </span>
                      <span><SevBadge level={d.depTone} subtle /> <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', marginLeft: 4 }}>{d.deps}</span></span>
                      <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)' }}>{d.confidence}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* impact */}
          <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: 22 }}>
            <h3 style={{ margin: '0 0 16px', fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>Impact</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <ImpactItem icon={<IconNetwork size={16} />} bg="var(--vd-blue-tint-bg, #EAF1F7)" color="var(--vd-primary)" title="Dependency & service impact" lines={[`${totals.downstream} downstream dependencies`, `${totals.criticalServices} critical services`]} />
              <ImpactItem icon={<IconAlertTriangle size={16} />} bg="var(--vd-red-bg)" color="var(--vd-red)" title="Approvals required" lines={[`${b.approvals} approvals`, b.approvers]} />
              <ImpactItem icon={<IconCircleCheck size={16} />} bg="var(--vd-green-bg)" color="var(--vd-green)" title="Conflicting changes" lines={['None detected']} />
              <ImpactItem icon={<IconFileDoc size={16} />} bg="var(--vd-app-bg)" color="var(--vd-text-secondary)" title="Evidence package" lines={[`${b.evidenceItems} items verified`, 'Configs, support, lifecycle, risk']} />
              <ImpactItem icon={<IconCalendar size={16} />} bg="var(--vd-app-bg)" color="var(--vd-text-secondary)" title="Maintenance window" lines={[window]} />
            </div>
          </div>
        </div>

        {/* Authorization panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 0 }}>
          <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, boxShadow: 'var(--vd-shadow-card)', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <h3 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>Authorization</h3>
              {stage === 'authorized'
                ? <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vd-green-text)', background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)', padding: '3px 9px', borderRadius: 999 }}>Authorized</span>
                : <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vd-amber-text)', background: 'var(--vd-amber-bg)', border: '1px solid var(--vd-amber-border)', padding: '3px 9px', borderRadius: 999 }}>Human confirmation required</span>}
            </div>

            {stage === 'authorized' ? (
              <div style={{ marginTop: 16, textAlign: 'center', padding: '16px 8px' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--vd-green-bg)', color: 'var(--vd-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}><IconCircleCheck size={28} /></div>
                <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 17, color: 'var(--vd-text-heading)' }}>Bundle authorized</div>
                <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', marginTop: 6 }}>Jira ticket <b style={{ color: 'var(--vd-primary)' }}>{ticketKey}</b> created in {project}. 3 owners notified. Opening audit ledger…</div>
              </div>
            ) : (
              <>
                <Field label="Ticket owner"><VdSelect value={owner} onChange={setOwner} options={OWNERS} ariaLabel="Ticket owner" style={{ width: '100%', display: 'flex' }} /></Field>
                <Field label="Maintenance window"><VdSelect value={window} onChange={setWindow} options={WINDOWS} ariaLabel="Maintenance window" style={{ width: '100%', display: 'flex' }} /></Field>
                <Field label="Jira project"><VdSelect value={project} onChange={setProject} options={PROJECTS} ariaLabel="Jira project" style={{ width: '100%', display: 'flex' }} /></Field>
                <Field label="Decision note (optional)">
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} style={{ width: '100%', resize: 'vertical', border: '1px solid var(--ai-border-3)', borderRadius: 9, padding: '9px 12px', fontSize: 13, fontFamily: 'inherit', color: 'var(--ai-text-body)' }} />
                  <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--vd-text-faint)', marginTop: 3 }}>{note.length}/500</div>
                </Field>

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-heading)', marginTop: 8 }}>Review checklist</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {CHECK_LABELS.map((label, i) => (
                    <label key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 12.5, color: 'var(--vd-text-body)', cursor: 'pointer' }}>
                      <input type="checkbox" checked={checks[i]} onChange={() => setChecks((c) => c.map((v, j) => (j === i ? !v : v)))} style={{ accentColor: 'var(--vd-primary)', marginTop: 1, width: 15, height: 15 }} />
                      {label}
                    </label>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 9, marginTop: 14, padding: '11px 14px', background: 'var(--vd-amber-bg)', border: '1px solid var(--vd-amber-border)', borderRadius: 11 }}>
                  <IconAlertTriangle size={16} style={{ color: 'var(--vd-amber-text)', flex: '0 0 auto' }} />
                  <span style={{ fontSize: 12, color: 'var(--vd-amber-text)' }}>This creates one Jira ticket and notifies 3 owners.</span>
                </div>

                {!canAuthorize && (
                  <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)', marginTop: 10 }}>
                    {selected.size === 0 ? 'Select at least one device' : !allChecked ? 'Complete every review checklist item' : 'Choose ticket owner, window, and project'} to enable authorization.
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16 }}>
                  <button onClick={() => setConfirming(true)} disabled={!canAuthorize} className="vd-btn vd-btn-primary" style={{ flex: '1 1 auto', padding: '11px 16px', borderRadius: 11, fontSize: 13.5, opacity: canAuthorize ? 1 : 0.55, cursor: canAuthorize ? 'pointer' : 'not-allowed', boxShadow: 'var(--vd-shadow-primary-btn)' }}>Authorize {selected.size} alerts</button>
                  <button onClick={handleSaveDraft} className="vd-btn vd-btn-outline" style={{ padding: '11px 14px', borderRadius: 11, fontSize: 13.5 }}>Save draft</button>
                  <button onClick={handleCancel} className="vd-btn vd-btn-ghost" style={{ padding: '11px 12px', borderRadius: 11, fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation dialog */}
      {confirming && (
        <Modal labelledBy="confirm-title" onClose={() => !authorizing && setConfirming(false)} closeOnOverlay={!authorizing}>
          <div style={{ padding: 24 }}>
            <h3 id="confirm-title" style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 700, fontSize: 19, color: 'var(--vd-text-heading)' }}>Authorize remediation bundle?</h3>
            <p style={{ margin: '8px 0 16px', fontSize: 13.5, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>This is a governed action. Please confirm the details before Verra creates the Jira ticket.</p>
            <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 12, overflow: 'hidden' }}>
              <ConfirmRow k="Alerts to authorize" v={`${selected.size} alerts`} />
              <ConfirmRow k="Jira project" v={project} />
              <ConfirmRow k="Maintenance window" v={window} />
              <ConfirmRow k="Owners notified" v="Network Ops, Service Owner, Platform Admin (3)" last />
            </div>
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, padding: '10px 13px', background: 'var(--vd-red-bg)', border: '1px solid var(--vd-red-border)', borderRadius: 10, fontSize: 12.5, color: 'var(--vd-red-text)' }}>
                <IconAlertTriangle size={15} /> {error}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button onClick={() => setConfirming(false)} disabled={authorizing} className="vd-btn vd-btn-outline" style={{ padding: '10px 16px', borderRadius: 10, fontSize: 13.5 }}>Cancel</button>
              <button onClick={confirmAuthorize} disabled={authorizing} className="vd-btn vd-btn-primary" style={{ padding: '10px 18px', borderRadius: 10, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--vd-shadow-primary-btn)' }}>
                {authorizing && <span aria-hidden="true" style={{ width: 13, height: 13, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.45)', borderTopColor: '#fff', display: 'inline-block', animation: 'vdSpin .7s linear infinite' }} />}
                {authorizing ? 'Authorizing…' : error ? 'Retry' : `Confirm & authorize`}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Unsaved-changes dialog */}
      {showCancel && (
        <Modal labelledBy="cancel-title" onClose={() => setShowCancel(false)} width="min(420px,94vw)">
          <div style={{ padding: 24 }}>
            <h3 id="cancel-title" style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 700, fontSize: 18, color: 'var(--vd-text-heading)' }}>Discard changes?</h3>
            <p style={{ margin: '8px 0 20px', fontSize: 13.5, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>You have unsaved edits to this bundle. Save a draft to keep them, or discard and return to Alert Center.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={() => setShowCancel(false)} className="vd-btn vd-btn-ghost" style={{ padding: '10px 14px', borderRadius: 10, fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>Keep editing</button>
              <button onClick={async () => { await handleSaveDraft(); setShowCancel(false); onBack(); }} className="vd-btn vd-btn-outline" style={{ padding: '10px 16px', borderRadius: 10, fontSize: 13.5 }}>Save draft & exit</button>
              <button onClick={() => { setShowCancel(false); onBack(); }} className="vd-btn vd-btn-primary" style={{ padding: '10px 16px', borderRadius: 10, fontSize: 13.5, background: 'var(--vd-red)', boxShadow: 'none' }}>Discard</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function ConfirmRow({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '11px 14px', borderBottom: last ? 'none' : '1px solid var(--ai-border-2)' }}>
      <span style={{ fontSize: 12.5, color: 'var(--vd-text-muted)' }}>{k}</span>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)', textAlign: 'right' }}>{v}</span>
    </div>
  );
}

function SummaryStat({ icon, value, label, accent }: { icon: ReactNode; value: string | number; label: string; accent?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{ flex: '0 0 auto', width: 34, height: 34, borderRadius: 9, background: accent ? 'var(--vd-insight-bg)' : 'var(--vd-app-bg)', color: accent ? 'var(--vd-primary)' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>
      <div>
        <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, color: accent ? 'var(--vd-primary)' : 'var(--vd-text-heading)' }}>{value}</div>
        <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)', lineHeight: 1.3 }}>{label}</div>
      </div>
    </div>
  );
}

function ImpactItem({ icon, bg, color, title, lines }: { icon: ReactNode; bg: string; color: string; title: string; lines: string[] }) {
  return (
    <div style={{ display: 'flex', gap: 11 }}>
      <span style={{ flex: '0 0 auto', width: 34, height: 34, borderRadius: 9, background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{title}</div>
        {lines.map((l, i) => <div key={i} style={{ fontSize: 12, color: i === 0 ? 'var(--vd-text-body)' : 'var(--vd-text-muted)', marginTop: 2 }}>{l}</div>)}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--vd-text-secondary)', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}
