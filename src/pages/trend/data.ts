/**
 * Mock data for the Trend Analysis (assurance analytics) dashboard.
 * Values mirror the current screen: 501 scanned change records, 165 compliant,
 * 336 with gaps, EMEA Core Firewall the highest-risk cluster.
 */
export type Rag = 'green' | 'amber' | 'red';
export type Trend = 'up' | 'down' | 'flat';

export interface ProductGroup {
  group: string;
  region: string;
  risk: number;
  implementation: number;
  testing: number;
  overall: number;
  failed: number;
  total: number;
  trend: Trend;
}
export const productGroups: ProductGroup[] = [
  { group: 'EMEA Core Firewall', region: 'EMEA', risk: 0, implementation: 0, testing: 56, overall: 87, failed: 131, total: 151, trend: 'up' },
  { group: 'AMER Distribution', region: 'AMER', risk: 0, implementation: 0, testing: 38, overall: 68, failed: 81, total: 120, trend: 'up' },
  { group: 'APAC Edge', region: 'APAC', risk: 0, implementation: 0, testing: 31, overall: 59, failed: 59, total: 100, trend: 'flat' },
  { group: 'LATAM Access', region: 'LATAM', risk: 0, implementation: 0, testing: 27, overall: 51, failed: 41, total: 80, trend: 'down' },
  { group: 'Global Services', region: 'Global', risk: 0, implementation: 0, testing: 25, overall: 48, failed: 24, total: 50, trend: 'down' },
];

export function ragForRate(rate: number): Rag {
  if (rate >= 50) return 'red';
  if (rate >= 35) return 'amber';
  return 'green';
}

export interface Control {
  id: string;
  title: string;
  applicable: number;
  passed: number;
  passRate: number;
  rag: Rag;
  trend: Trend;
  regs: string[];
  groups: string[];
}
export const controls: Control[] = [
  { id: 'CORE-1402', title: 'Change readiness & pre-validation evidence', applicable: 1503, passed: 1471, passRate: 98, rag: 'green', trend: 'flat', regs: ['PCI-DSS Req 10.2'], groups: ['All groups'] },
  { id: 'CORE-1404', title: 'Post-implementation evidence completeness', applicable: 501, passed: 387, passRate: 77, rag: 'amber', trend: 'down', regs: ['PCI-DSS Req 10.2', 'OCC Heightened Standards'], groups: ['EMEA Core Firewall', 'AMER Distribution'] },
  { id: 'CORE-1405', title: 'Verification-plan quality (semantic)', applicable: 387, passed: 165, passRate: 43, rag: 'red', trend: 'down', regs: ['OCC Heightened Standards'], groups: ['EMEA Core Firewall', 'APAC Edge', 'LATAM Access'] },
];

/** Failure contribution by artifact type (share of gaps). */
export const artifactBreakdown: { type: string; rate: number }[] = [
  { type: 'Risk', rate: 3 },
  { type: 'Implementation', rate: 5 },
  { type: 'Testing', rate: 38 },
  { type: 'Verification', rate: 43 },
  { type: 'Evidence', rate: 23 },
];

/** Weekly overall gap-rate trend (%) — current vs previous period. */
export const trendWeekly: { label: string; current: number; previous: number }[] = [
  { label: 'W1', current: 58, previous: 61 },
  { label: 'W2', current: 60, previous: 60 },
  { label: 'W3', current: 59, previous: 62 },
  { label: 'W4', current: 63, previous: 61 },
  { label: 'W5', current: 62, previous: 59 },
  { label: 'W6', current: 64, previous: 60 },
  { label: 'W7', current: 66, previous: 62 },
  { label: 'W8', current: 65, previous: 61 },
  { label: 'W9', current: 68, previous: 63 },
  { label: 'W10', current: 67, previous: 62 },
  { label: 'W11', current: 69, previous: 64 },
  { label: 'W12', current: 67, previous: 63 },
];
export const trendMonthly: { label: string; current: number; previous: number }[] = [
  { label: 'Feb', current: 59, previous: 63 },
  { label: 'Mar', current: 62, previous: 61 },
  { label: 'Apr', current: 64, previous: 60 },
  { label: 'May', current: 66, previous: 62 },
  { label: 'Jun', current: 67, previous: 63 },
  { label: 'Jul', current: 67, previous: 64 },
];
export const trendDaily: { label: string; current: number; previous: number }[] = Array.from({ length: 14 }, (_, i) => ({
  label: `${i + 1}`,
  current: [64, 65, 63, 66, 67, 68, 66, 67, 69, 68, 70, 67, 68, 67][i],
  previous: [61, 62, 60, 63, 62, 64, 63, 62, 65, 63, 64, 62, 63, 63][i],
}));

