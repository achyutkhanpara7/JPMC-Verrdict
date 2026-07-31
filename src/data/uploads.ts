import { useSyncExternalStore } from 'react';
import type { Asset, AssetZone, SignalSeverity } from '../types';
import type { VendorRecordType } from './assetIntelligence';

/* ============================================================================
 * Upload pipeline — shared data layer
 * --------------------------------------------------------------------------
 * Uploaded files (vendor advisories or internal exports) can each contain a
 * large number of entries (100, 500, 5,000+). These generators expand a file
 * into individual, table-ready records so the UI can page/search/filter them,
 * and — for internal imports — commit approved records into the governed
 * inventory via a small reactive store the Asset Inventory tab subscribes to.
 * ==========================================================================*/

/** Plausible batch sizes so an uploaded file expands into realistic scale. */
export const BATCH_SIZES = [42, 118, 214, 523, 1476, 5120];
export function pickBatchSize(): number {
  return BATCH_SIZES[Math.floor(Math.random() * BATCH_SIZES.length)];
}

const VENDOR_PLATFORMS: Array<{ vendor: string; abbr: string; platforms: string[] }> = [
  { vendor: 'Cisco', abbr: 'csco', platforms: ['Cisco Catalyst 9300', 'Cisco Catalyst 9500', 'Cisco IOS XE', 'Cisco Nexus 9336C', 'Cisco ASR 1001-X'] },
  { vendor: 'Juniper', abbr: 'jnpr', platforms: ['Juniper QFX5120', 'Juniper MX204', 'Juniper EX4400'] },
  { vendor: 'Fortinet', abbr: 'ftnt', platforms: ['FortiGate 600F', 'FortiGate 100F'] },
  { vendor: 'Palo Alto', abbr: 'pan', platforms: ['Palo Alto PA-3220', 'Palo Alto PA-5220'] },
  { vendor: 'Aruba', abbr: 'aruba', platforms: ['Aruba CX 6300M', 'Aruba CX 8320'] },
  { vendor: 'Arista', abbr: 'arista', platforms: ['Arista 7050X3', 'Arista 7280R3'] },
  { vendor: 'Dell', abbr: 'dell', platforms: ['Dell OS10 S5248F'] },
];

const REC_TYPES: VendorRecordType[] = ['Security Advisory', 'End of Sale', 'End of Support', 'End of Life', 'Maintenance Notice'];
const SEVERITIES: SignalSeverity[] = ['Critical', 'High', 'Medium', 'Low'];

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function pad(n: number, w: number) { return String(n).padStart(w, '0'); }

/* ----------------------------------------------------------------------------
 * Vendor uploaded records (external intelligence pipeline)
 * ------------------------------------------------------------------------- */
export type UploadRecordStatus = 'Parsed' | 'Needs review';
export interface UploadedVendorRecord {
  id: string;
  advisoryId: string;
  vendor: string;
  platform: string;
  recordType: VendorRecordType;
  severity: SignalSeverity;
  published: string;
  sourceFile: string;
  status: UploadRecordStatus;
}

let vendorSeq = 0;
export function makeVendorRecords(sourceFile: string, count: number): UploadedVendorRecord[] {
  const out: UploadedVendorRecord[] = [];
  for (let i = 0; i < count; i++) {
    const vp = pick(VENDOR_PLATFORMS);
    const rt = pick(REC_TYPES);
    const isAdvisory = rt === 'Security Advisory';
    const year = 2022 + Math.floor(Math.random() * 5);
    const month = 1 + Math.floor(Math.random() * 12);
    const day = 1 + Math.floor(Math.random() * 28);
    const seq = ++vendorSeq;
    out.push({
      id: `uvr-${seq}`,
      advisoryId: `${isAdvisory ? 'ADV' : 'EOX'}-${vp.abbr}-${year}-${pad(seq % 10000, 4)}`,
      vendor: vp.vendor,
      platform: pick(vp.platforms),
      recordType: rt,
      severity: pick(SEVERITIES),
      published: `${year}-${pad(month, 2)}-${pad(day, 2)}`,
      sourceFile,
      // A small slice of parsed records need a human eye (missing severity, etc.).
      status: Math.random() < 0.12 ? 'Needs review' : 'Parsed',
    });
  }
  return out;
}

