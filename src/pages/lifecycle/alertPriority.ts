/**
 * Centralized Alert Center priority classification + derivations.
 *
 * A single source of truth for deciding whether an individual lifecycle alert
 * is *High priority* (urgent, must be actioned individually) or *Low priority*
 * (lower urgency, eligible for bundling). UI components must not re-implement
 * this rule — they call `alertPriorityOf` / consume the derived selectors here.
 *
 * Where a backend later supplies an explicit priority or bundle-eligibility
 * flag, prefer that value inside `alertPriorityOf` (single choke point).
 */
import { individualAlerts, bundles, riskDevices } from './data';
import type { IndividualAlert, Severity, Bundle } from './data';

export type AlertPriority = 'high' | 'low';
export type AlertType = 'EOL' | 'EOS' | 'EOVS' | 'N/N-1' | 'Advisory' | 'Other';

const URGENT_SEVERITIES: Severity[] = ['Critical', 'High'];

/** True when the alert's lifecycle window is already reached / past due. */
export function isOverdue(a: IndividualAlert): boolean {
  const horizon = a.horizon.trim().toLowerCase();
  const sub = a.horizonSub.toLowerCase();
  const trigger = a.trigger.toLowerCase();
  return horizon === 'expired' || sub.includes('past due') || trigger.includes('reached');
}

/**
 * The one classification rule. High priority when the alert is urgent by
 * severity, already breached/overdue, or otherwise requires individual
 * action; everything else is bundle-eligible (low). Kept pure + reusable.
 */
export function alertPriorityOf(a: IndividualAlert): AlertPriority {
  if (URGENT_SEVERITIES.includes(a.priority)) return 'high';
  if (isOverdue(a)) return 'high';
  return 'low';
}

/** Milestone / alert type derived from the trigger label. */
export function alertTypeOf(a: IndividualAlert): AlertType {
  const t = a.trigger.toLowerCase();
  if (t.includes('eovs')) return 'EOVS';
  if (t.includes('eos') || t.includes('end of support')) return 'EOS';
  if (t.includes('eol')) return 'EOL';
  if (t.includes('n/n')) return 'N/N-1';
  if (t.includes('advisory')) return 'Advisory';
  return 'Other';
}

/** Environment token, parsed from the "City, ST · Environment" context. */
export function envOf(a: IndividualAlert): string {
  return a.context.split('·')[1]?.trim() ?? '—';
}

/** Location (city/zone), parsed from the context. */
export function locationOf(a: IndividualAlert): string {
  return a.context.split('·')[0]?.trim() ?? '—';
}

/** Vendor, derived from the asset model's leading token. */
export function vendorOf(model: string): string {
  const w = model.split(' ')[0];
  if (w === 'Palo') return 'Palo Alto';
  if (w === 'FortiGate') return 'Fortinet';
  if (w === 'Check') return 'Check Point';
  return w;
}

/* -------- display derivations for the High Priority table columns -------- */

const VERSION_BY_MODEL: { match: string; version: string }[] = [
  { match: 'Nexus 9336', version: '9.3(12)' },
  { match: 'C9300', version: '17.9(3)' },
  { match: 'Catalyst 9300', version: '17.9(3)' },
  { match: 'Catalyst 9500', version: '17.9(4)' },
  { match: 'Catalyst 9800', version: '17.6.5' },
  { match: 'ASR 1001', version: '16.12(10)' },
  { match: 'FortiGate 600F', version: '7.0.14' },
  { match: 'PA-3220', version: '11.1.2-h4' },
  { match: 'PA-5220', version: '11.1.3' },
  { match: 'QFX5120', version: '22.4R1' },
  { match: 'MX204', version: '20.4R3-S9' },
  { match: 'Aironet 4800', version: '17.6.5' },
  { match: 'CX 6300', version: '10.09' },
  { match: '7050X3', version: '4.29.3M' },
  { match: '7280R3', version: '4.30.1F' },
  { match: 'Aruba 2930F', version: '16.10' },
  { match: 'Check Point', version: 'R81.20' },
];
/** Software version inferred from the asset model. */
export function versionOf(model: string): string {
  return VERSION_BY_MODEL.find((v) => model.includes(v.match))?.version ?? '—';
}

const SERIAL_SITES = ['br-east-118', 'br-west-330', 'dc-core-041', 'dc-edge-207', 'br-south-512'];
function alertIndex(a: IndividualAlert): number {
  const m = a.id.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}
/** Deterministic asset serial (site-model-index), e.g. br-east-118-9336c-fx2-00352. */
export function serialOf(a: IndividualAlert): string {
  const i = alertIndex(a);
  const site = SERIAL_SITES[i % SERIAL_SITES.length];
  const slug = (a.assetModel.split(' ').pop() ?? 'dev').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const num = String(200 + (i * 47) % 780).padStart(5, '0');
  return `${site}-${slug}-${num}`;
}