export interface AffectedRecord {
  id: string;
  group: string;
  region: string;
  artifact: string;
  control: string;
  reason: string;
  risk: Rag;
  updated: string;
  status: 'Open gap' | 'In review' | 'Remediated';
}
const reasons = ['Missing post-implementation evidence', 'Verification plan not attached', 'Semantic mismatch in test plan', 'Rollback evidence incomplete', 'Approval trace missing'];
const artifacts = ['Verification', 'Testing', 'Evidence', 'Implementation'];
export const affectedRecords: AffectedRecord[] = Array.from({ length: 22 }, (_, i) => {
  const g = productGroups[i % productGroups.length];
  const risk: Rag = i % 5 === 0 ? 'red' : i % 3 === 0 ? 'amber' : 'red';
  return {
    id: `CHG00${38000 + i * 7}`,
    group: g.group,
    region: g.region,
    artifact: artifacts[i % artifacts.length],
    control: i % 2 === 0 ? 'CORE-1405' : 'CORE-1404',
    reason: reasons[i % reasons.length],
    risk,
    updated: `Jul ${13 - (i % 6)}, 2026`,
    status: i % 4 === 0 ? 'In review' : i % 7 === 0 ? 'Remediated' : 'Open gap',
  };
});

/* Executive KPIs */
export interface Kpi {
  key: string;
  label: string;
  value: string;
  sub: string;
  delta: number; // signed %; positive = up
  deltaGood: boolean; // is an increase good?
  tone: Rag | 'neutral';
}
export const kpis: Kpi[] = [
  { key: 'total', label: 'Total changes', value: '501', sub: 'Scanned this period', delta: 0, deltaGood: true, tone: 'neutral' },
  { key: 'compliant', label: 'Compliant changes', value: '165', sub: '33% of scanned', delta: -4, deltaGood: true, tone: 'amber' },
  { key: 'gaps', label: 'Changes with gaps', value: '336', sub: '67% gap rate', delta: 6, deltaGood: false, tone: 'red' },
  { key: 'highest', label: 'Highest failure rate', value: '87%', sub: 'EMEA Core Firewall', delta: 5, deltaGood: false, tone: 'red' },
  { key: 'controls', label: 'Controls needing attention', value: '2', sub: 'CORE-1404 · CORE-1405', delta: 1, deltaGood: false, tone: 'red' },
  { key: 'score', label: 'Overall assurance score', value: '33', sub: 'out of 100', delta: -3, deltaGood: true, tone: 'amber' },
];

export const insight = {
  title: 'Primary regulatory exposure',
  summary: 'EMEA Core Firewall concentrates 87% of its changes with incomplete verification evidence — the largest single driver of portfolio gap rate.',
  group: 'EMEA Core Firewall',
  gapRate: '87%',
  records: '131 / 151 records',
  controls: ['CORE-1405', 'CORE-1404'],
  formula: 'regulatory_exposure_index = gap_rate × affected_records × control_weight',
  regs: [
    'PCI-DSS Req 10.2 — change evidence traceability',
    'OCC Heightened Standards — operational resilience verification',
  ],
};

export const aiInsights = [
  { key: 'anomaly', label: 'Key anomaly', text: 'EMEA verification pass-rate dropped 14 pts over 3 weeks — outside normal variance.', tone: 'red' as Rag },
  { key: 'cause', label: 'Likely root cause', text: 'Verification plans submitted without semantic test coverage (CORE-1405).', tone: 'amber' as Rag },
  { key: 'impact', label: 'Regulatory impact', text: 'Elevated exposure under PCI-DSS 10.2 and OCC resilience expectations.', tone: 'red' as Rag },
  { key: 'affected', label: 'Most affected', text: 'EMEA Core Firewall, then AMER Distribution.', tone: 'amber' as Rag },
  { key: 'action', label: 'Recommended action', text: 'Enforce verification-plan template + reviewer sign-off before implementation.', tone: 'green' as Rag },
];