/* ----------------------------------------------------------------------------
 * Internal extracted records (asset-import pipeline)
 * Six validation categories map 1:1 to the review accordions/sections.
 * ------------------------------------------------------------------------- */
export type ExtractStatus = 'Valid' | 'Warning' | 'MissingData' | 'Duplicate' | 'Invalid' | 'LowQuality';

export const EXTRACT_STATUSES: ExtractStatus[] = ['Valid', 'Warning', 'MissingData', 'Duplicate', 'Invalid', 'LowQuality'];

export const STATUS_LABEL: Record<ExtractStatus, string> = {
  Valid: 'Ready to commit',
  Warning: 'Warning',
  MissingData: 'Missing data',
  Duplicate: 'Duplicate',
  Invalid: 'Invalid',
  LowQuality: 'Data quality',
};

export interface ExtractedRecord {
  id: string;
  host: string;
  vendor: string;
  model: string;
  version: string;
  location: string;
  zone: AssetZone;
  owner: string;
  sourceFile: string;
  quality: number;
  status: ExtractStatus;
  /** plain-language description of the validation finding (non-Valid only) */
  issue?: string;
  /** whether the record is included in the commit */
  included: boolean;
  /** user has corrected/reviewed the finding */
  resolved?: boolean;
  /** a merged duplicate updates an existing governed asset instead of creating one */
  isUpdate?: boolean;
}

const HOST_ROLES = ['CORE', 'DIST', 'ACCESS', 'EDGE', 'AGG', 'FW', 'WLC', 'AP'];
export const IMPORT_SITES = [
  { code: 'NYC', city: 'New York DC' }, { code: 'CHI', city: 'Chicago' }, { code: 'DAL', city: 'Dallas DC' },
  { code: 'SFO', city: 'San Francisco' }, { code: 'LON', city: 'London DC' }, { code: 'FRA', city: 'Frankfurt' },
  { code: 'SEA', city: 'Seattle' }, { code: 'TOK', city: 'Tokyo' }, { code: 'SYD', city: 'Sydney' },
];
export const IMPORT_LOCATIONS = IMPORT_SITES.map((s) => s.city);
export const IMPORT_MODELS: Array<{ vendor: string; model: string; version: string }> = [
  { vendor: 'Cisco', model: 'Cisco C9300-48P', version: '17.9.4' },
  { vendor: 'Cisco', model: 'Cisco Catalyst 9500', version: '17.12.2' },
  { vendor: 'Cisco', model: 'Cisco ASR 1001-X', version: '17.3.6' },
  { vendor: 'Juniper', model: 'Juniper QFX5120', version: '22.4R1.10' },
  { vendor: 'Juniper', model: 'Juniper MX204', version: '21.4R3' },
  { vendor: 'Fortinet', model: 'FortiGate 600F', version: '7.2.8' },
  { vendor: 'Palo Alto', model: 'Palo Alto PA-3220', version: '11.1.2-h4' },
  { vendor: 'Aruba', model: 'Aruba CX 6300M', version: '10.11' },
  { vendor: 'Arista', model: 'Arista 7280R3', version: '4.30.1F' },
];
export const IMPORT_VENDORS = Array.from(new Set(IMPORT_MODELS.map((m) => m.vendor)));
export const IMPORT_ZONES: AssetZone[] = ['Production', 'DMZ', 'Access'];
export const IMPORT_OWNERS = ['Network Ops', 'Security Eng', 'Field Services', 'Wireless Team', 'Sarah M.', 'James L.'];

const ISSUE: Record<Exclude<ExtractStatus, 'Valid'>, string> = {
  Warning: 'Version string normalized to a canonical format — review recommended',
  MissingData: 'Required field missing (owner or location)',
  Duplicate: 'Matches an existing governed asset by hostname',
  Invalid: 'Unrecognized model — needs mapping to a known platform',
  LowQuality: 'Data-quality score below the governed threshold',
};

