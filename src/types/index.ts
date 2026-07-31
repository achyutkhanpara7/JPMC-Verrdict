export type ViewState = 'normal' | 'loading' | 'empty' | 'error' | 'noPermission';
export type Page = 'overview' | 'assets' | 'change' | 'lifecycle' | 'trend';
export type AssetIntelTab = 'vendor' | 'internal' | 'inventory' | 'signals';
export type LifecycleTab = 'eol' | 'matrix' | 'alerts' | 'rules' | 'audit';
export type ChangeTab = 'records' | 'issues';

export type RiskLevel = 'High' | 'Medium' | 'Low';
/** ServiceNow change-request classification. */
export type ChangeType = 'Normal' | 'Emergency';
/** Tier-1 check + overall verdict states. */
export type CheckState = 'Pass' | 'Review' | 'Gap';
export type AiState = 'Verified' | 'Pending';
/** Individual evidence-check outcome (includes AI's "Verified"). */
export type EvidenceState = 'Pass' | 'Review' | 'Gap' | 'Verified';

export interface EvidenceCheck {
  name: string;
  state: EvidenceState;
}

export interface AuditEvent {
  time: string;
  event: string;
}

export interface ChangeRecord {
  id: string;
  summary: string;
  group: string;
  category: string;
  type: ChangeType;
  risk: RiskLevel;
  implementation: CheckState;
  test: CheckState;
  /** Tier-2 (deep evidence + AI) verification outcome. */
  tier2: CheckState;
  ai: AiState;
  verdict: CheckState;
  updated: string;
  jira?: string;
  created: string;
  lastScanned: string;
  lastUpdated: string;
  evidenceRef: string;
  whyAttention?: string;
  checks: EvidenceCheck[];
  audit: AuditEvent[];
}

export type DeltaDir = 'up' | 'down' | 'flat';

export interface ChangeKpi {
  value: string;
  label: string;
  delta: string;
  deltaDir: DeltaDir;
  /** token for the delta text/arrow color */
  deltaColor: string;
  icon: 'changes' | 'gap' | 'review' | 'compliant';
  iconBg: string;
  iconColor: string;
}

export interface StatStripItem {
  label: string;
  value: string;
  sub: string;
  icon: 'posture' | 'sla' | 'sync';
}

export type IssuePriority = 'High' | 'Medium' | 'Low';

export interface AffectedChange {
  id: string;
  summary: string;
  failedCheck: string;
  updated: string;
}

export interface IssueCluster {
  id: string;
  priority: IssuePriority;
  cluster: string;
  affected: number;
  failure: string;
  owner: string;
  resolveBy: string;
  slaUrgent: boolean;
  changes: AffectedChange[];
}

export interface PriorityDriver {
  label: string;
  pct: number;
}

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface EvidenceChip {
  icon: 'trend' | 'clock' | 'network' | 'file' | 'check';
  label: string;
}

export interface ContextRow {
  k: string;
  v: string;
  isLink?: boolean;
}

export interface EvidenceItem {
  icon: 'db' | 'check' | 'network' | 'file';
  name: string;
  meta: string;
  verified?: boolean;
}

export interface Priority {
  id: string;
  rank: number;
  icon: 'alert' | 'clock' | 'swap' | 'doc';
  iconBg: string;
  iconColor: string;
  title: string;
  meta: string;
  severity: Severity;
  severityLabel: string;
  action: string;
  sla: string;
  state: string;
  why: string;
  chips: EvidenceChip[];
  recommended: string;
  confidence: number;
  context: ContextRow[];
  evidence: EvidenceItem[];
  json: Record<string, unknown>;
}

export interface SummaryCard {
  label: string;
  value: string;
  valueColor: string;
  sub: string;
  iconBg: string;
  icon: 'layers' | 'link' | 'pulse' | 'shield';
}

export type SourceStatus = 'Live' | 'Connected';
export type SyncState = 'idle' | 'syncing' | 'done';

export interface ConnectedSource {
  id: string;
  name: string;
  type: string;
  logoText: string;
  logoColor: string;
  logoWeight: number;
  status: SourceStatus;
  records: number;
  lastSynced: string;
}

export interface ValidationRule {
  title: string;
  description: string;
  icon: 'check' | 'info';
  badge: string;
  tone: 'green' | 'blue';
}

export interface ImportRow {
  ext: string;
  extBg: string;
  extColor: string;
  file: string;
  type: string;
  records: number;
  validation: string;
  validationColor: string;
  importedBy: string;
  time: string;
  action: string;
}

export interface ImportActivityTile {
  value: number;
  label: string;
  iconBg: string;
  iconColor: string;
  icon: 'doc' | 'db' | 'shield' | 'alert';
}

export interface WorkspaceTile {
  label: string;
  icon: 'x' | 'alert' | 'info';
  iconColor: string;
  count: number;
  badgeBg: string;
  badgeColor: string;
  hoverBorder: string;
}

export type AssetRisk = 'Critical' | 'High' | 'Medium' | 'Low';
export type AssetZone = 'Production' | 'DMZ' | 'Access';
/** How the record was onboarded — mirrors the two upload source types:
 *  external vendor intelligence (advisories / EoX) vs the internal asset inventory. */
export type AssetSource = 'Vendor advisory' | 'Internal asset';

/** Vendor-intelligence signal kind surfaced on the Signal ↔ asset map. */
export type SignalKind = 'Advisory' | 'Lifecycle';
export type SignalSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

/**
 * One row on the Signal ↔ asset map — a single signal↔asset link (NOT a
 * device). Represents a security advisory or lifecycle milestone whose
 * affected platform AND version match a deployed, governed asset.
 */
export interface SignalLink {
  id: string;
  kind: SignalKind;
  /** vendor signal identifier, e.g. FEED-cisco-sa-20190513-secureboot */
  signalId: string;
  severity: SignalSeverity;
  /** affected asset hostname */
  host: string;
  platform: string;
  runningVersion: string;
  businessContext: string;
  vendor: string;
  location: string;
  /** one-line plain-language reason this asset is affected */
  whyAffected: string;
  /** long-form advisory / milestone body */
  summary: string;
  sourceUrl: string;
  published: string;
  affectedPlatform: string;
  affectedVersions: string;
  /** set when this signal is already linked to an existing lifecycle alert */
  linkedAlertId?: string;
}

export interface AssetOverviewField {
  k: string;
  v: string;
}

export interface Asset {
  id: string;
  host: string;
  parsed: number;
  model: string;
  version: string;
  location: string;
  zone: AssetZone;
  zoneColor: string;
  condition: string;
  condColor: string;
  condMeta: string;
  spark: boolean;
  lifecycle: string;
  lifeColor: string;
  segN: number;
  /** remaining lifecycle in months — drives the 10-box indicator/band */
  lifecycleMonths: number;
  deps: number;
  depsLabel: string;
  risk: AssetRisk;
  riskColor: string;
  source: AssetSource;
  owner: string;
  actionLabel: string;
  riskTitle: string;
  riskDesc: string;
  recommended: string;
  overview: AssetOverviewField[];
  /** true when the record was just committed through a file import this session */
  imported?: boolean;
}
