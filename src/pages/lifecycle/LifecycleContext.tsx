/* eslint-disable react-refresh/only-export-components -- provider + useLifecycle hook intentionally co-located */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { lifecycleSummary } from './data';
import * as svc from './services';
import { IconCircleCheck, IconAlertTriangle, IconInfo } from '../../components/icons';

/* ---------------- types ---------------- */
export interface AuditEvent {
  id: string;
  ts: string;
  actor: string;
  action: string;
  detail: string;
}
export interface Counts {
  new: number;
  acknowledged: number;
  readyToBundle: number;
  authorized: number;
}
export type ToastTone = 'success' | 'info' | 'error';
interface ToastMsg {
  id: number;
  msg: string;
  tone: ToastTone;
}

interface LifecycleValue {
  counts: Counts;
  atRisk: number;
  activeAlerts: number;
  platforms: number;
  milestoneAlerts: number;
  failureSignals: number;
  jiraTickets: number;
  audit: AuditEvent[];
  isAcknowledged: (id: string) => boolean;
  isAuthorizedBundle: (id: string) => boolean;
  acknowledge: (deviceId: string, host: string) => Promise<void>;
  createRemediation: (deviceIds: string[], label: string) => Promise<void>;
  authorizeBundle: (args: { bundleId: string; title: string; alerts: number; jiraProject: string; payload: svc.BundleDraftPayload }) => Promise<string>;
  saveDraft: (bundleId: string, payload: svc.BundleDraftPayload) => Promise<void>;
  loadDraft: (bundleId: string) => svc.BundleDraftPayload | null;
  pushToast: (msg: string, tone?: ToastTone) => void;
  pushAudit: (action: string, detail: string) => void;
}

const Ctx = createContext<LifecycleValue | null>(null);

export function useLifecycle(): LifecycleValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLifecycle must be used within LifecycleProvider');
  return v;
}

const ACTOR = 'Achyut Khanpara';