// Weighted category draw → realistic distribution across the six groups.
function drawStatus(): ExtractStatus {
  const r = Math.random();
  if (r < 0.62) return 'Valid';
  if (r < 0.74) return 'Warning';
  if (r < 0.82) return 'MissingData';
  if (r < 0.88) return 'Duplicate';
  if (r < 0.94) return 'Invalid';
  return 'LowQuality';
}

let extractSeq = 0;
export function makeExtractedRecords(count: number, sourceFile: string): ExtractedRecord[] {
  const out: ExtractedRecord[] = [];
  for (let i = 0; i < count; i++) {
    const site = pick(IMPORT_SITES);
    const m = pick(IMPORT_MODELS);
    const seq = ++extractSeq;
    const status = drawStatus();
    const missingOwner = status === 'MissingData' && Math.random() < 0.5;
    const missingLoc = status === 'MissingData' && !missingOwner;
    out.push({
      id: `imp-${seq}`,
      host: `${pick(HOST_ROLES)}-${site.code}-${pad((seq % 400) + 1, 2)}`,
      vendor: status === 'Invalid' ? 'Unknown' : m.vendor,
      model: status === 'Invalid' ? 'Unrecognized model' : m.model,
      version: m.version,
      location: missingLoc ? '' : site.city,
      zone: pick(IMPORT_ZONES),
      owner: missingOwner ? '' : pick(IMPORT_OWNERS),
      sourceFile,
      quality: status === 'Valid' ? 96 + Math.floor(Math.random() * 5)
        : status === 'LowQuality' ? 70 + Math.floor(Math.random() * 12)
        : 86 + Math.floor(Math.random() * 10),
      status,
      issue: status === 'Valid' ? undefined : ISSUE[status],
      included: status === 'Valid',
    });
  }
  return out;
}

/** True when a record will be part of the commit. */
export function isReady(r: ExtractedRecord): boolean {
  return r.included && r.status === 'Valid';
}

/** Resolve a finding: apply optional field patches, then mark Valid + included. */
export function resolveRecord(r: ExtractedRecord, patch?: Partial<Pick<ExtractedRecord, 'vendor' | 'model' | 'version' | 'location' | 'zone' | 'owner'>>): ExtractedRecord {
  const merged = { ...r, ...patch };
  return {
    ...merged,
    owner: merged.owner || 'Unassigned',
    location: merged.location || 'Unassigned',
    vendor: merged.vendor === 'Unknown' ? IMPORT_MODELS[0].vendor : merged.vendor,
    model: merged.model === 'Unrecognized model' ? IMPORT_MODELS[0].model : merged.model,
    quality: Math.max(merged.quality, 96),
    status: 'Valid',
    issue: undefined,
    resolved: true,
    included: true,
  };
}

/** Merge a duplicate into its existing governed asset (updates, not creates). */
export function mergeDuplicate(r: ExtractedRecord): ExtractedRecord {
  return { ...r, status: 'Valid', issue: undefined, resolved: true, included: true, isUpdate: true };
}

/** Exclude a record from the commit. */
export function excludeRecord(r: ExtractedRecord): ExtractedRecord {
  return { ...r, included: false };
}

/* ----------------------------------------------------------------------------
 * Commit → Asset  (turn an approved extracted record into a governed asset)
 * ------------------------------------------------------------------------- */
const GRN = 'var(--vd-green-strong)';
const AMB = 'var(--ai-sev-amb)';
const BLU = 'var(--ai-zone-blue)';
const zoneColorOf = (z: AssetZone) => (z === 'Production' ? GRN : z === 'DMZ' ? AMB : BLU);