/** Human-readable automatic-trigger rule (drives the primary TRIGGER chip). */
export function triggerRuleOf(a: IndividualAlert): string {
  const type = alertTypeOf(a);
  if (isOverdue(a)) return `${type} threshold breached`;
  if (type === 'Advisory') return 'High-risk security advisory';
  const d = horizonDays(a);
  if (d === null) return `${type} monitoring`;
  if (d <= 30) return `${type} within 30 days`;
  if (d <= 90) return `${type} within 90 days`;
  if (d <= 180) return `${type} within 6 months`;
  if (d <= 365) return `${type} within 12 months`;
  return `${type} within 18 months`;
}

const CRITICALITY_BY_ENV: Record<string, string> = {
  Production: 'Mission-critical', DMZ: 'Business-critical', Access: 'Standard', Staging: 'Non-production',
};
/** Business-criticality tier (the ENVIRONMENT chip + filter). */
export function criticalityOf(a: IndividualAlert): string {
  return CRITICALITY_BY_ENV[envOf(a)] ?? 'Business-critical';
}

/** Compliance posture tag (the STATE chip inside TRIGGER). */
export function complianceOf(a: IndividualAlert): string {
  if (isOverdue(a)) return 'Compliance drift';
  if (a.state === 'Authorized') return 'Remediation planned';
  if (alertTypeOf(a) === 'Advisory') return 'Policy exception';
  return 'Compliance drift';
}

/** DAYS column label — "60d away" / "Overdue" / "—". */
export function daysAwayLabel(a: IndividualAlert): string {
  if (isOverdue(a)) return 'Overdue';
  const d = horizonDays(a);
  return d === null ? '—' : `${d}d away`;
}

/** Workflow-state label for the STATE column (Authorized reads as remediation). */
export function workflowStateLabel(state: string): string {
  return state === 'Authorized' ? 'Remediation authorized' : state;
}

export type HorizonBucket =
  | 'Overdue' | '0–30 days' | '31–90 days' | '3–6 months'
  | '6–12 months' | '12–18 months' | 'No date';

/** Numeric days remaining, or null when the alert has no lifecycle date. */
export function horizonDays(a: IndividualAlert): number | null {
  if (isOverdue(a)) return -1;
  const m = a.horizon.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : null;
}

export function horizonBucketOf(a: IndividualAlert): HorizonBucket {
  const d = horizonDays(a);
  if (d === null) return 'No date';
  if (d < 0) return 'Overdue';
  if (d <= 30) return '0–30 days';
  if (d <= 90) return '31–90 days';
  if (d <= 180) return '3–6 months';
  if (d <= 365) return '6–12 months';
  return '12–18 months';
}

/**
 * Stable acknowledge key for an alert: the matching governed device id when
 * one exists (so state syncs with the drawer / counts), else the alert id.
 */
export function ackKeyOf(a: IndividualAlert): string {
  return riskDevices.find((d) => d.host === a.asset)?.id ?? a.id;
}

/* -------- derived, memoized-at-module-load selectors (data is static) -------- */
export const highPriorityAlerts: IndividualAlert[] = individualAlerts.filter((a) => alertPriorityOf(a) === 'high');
export const lowPriorityAlerts: IndividualAlert[] = individualAlerts.filter((a) => alertPriorityOf(a) === 'low');

/** Unique, data-driven option lists (never hardcode values the data lacks). */
function uniq<T>(xs: T[]): T[] { return [...new Set(xs)]; }
const SEV_ORDER: Severity[] = ['Critical', 'High', 'Medium', 'Low'];

export function highPriorityFilterOptions() {
  const src = highPriorityAlerts;
  return {
    severity: SEV_ORDER.filter((s) => src.some((a) => a.priority === s)),
    type: (['EOL', 'EOS', 'EOVS', 'N/N-1', 'Advisory'] as AlertType[]).filter((t) => src.some((a) => alertTypeOf(a) === t)),
    status: uniq(src.map((a) => a.state)),
    horizon: (['Overdue', '0–30 days', '31–90 days', '3–6 months', '6–12 months', '12–18 months', 'No date'] as HorizonBucket[])
      .filter((b) => src.some((a) => horizonBucketOf(a) === b)),
    environment: uniq(src.map(criticalityOf)).sort(),
    vendor: uniq(src.map((a) => vendorOf(a.assetModel))).sort(),
    owner: uniq(src.map((a) => a.team)).sort(),
  };
}

/* ---------------- Bundle (low-priority) derivations ---------------- */
export function bundleVendorOf(b: Bundle): string {
  return vendorOf(b.platform);
}
export type BundleStatus = 'Recommended' | 'Authorized';

export function bundleFilterOptions() {
  return {
    status: ['Recommended', 'Authorized'] as BundleStatus[],
    risk: SEV_ORDER.filter((s) => bundles.some((b) => b.combinedRisk === s)),
    vendor: uniq(bundles.map(bundleVendorOf)).sort(),
  };
}
