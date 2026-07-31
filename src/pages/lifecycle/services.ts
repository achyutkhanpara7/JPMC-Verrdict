/**
 * Mock service layer for the Lifecycle & Failure Management module.
 *
 * These stand in for real backend endpoints. Each returns a Promise with a
 * small artificial delay so the UI exercises real loading / success / error
 * states and can later be swapped for HTTP calls without touching components.
 */
import {
  riskDevices, platforms, bundles, individualAlerts, bundleReview,
} from './data';
import type { RiskDevice, PlatformRow, Bundle, IndividualAlert } from './data';

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Flip to true in a scenario test to exercise error states. */
let FORCE_FAIL = false;
export function __setForceFail(v: boolean) {
  FORCE_FAIL = v;
}

export interface MatrixFilters {
  scope?: string;
  vendor?: string;
  location?: string;
  criticality?: string;
  condition?: string;
  horizon?: string;
  search?: string;
}

export async function getRiskInvestigation(deviceId: string): Promise<RiskDevice> {
  await delay(280);
  const d = riskDevices.find((x) => x.id === deviceId);
  if (!d) throw new Error(`Device ${deviceId} not found`);
  return d;
}

export async function acknowledgeAlert(alertId: string): Promise<{ id: string; state: 'Acknowledged' }> {
  await delay(420);
  if (FORCE_FAIL) throw new Error('Failed to acknowledge alert');
  return { id: alertId, state: 'Acknowledged' };
}

export async function createRemediation(deviceIds: string[]): Promise<{ draftId: string; deviceIds: string[] }> {
  await delay(560);
  if (FORCE_FAIL) throw new Error('Failed to create remediation draft');
  return { draftId: `draft-${deviceIds.join('-')}`, deviceIds };
}

export async function getMilestoneMatrix(filters: MatrixFilters = {}): Promise<PlatformRow[]> {
  await delay(220);
  const q = (filters.search ?? '').trim().toLowerCase();
  return platforms.filter((p) => {
    if (q && !p.platform.toLowerCase().includes(q) && !p.vendor.toLowerCase().includes(q)) return false;
    if (filters.vendor && filters.vendor !== 'All vendors' && p.vendor !== filters.vendor) return false;
    if (filters.criticality && filters.criticality !== 'All criticality' && p.risk !== filters.criticality.replace(' risk', '')) return false;
    return true;
  });
}

export async function getAlertCenter(): Promise<IndividualAlert[]> {
  await delay(200);
  return individualAlerts;
}

export async function getRecommendedBundles(): Promise<Bundle[]> {
  await delay(200);
  return bundles;
}

export async function getBundle(bundleId: string): Promise<typeof bundleReview & { id: string }> {
  await delay(260);
  return { ...bundleReview, id: bundleId };
}

export interface BundleDraftPayload {
  selectedDevices: string[];
  ticketOwner: string;
  maintenanceWindow: string;
  jiraProject: string;
  note: string;
  checks: boolean[];
}

export async function saveBundleDraft(bundleId: string, payload: BundleDraftPayload): Promise<void> {
  await delay(260);
  localStorage.setItem(`vd-bundle-draft-${bundleId}`, JSON.stringify(payload));
}

export function loadBundleDraft(bundleId: string): BundleDraftPayload | null {
  try {
    const raw = localStorage.getItem(`vd-bundle-draft-${bundleId}`);
    return raw ? (JSON.parse(raw) as BundleDraftPayload) : null;
  } catch {
    return null;
  }
}

export function clearBundleDraft(bundleId: string): void {
  localStorage.removeItem(`vd-bundle-draft-${bundleId}`);
}

export async function authorizeBundle(
  bundleId: string,
  payload: BundleDraftPayload,
): Promise<{ ticketKey: string; bundleId: string; alerts: number }> {
  await delay(900);
  if (FORCE_FAIL) throw new Error('Authorization request failed — please retry');
  const ticketKey = await createJiraTicket(bundleId);
  clearBundleDraft(bundleId);
  return { ticketKey, bundleId, alerts: payload.selectedDevices.length };
}

let jiraSeq = 20;
export async function createJiraTicket(_bundleId: string): Promise<string> {
  await delay(120);
  jiraSeq += 1;
  return `NG-${jiraSeq}`;
}

export async function exportAlerts(_filters: unknown): Promise<{ filename: string; rows: number }> {
  await delay(500);
  if (FORCE_FAIL) throw new Error('CSV export failed');
  return { filename: 'lifecycle-alerts.csv', rows: individualAlerts.length };
}