export function extractedToAsset(r: ExtractedRecord): Asset {
  const owner = r.owner || 'Unassigned';
  return {
    id: r.id,
    host: r.host,
    parsed: r.quality,
    model: r.model,
    version: r.version,
    location: r.location,
    zone: r.zone,
    zoneColor: zoneColorOf(r.zone),
    condition: 'Healthy',
    condColor: GRN,
    condMeta: 'No active issues',
    spark: false,
    lifecycle: 'Supported',
    lifeColor: 'var(--ai-text-body)',
    segN: 2,
    lifecycleMonths: 30,
    deps: 0,
    depsLabel: 'dependencies',
    risk: 'Low',
    riskColor: GRN,
    source: 'Internal asset',
    owner,
    actionLabel: 'View',
    riskTitle: 'No active issues',
    riskDesc: `${r.host} was imported from a reviewed file and is healthy with no open findings.`,
    recommended: 'No action required. Continue routine monitoring.',
    overview: [
      { k: 'Serial', v: '—' }, { k: 'Environment', v: r.zone }, { k: 'Owner', v: owner },
      { k: 'Source', v: 'File Import' }, { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: 'just now' },
    ],
    imported: true,
  };
}

/* ----------------------------------------------------------------------------
 * Reactive committed-asset store
 * ------------------------------------------------------------------------- */
let committed: Asset[] = [];
const listeners = new Set<() => void>();

export function commitAssets(assets: Asset[]) {
  if (assets.length === 0) return;
  committed = [...assets, ...committed];
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}
function getSnapshot() { return committed; }

/** Assets committed via file import this session, newest first. */
export function useCommittedAssets(): Asset[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/* ----------------------------------------------------------------------------
 * Import Activity — reactive log of past/active import jobs
 * ------------------------------------------------------------------------- */
export type ImportJobStatus =
  | 'Uploading' | 'Processing' | 'Ready for Review' | 'Committed' | 'Partially Committed' | 'Failed' | 'Cancelled';

export interface ImportJob {
  id: string;
  source: string;
  file: string;
  uploadedBy: string;
  detected: number;
  committed: number;
  failed: number;
  startedAt: string;
  completedAt: string;
  status: ImportJobStatus;
}

const SEED_JOBS: ImportJob[] = [
  { id: 'IMP-20482', source: 'File Import', file: 'datacenter_refresh_q3.csv', uploadedBy: 'Achyut K.', detected: 512, committed: 498, failed: 14, startedAt: '7/15/2026, 10:02 AM', completedAt: '7/15/2026, 10:05 AM', status: 'Partially Committed' },
  { id: 'IMP-20475', source: 'ServiceNow CMDB', file: 'servicenow_export.xlsx', uploadedBy: 'System', detected: 474, committed: 474, failed: 0, startedAt: '7/15/2026, 9:11 AM', completedAt: '7/15/2026, 9:14 AM', status: 'Committed' },
  { id: 'IMP-20461', source: 'File Import', file: 'branch_sites_emea.tsv', uploadedBy: 'Sarah M.', detected: 208, committed: 0, failed: 0, startedAt: '7/14/2026, 4:39 PM', completedAt: '7/14/2026, 4:41 PM', status: 'Ready for Review' },
  { id: 'IMP-20450', source: 'Splunk', file: 'splunk_devices.json', uploadedBy: 'System', detected: 96, committed: 0, failed: 96, startedAt: '7/14/2026, 1:20 PM', completedAt: '7/14/2026, 1:22 PM', status: 'Failed' },
  { id: 'IMP-20437', source: 'File Import', file: 'lab_inventory.xlsx', uploadedBy: 'James L.', detected: 64, committed: 0, failed: 0, startedAt: '7/13/2026, 5:02 PM', completedAt: '—', status: 'Cancelled' },
];

let jobs: ImportJob[] = SEED_JOBS;
const jobListeners = new Set<() => void>();
let jobSeq = 20500;

export function addImportJob(job: Omit<ImportJob, 'id'> & { id?: string }): ImportJob {
  const full: ImportJob = { id: job.id ?? `IMP-${++jobSeq}`, ...job } as ImportJob;
  jobs = [full, ...jobs];
  jobListeners.forEach((l) => l());
  return full;
}
function jobsSub(l: () => void) { jobListeners.add(l); return () => { jobListeners.delete(l); }; }
function jobsSnap() { return jobs; }

export function useImportJobs(): ImportJob[] {
  return useSyncExternalStore(jobsSub, jobsSnap, jobsSnap);
}