function nowLabel(): string {
  const d = new Date();
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function LifecycleProvider({ children }: { children: ReactNode }) {
  const [counts, setCounts] = useState<Counts>({
    new: lifecycleSummary.new,
    acknowledged: lifecycleSummary.acknowledged,
    readyToBundle: lifecycleSummary.readyToBundle,
    authorized: lifecycleSummary.authorized,
  });
  const [jiraTickets, setJiraTickets] = useState(0);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [ackIds, setAckIds] = useState<Set<string>>(new Set());
  const [authBundles, setAuthBundles] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const toastSeq = useRef(0);
  const auditSeq = useRef(0);

  const pushToast = useCallback((msg: string, tone: ToastTone = 'success') => {
    const id = ++toastSeq.current;
    setToasts((t) => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const pushAudit = useCallback((action: string, detail: string) => {
    const id = `ae-${++auditSeq.current}`;
    setAudit((a) => [{ id, ts: nowLabel(), actor: ACTOR, action, detail }, ...a]);
  }, []);

  const isAcknowledged = useCallback((id: string) => ackIds.has(id), [ackIds]);
  const isAuthorizedBundle = useCallback((id: string) => authBundles.has(id), [authBundles]);

  const acknowledge = useCallback(
    async (deviceId: string, host: string) => {
      if (ackIds.has(deviceId)) return;
      await svc.acknowledgeAlert(deviceId);
      setAckIds((s) => new Set(s).add(deviceId));
      setCounts((c) => ({ ...c, new: Math.max(0, c.new - 1), acknowledged: c.acknowledged + 1 }));
      pushAudit('Alert acknowledged', `${host} moved to Acknowledged`);
      pushToast(`${host} acknowledged`, 'success');
    },
    [ackIds, pushAudit, pushToast],
  );

  const createRemediation = useCallback(
    async (deviceIds: string[], label: string) => {
      await svc.createRemediation(deviceIds);
      setCounts((c) => ({ ...c, readyToBundle: c.readyToBundle + 1 }));
      pushAudit('Remediation drafted', `Draft created for ${label}`);
      pushToast(`Remediation draft created for ${label}`, 'success');
    },
    [pushAudit, pushToast],
  );

  const authorizeBundle = useCallback(
    async ({ bundleId, title, alerts, jiraProject, payload }: { bundleId: string; title: string; alerts: number; jiraProject: string; payload: svc.BundleDraftPayload }) => {
      const { ticketKey } = await svc.authorizeBundle(bundleId, payload);
      setAuthBundles((s) => new Set(s).add(bundleId));
      setCounts((c) => ({
        ...c,
        readyToBundle: Math.max(0, c.readyToBundle - 1),
        authorized: c.authorized + alerts,
      }));
      setJiraTickets((n) => n + 1);
      pushAudit('Bundle authorized', `${title} → ${ticketKey} (${jiraProject}), ${alerts} alerts authorized`);
      pushToast(`Bundle authorized — ${ticketKey} created, 3 owners notified`, 'success');
      return ticketKey;
    },
    [pushAudit, pushToast],
  );

  const saveDraft = useCallback(
    async (bundleId: string, payload: svc.BundleDraftPayload) => {
      await svc.saveBundleDraft(bundleId, payload);
      pushToast('Draft saved', 'info');
    },
    [pushToast],
  );

  const loadDraft = useCallback((bundleId: string) => svc.loadBundleDraft(bundleId), []);

  const value = useMemo<LifecycleValue>(
    () => ({
      counts,
      atRisk: lifecycleSummary.atRisk,
      activeAlerts: counts.new + counts.acknowledged + counts.readyToBundle + counts.authorized,
      platforms: lifecycleSummary.platforms,
      milestoneAlerts: lifecycleSummary.milestoneAlerts,
      failureSignals: lifecycleSummary.failureSignals,
      jiraTickets,
      audit,
      isAcknowledged,
      isAuthorizedBundle,
      acknowledge,
      createRemediation,
      authorizeBundle,
      saveDraft,
      loadDraft,
      pushToast,
      pushAudit,
    }),
    [counts, jiraTickets, audit, isAcknowledged, isAuthorizedBundle, acknowledge, createRemediation, authorizeBundle, saveDraft, loadDraft, pushToast, pushAudit],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <ToastHost toasts={toasts} onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </Ctx.Provider>
  );
}

/* ---------------- toast host ---------------- */
const toastTone: Record<ToastTone, { bg: string; border: string; color: string; icon: ReactNode }> = {
  success: { bg: 'var(--vd-green-bg)', border: 'var(--vd-green-border)', color: 'var(--vd-green-text)', icon: <IconCircleCheck size={17} /> },
  info: { bg: 'var(--vd-insight-bg)', border: 'var(--vd-insight-border)', color: 'var(--vd-primary)', icon: <IconInfo size={17} /> },
  error: { bg: 'var(--vd-red-bg)', border: 'var(--vd-red-border)', color: 'var(--vd-red-text)', icon: <IconAlertTriangle size={17} /> },
};

function ToastHost({ toasts, onDismiss }: { toasts: ToastMsg[]; onDismiss: (id: number) => void }) {
  if (toasts.length === 0) return null;
  return createPortal(
    <div style={{ position: 'fixed', top: 18, right: 18, zIndex: 2000, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 'min(380px,92vw)' }}>
      {toasts.map((t) => {
        const s = toastTone[t.tone];
        return (
          <div
            key={t.id}
            role="status"
            aria-live="polite"
            onClick={() => onDismiss(t.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 15px', background: s.bg, border: `1px solid ${s.border}`, borderRadius: 12, color: s.color, fontSize: 13.5, fontWeight: 600, boxShadow: 'var(--vd-shadow-lift)', cursor: 'pointer', animation: 'vdMenuIn .18s cubic-bezier(.22,1,.36,1)' }}
          >
            <span style={{ flex: '0 0 auto' }}>{s.icon}</span>
            {t.msg}
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
