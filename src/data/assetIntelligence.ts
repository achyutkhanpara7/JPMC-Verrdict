import type {
  SummaryCard,
  ConnectedSource,
  ValidationRule,
  ImportRow,
  ImportActivityTile,
  WorkspaceTile,
  Asset,
  AssetZone,
  AssetRisk,
  AssetSource,
  SignalLink,
  SignalKind,
  SignalSeverity,
} from '../types';

export const summaryCards: SummaryCard[] = [
  { label: 'Governed assets', value: '474', valueColor: 'var(--vd-text-heading)', sub: 'Devices under governance', iconBg: 'var(--vd-teal)', icon: 'layers' },
  { label: 'Connected sources', value: '3', valueColor: 'var(--vd-text-heading)', sub: 'Data sources connected', iconBg: 'var(--vd-primary)', icon: 'link' },
  { label: 'Signals retained', value: '6', valueColor: 'var(--vd-text-heading)', sub: 'Across all sources', iconBg: 'var(--vd-orange)', icon: 'pulse' },
  { label: 'Data quality', value: '96%', valueColor: 'var(--vd-green)', sub: 'High quality data', iconBg: 'var(--vd-green)', icon: 'shield' },
];

export const invKpis: SummaryCard[] = [
  { label: 'Total assets', value: '474', valueColor: 'var(--vd-text-heading)', sub: '100% of governed', iconBg: 'var(--vd-teal)', icon: 'layers' },
  { label: 'With findings', value: '123', valueColor: 'var(--vd-text-heading)', sub: '25.9% of assets', iconBg: 'var(--vd-orange)', icon: 'pulse' },
  { label: 'Critical risk', value: '7', valueColor: 'var(--vd-text-heading)', sub: '1.5% of assets', iconBg: 'var(--vd-red)', icon: 'link' },
  { label: 'Unparsed data', value: '6', valueColor: 'var(--vd-text-heading)', sub: '1.3% of assets', iconBg: 'var(--ai-purple)', icon: 'shield' },
];

export const connectedSources: ConnectedSource[] = [
  {
    id: 'cisco',
    name: 'Cisco PSIRT / EoX',
    type: 'External vendor intelligence',
    logoText: 'CISCO',
    logoColor: '#1BA0D6',
    logoWeight: 700,
    status: 'Live',
    records: 1723,
    lastSynced: 'Last synced 4 min ago',
  },
  {
    id: 'snow',
    name: 'ServiceNow CMDB',
    type: 'Internal asset inventory',
    logoText: 'now',
    logoColor: '#62B44A',
    logoWeight: 700,
    status: 'Connected',
    records: 25,
    lastSynced: 'Last synced 8 min ago',
  },
  {
    id: 'splunk',
    name: 'Splunk',
    type: 'Internal telemetry',
    logoText: '>',
    logoColor: '#5FA935',
    logoWeight: 800,
    status: 'Connected',
    records: 15,
    lastSynced: 'Last synced 2 min ago',
  },
];

export const sourceCoverage = [
  { label: 'Vendor intelligence', ratio: '3 / 3' },
  { label: 'Asset inventory', ratio: '2 / 2' },
  { label: 'Telemetry', ratio: '1 / 1' },
];

export const validationRules: ValidationRule[] = [
  { title: 'File integrity', description: 'All files passed checksum and format checks', icon: 'check', badge: 'Passed', tone: 'green' },
  { title: 'Required fields', description: 'All required columns are present', icon: 'check', badge: 'Passed', tone: 'green' },
  { title: 'Duplicate detection', description: 'Duplicates identified and flagged', icon: 'info', badge: '2 warnings', tone: 'blue' },
  { title: 'Asset matching', description: 'Assets mapped to existing inventory', icon: 'check', badge: 'Passed', tone: 'green' },
];

export const recentImports: ImportRow[] = [
  {
    ext: 'PDF', extBg: 'var(--vd-red-bg)', extColor: 'var(--vd-red-text)',
    file: 'adv_015_juniper_mist_ai_cloud_status.pdf', type: 'Vendor advisory', records: 1,
    validation: 'Ready to review', validationColor: 'var(--vd-green)', importedBy: 'Achyut K.', time: '12 min ago', action: 'Review',
  },
  {
    ext: 'CSV', extBg: 'var(--vd-amber-bg)', extColor: 'var(--vd-amber-text)',
    file: 'cisco_psirt_july.csv', type: 'Vendor advisory', records: 42,
    validation: '2 warnings', validationColor: 'var(--vd-orange)', importedBy: 'Sarah M.', time: '1 hr ago', action: 'Resolve',
  },
  {
    ext: 'XLS', extBg: 'var(--vd-green-bg)', extColor: 'var(--vd-green-text)',
    file: 'servicenow_export.xlsx', type: 'Asset inventory', records: 474,
    validation: 'Committed', validationColor: 'var(--vd-green)', importedBy: 'System', time: 'Yesterday', action: 'View',
  },
];

export const importActivity: ImportActivityTile[] = [
  { value: 18, label: 'Files imported', iconBg: 'var(--vd-blue-tint-bg, #EAF1F7)', iconColor: 'var(--vd-primary)', icon: 'doc' },
  { value: 517, label: 'Records processed', iconBg: 'var(--vd-blue-tint-bg, #EAF1F7)', iconColor: 'var(--vd-teal)', icon: 'db' },
  { value: 12, label: 'Duplicates prevented', iconBg: 'var(--vd-green-bg)', iconColor: 'var(--vd-green)', icon: 'shield' },
  { value: 3, label: 'Records need attention', iconBg: 'var(--vd-orange-bg)', iconColor: 'var(--vd-orange)', icon: 'alert' },
];

export const workspaceTiles: WorkspaceTile[] = [
  { label: 'Unmatched assets', icon: 'x', iconColor: 'var(--vd-red)', count: 3, badgeBg: 'var(--vd-red-bg)', badgeColor: 'var(--vd-red-text)', hoverBorder: '#F5C6C6' },
  { label: 'Missing lifecycle dates', icon: 'alert', iconColor: 'var(--vd-orange)', count: 2, badgeBg: 'var(--vd-amber-bg)', badgeColor: 'var(--vd-amber-text)', hoverBorder: '#F3D9B0' },
  { label: 'Possible duplicates', icon: 'info', iconColor: 'var(--vd-primary)', count: 12, badgeBg: 'var(--vd-blue-tint-bg, #EAF1F7)', badgeColor: 'var(--vd-primary)', hoverBorder: '#CFE0F5' },
];

const RED = 'var(--ai-sev-red)';
const AMB = 'var(--ai-sev-amb)';
const YEL = 'var(--ai-sev-yel)';
const GRN = 'var(--vd-green-strong)';
const BLU = 'var(--ai-zone-blue)';

const coreAssets: Asset[] = [
  {
    id: 'a1', host: 'CORE-SW-NYC-01', parsed: 98, model: 'Cisco C9300-48P', version: '17.9.3',
    location: 'New York DC', zone: 'Production', zoneColor: RED,
    condition: 'Degrading', condColor: RED, condMeta: 'Packet loss +34%', spark: true,
    lifecycle: 'EOL in 62 days', lifeColor: RED, segN: 8, lifecycleMonths: 2,
    deps: 18, depsLabel: 'downstream', risk: 'Critical', riskColor: RED, source: 'Vendor advisory', owner: 'Network Ops', actionLabel: 'Investigate',
    riskTitle: 'Failure signal + EOL collision',
    riskDesc: 'Device is degrading with elevated packet loss and will reach EOL in 62 days.',
    recommended: 'Investigate network performance impact and plan refresh or support extension.',
    overview: [
      { k: 'Serial', v: 'FCW2245L0KM' }, { k: 'Environment', v: 'Production' }, { k: 'Owner', v: 'Network Ops' },
      { k: 'Source', v: 'ServiceNow CMDB' }, { k: 'Open ticket', v: 'INC0017392' }, { k: 'Last synced', v: '4 min ago' },
    ],
  },
  {
    id: 'a2', host: 'WLC-DAL-02', parsed: 100, model: 'Cisco Catalyst 9800', version: '17.9.5',
    location: 'Dallas DC', zone: 'Production', zoneColor: GRN,
    condition: 'Healthy', condColor: GRN, condMeta: 'No active issues', spark: false,
    lifecycle: 'Security advisory', lifeColor: 'var(--ai-text-body)', segN: 5, lifecycleMonths: 22,
    deps: 4, depsLabel: 'dependencies', risk: 'High', riskColor: AMB, source: 'Vendor advisory', owner: 'Sarah M.', actionLabel: 'View',
    riskTitle: 'Vendor security advisory',
    riskDesc: 'An open vendor advisory applies to this controller; patch validation is pending.',
    recommended: 'Validate the advisory scope and schedule the recommended software update.',
    overview: [
      { k: 'Serial', v: 'FCW2312A9PQ' }, { k: 'Environment', v: 'Production' }, { k: 'Owner', v: 'Sarah M.' },
      { k: 'Source', v: 'ServiceNow CMDB' }, { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: '8 min ago' },
    ],
  },
  {
    id: 'a3', host: 'FW-CHI-07', parsed: 100, model: 'FortiGate 600F', version: '7.2.8',
    location: 'Chicago', zone: 'DMZ', zoneColor: AMB,
    condition: 'Healthy', condColor: GRN, condMeta: 'No active issues', spark: false,
    lifecycle: 'EOL in 94 days', lifeColor: 'var(--ai-text-body)', segN: 6, lifecycleMonths: 3,
    deps: 12, depsLabel: 'dependencies', risk: 'High', riskColor: AMB, source: 'Vendor advisory', owner: 'Security Eng', actionLabel: 'View',
    riskTitle: 'Approaching end of life',
    riskDesc: 'Firewall reaches EOL in 94 days and protects a DMZ segment.',
    recommended: 'Plan a coordinated replacement before the support window closes.',
    overview: [
      { k: 'Serial', v: 'FGT6HD3918' }, { k: 'Environment', v: 'DMZ' }, { k: 'Owner', v: 'Security Eng' },
      { k: 'Source', v: 'Splunk' }, { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: '12 min ago' },
    ],
  },
  {
    id: 'a4', host: 'ACCESS-PHX-12', parsed: 92, model: 'Aruba CX 6300M', version: '10.09',
    location: 'Phoenix', zone: 'Access', zoneColor: BLU,
    condition: 'Anomaly detected', condColor: YEL, condMeta: 'Interface flaps', spark: true,
    lifecycle: 'Supported', lifeColor: 'var(--ai-text-body)', segN: 3, lifecycleMonths: 30,
    deps: 2, depsLabel: 'dependencies', risk: 'Medium', riskColor: YEL, source: 'Internal asset', owner: 'Field Services', actionLabel: 'View',
    riskTitle: 'Interface instability',
    riskDesc: 'Intermittent interface flaps detected on an access-layer switch.',
    recommended: 'Inspect port health and cabling; monitor for recurring flaps.',
    overview: [
      { k: 'Serial', v: 'CN92FLK220' }, { k: 'Environment', v: 'Access' }, { k: 'Owner', v: 'Field Services' },
      { k: 'Source', v: 'Splunk' }, { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: '20 min ago' },
    ],
  },
  {
    id: 'a5', host: 'BR-EAST-118-1001', parsed: 100, model: 'Cisco ASR 1001-X', version: '16.12.10',
    location: 'New York', zone: 'DMZ', zoneColor: AMB,
    condition: 'Healthy', condColor: GRN, condMeta: 'No active issues', spark: false,
    lifecycle: 'Supported', lifeColor: 'var(--ai-text-body)', segN: 2, lifecycleMonths: 40,
    deps: 8, depsLabel: 'dependencies', risk: 'Low', riskColor: GRN, source: 'Internal asset', owner: 'Network Ops', actionLabel: 'View',
    riskTitle: 'No active issues',
    riskDesc: 'Device is healthy and fully supported with no open findings.',
    recommended: 'No action required. Continue routine monitoring.',
    overview: [
      { k: 'Serial', v: 'FXS2109Q0AA' }, { k: 'Environment', v: 'DMZ' }, { k: 'Owner', v: 'Network Ops' },
      { k: 'Source', v: 'ServiceNow CMDB' }, { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: '22 min ago' },
    ],
  },
  {
    id: 'a6', host: 'EDGE-LON-04', parsed: 100, model: 'Palo Alto PA-3220', version: '11.1.2-h4',
    location: 'London DC', zone: 'Production', zoneColor: GRN,
    condition: 'Degrading', condColor: AMB, condMeta: 'CPU utilization 82%', spark: true,
    lifecycle: 'EOL in 153 days', lifeColor: 'var(--ai-text-body)', segN: 4, lifecycleMonths: 5,
    deps: 6, depsLabel: 'dependencies', risk: 'High', riskColor: AMB, source: 'Vendor advisory', owner: 'James L.', actionLabel: 'View',
    riskTitle: 'Sustained high CPU',
    riskDesc: 'CPU utilization is sustained at 82% with EOL approaching.',
    recommended: 'Investigate load and plan a refresh ahead of the EOL date.',
    overview: [
      { k: 'Serial', v: 'PA3220X1188' }, { k: 'Environment', v: 'Production' }, { k: 'Owner', v: 'James L.' },
      { k: 'Source', v: 'Splunk' }, { k: 'Open ticket', v: 'INC0017450' }, { k: 'Last synced', v: '15 min ago' },
    ],
  },
  {
    id: 'a7', host: 'AP-SF-221', parsed: 92, model: 'Cisco Aironet 4800', version: '17.6.4',
    location: 'San Francisco', zone: 'Access', zoneColor: BLU,
    condition: 'Healthy', condColor: GRN, condMeta: 'No active issues', spark: false,
    lifecycle: 'Supported', lifeColor: 'var(--ai-text-body)', segN: 2, lifecycleMonths: 26,
    deps: 1, depsLabel: 'dependency', risk: 'Low', riskColor: GRN, source: 'Internal asset', owner: 'Wireless Team', actionLabel: 'View',
    riskTitle: 'No active issues',
    riskDesc: 'Access point is healthy and supported.',
    recommended: 'No action required. Continue routine monitoring.',
    overview: [
      { k: 'Serial', v: 'AIR4800SF21' }, { k: 'Environment', v: 'Access' }, { k: 'Owner', v: 'Wireless Team' },
      { k: 'Source', v: 'ServiceNow CMDB' }, { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: '30 min ago' },
    ],
  },
  {
    id: 'a8', host: 'CORE-CHI-01', parsed: 98, model: 'Juniper QFX5120', version: '22.4R1.10',
    location: 'Chicago DC', zone: 'Production', zoneColor: GRN,
    condition: 'Degrading', condColor: RED, condMeta: 'CRC errors +12%', spark: true,
    lifecycle: 'EOL in 31 days', lifeColor: RED, segN: 9, lifecycleMonths: 1,
    deps: 16, depsLabel: 'downstream', risk: 'Critical', riskColor: RED, source: 'Vendor advisory', owner: 'Network Ops', actionLabel: 'Investigate',
    riskTitle: 'Rising CRC errors + imminent EOL',
    riskDesc: 'CRC errors are climbing and the device reaches EOL in 31 days.',
    recommended: 'Prioritize replacement; CRC trend indicates degrading optics or backplane.',
    overview: [
      { k: 'Serial', v: 'QFX5120CH01' }, { k: 'Environment', v: 'Production' }, { k: 'Owner', v: 'Network Ops' },
      { k: 'Source', v: 'ServiceNow CMDB' }, { k: 'Open ticket', v: 'INC0017501' }, { k: 'Last synced', v: '6 min ago' },
    ],
  },
];

/* Additional governed assets so the inventory shows a full page (25+ rows)
 * covering every lifecycle band — Critical (≤6mo) · High (6–12) · Medium
 * (12–18) · Healthy (>18) — for verifying the indicator + filters. */
interface AssetSeed {
  host: string; model: string; version: string; location: string; zone: AssetZone;
  months: number; cond: 'Healthy' | 'Degrading' | 'Anomaly'; risk: AssetRisk;
  source: AssetSource; deps: number; owner: string;
}

const zoneColorOf = (z: AssetZone) => (z === 'Production' ? GRN : z === 'DMZ' ? AMB : BLU);
const riskColorOf = (r: AssetRisk) => (r === 'Critical' ? RED : r === 'High' ? AMB : r === 'Medium' ? YEL : GRN);
const condOf = (c: AssetSeed['cond']) =>
  c === 'Degrading' ? { condition: 'Degrading', condColor: RED, condMeta: 'CPU utilization 79%', spark: true }
  : c === 'Anomaly' ? { condition: 'Anomaly detected', condColor: YEL, condMeta: 'Interface flaps', spark: true }
  : { condition: 'Healthy', condColor: GRN, condMeta: 'No active issues', spark: false };
function lifeText(months: number): { lifecycle: string; lifeColor: string } {
  if (months <= 0) return { lifecycle: 'End of Support', lifeColor: RED };
  if (months <= 6) return { lifecycle: `EOL in ${Math.round(months * 30)} days`, lifeColor: RED };
  if (months <= 18) return { lifecycle: `EOL in ${months} months`, lifeColor: 'var(--ai-text-body)' };
  return { lifecycle: 'Supported', lifeColor: 'var(--ai-text-body)' };
}

const assetSeeds: AssetSeed[] = [
  // Critical (≤ 6 months / expired)
  { host: 'CORE-SW-NYC-02', model: 'Cisco C9300-48P', version: '17.9.3', location: 'New York DC', zone: 'Production', months: 0, cond: 'Degrading', risk: 'Critical', source: 'Vendor advisory', deps: 14, owner: 'Network Ops' },
  { host: 'DIST-DAL-09', model: 'Cisco Catalyst 9500', version: '17.6.5', location: 'Dallas DC', zone: 'Production', months: 4, cond: 'Degrading', risk: 'Critical', source: 'Vendor advisory', deps: 11, owner: 'Network Ops' },
  { host: 'FW-DMZ-NYC-03', model: 'Palo Alto PA-5220', version: '10.2.4', location: 'New York DC', zone: 'DMZ', months: 6, cond: 'Anomaly', risk: 'Critical', source: 'Vendor advisory', deps: 9, owner: 'Security Eng' },
  { host: 'CORE-LON-02', model: 'Juniper QFX5120', version: '22.4R1.10', location: 'London DC', zone: 'Production', months: 2, cond: 'Degrading', risk: 'Critical', source: 'Vendor advisory', deps: 15, owner: 'Network Ops' },
  // High (6–12 months)
  { host: 'AGG-CHI-04', model: 'Cisco Catalyst 9500', version: '17.9.4', location: 'Chicago', zone: 'Production', months: 8, cond: 'Healthy', risk: 'High', source: 'Vendor advisory', deps: 7, owner: 'Sarah M.' },
  { host: 'FW-CHI-08', model: 'FortiGate 600F', version: '7.2.8', location: 'Chicago', zone: 'DMZ', months: 10, cond: 'Healthy', risk: 'High', source: 'Vendor advisory', deps: 6, owner: 'Security Eng' },
  { host: 'EDGE-SFO-05', model: 'Palo Alto PA-3220', version: '11.1.2', location: 'San Francisco', zone: 'Production', months: 11, cond: 'Degrading', risk: 'High', source: 'Vendor advisory', deps: 5, owner: 'James L.' },
  { host: 'WLC-LON-03', model: 'Cisco Catalyst 9800', version: '17.9.5', location: 'London DC', zone: 'Production', months: 7, cond: 'Healthy', risk: 'High', source: 'Internal asset', deps: 4, owner: 'Wireless Team' },
  // Medium (12–18 months)
  { host: 'ACCESS-PHX-14', model: 'Aruba CX 6300M', version: '10.09', location: 'Phoenix', zone: 'Access', months: 14, cond: 'Anomaly', risk: 'Medium', source: 'Internal asset', deps: 3, owner: 'Field Services' },
  { host: 'DIST-SEA-06', model: 'Arista 7050X3', version: '4.29.3M', location: 'Seattle', zone: 'Production', months: 16, cond: 'Healthy', risk: 'Medium', source: 'Internal asset', deps: 5, owner: 'Network Ops' },
  { host: 'ACCESS-AUS-21', model: 'Cisco Aironet 4800', version: '17.6.4', location: 'Austin', zone: 'Access', months: 13, cond: 'Healthy', risk: 'Medium', source: 'Internal asset', deps: 2, owner: 'Wireless Team' },
  { host: 'AGG-TOR-07', model: 'Juniper MX204', version: '21.4R3', location: 'Toronto', zone: 'Production', months: 18, cond: 'Anomaly', risk: 'Medium', source: 'Internal asset', deps: 6, owner: 'Network Ops' },
  // Healthy (> 18 months)
  { host: 'CORE-FRA-01', model: 'Arista 7280R3', version: '4.30.1F', location: 'Frankfurt', zone: 'Production', months: 24, cond: 'Healthy', risk: 'Low', source: 'Internal asset', deps: 9, owner: 'Network Ops' },
  { host: 'ACCESS-MIA-33', model: 'HPE Aruba 2930F', version: '16.10', location: 'Miami', zone: 'Access', months: 30, cond: 'Healthy', risk: 'Low', source: 'Internal asset', deps: 1, owner: 'Field Services' },
  { host: 'DIST-BOS-11', model: 'Cisco Catalyst 9300', version: '17.12.2', location: 'Boston', zone: 'Production', months: 26, cond: 'Healthy', risk: 'Low', source: 'Internal asset', deps: 4, owner: 'Network Ops' },
  { host: 'FW-SYD-02', model: 'Check Point 5800', version: 'R81.20', location: 'Sydney', zone: 'DMZ', months: 34, cond: 'Healthy', risk: 'Low', source: 'Internal asset', deps: 3, owner: 'Security Eng' },
  { host: 'EDGE-TOK-08', model: 'Palo Alto PA-3220', version: '11.1.3', location: 'Tokyo', zone: 'Production', months: 42, cond: 'Healthy', risk: 'Low', source: 'Internal asset', deps: 5, owner: 'James L.' },
  { host: 'ACCESS-DEN-27', model: 'Aruba CX 6300M', version: '10.11', location: 'Denver', zone: 'Access', months: 22, cond: 'Healthy', risk: 'Low', source: 'Internal asset', deps: 2, owner: 'Field Services' },
];

const extraAssets: Asset[] = assetSeeds.map((s, i) => {
  const c = condOf(s.cond);
  const lt = lifeText(s.months);
  const serial = `SN${(0xA1B2 + i * 0x1F).toString(16).toUpperCase()}`;
  return {
    id: `a${i + 9}`, host: s.host, parsed: [100, 98, 92][i % 3], model: s.model, version: s.version,
    location: s.location, zone: s.zone, zoneColor: zoneColorOf(s.zone),
    condition: c.condition, condColor: c.condColor, condMeta: c.condMeta, spark: c.spark,
    lifecycle: lt.lifecycle, lifeColor: lt.lifeColor, segN: 0, lifecycleMonths: s.months,
    deps: s.deps, depsLabel: s.deps > 10 ? 'downstream' : 'dependencies',
    risk: s.risk, riskColor: riskColorOf(s.risk), source: s.source, owner: s.owner,
    actionLabel: s.risk === 'Critical' ? 'Investigate' : 'View',
    riskTitle: `${c.condition} · ${lt.lifecycle}`,
    riskDesc: `${s.host} is currently ${c.condition.toLowerCase()} with lifecycle status "${lt.lifecycle}".`,
    recommended: 'Review lifecycle exposure and plan a coordinated remediation.',
    overview: [
      { k: 'Serial', v: serial }, { k: 'Environment', v: s.zone }, { k: 'Owner', v: s.owner },
      { k: 'Source', v: s.source === 'Vendor advisory' ? 'ServiceNow CMDB' : 'Splunk' },
      { k: 'Open ticket', v: '—' }, { k: 'Last synced', v: `${(i % 25) + 2} min ago` },
    ],
  };
});

export const assets: Asset[] = [...coreAssets, ...extraAssets];

export const RISK_STYLES: Record<Asset['risk'], { bg: string; color: string }> = {
  Critical: { bg: 'var(--vd-red-bg)', color: 'var(--vd-red-text)' },
  High: { bg: 'var(--vd-orange-bg)', color: 'var(--vd-orange-text)' },
  Medium: { bg: 'var(--vd-amber-bg)', color: 'var(--vd-amber-text)' },
  Low: { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
};

/* ============================================================================
 * Signal ↔ asset map
 * --------------------------------------------------------------------------
 * The evidence layer that joins EXTERNAL vendor intelligence (security
 * advisories + lifecycle milestones) to INTERNAL governed assets. Grain is
 * one row per signal↔asset link. Only links where a signal's affected
 * platform AND version match a deployed asset are represented.
 *
 * The dataset below is generated deterministically so the derived aggregates
 * (affected assets / advisories / lifecycle milestones / links) are computed
 * from the same rows the table renders — no hand-authored totals that could
 * drift from the table. Totals reconcile with the other tabs; see
 * SIGNAL_MAP_NOTES for the two places the original mock disagreed.
 * ==========================================================================*/

export const SIGNAL_SEVERITY_STYLES: Record<SignalSeverity, { bg: string; color: string }> = {
  Critical: { bg: 'var(--vd-red-bg)', color: 'var(--vd-red-text)' },
  High: { bg: 'var(--vd-orange-bg)', color: 'var(--vd-orange-text)' },
  Medium: { bg: 'var(--vd-amber-bg)', color: 'var(--vd-amber-text)' },
  Low: { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
};

// Signal type is a category, not a severity — use two equal-weight,
// non-alarming hues (violet vs teal) so neither reads as higher priority
// and they don't collide with the red/amber/green severity scale.
export const SIGNAL_KIND_STYLES: Record<SignalKind, { bg: string; color: string }> = {
  Advisory: { bg: '#F1ECFB', color: '#6A3FC0' },
  Lifecycle: { bg: '#E2F1F5', color: '#0F6E8A' },
};

/** Sort rank for severity (most severe first). */
export const SEVERITY_RANK: Record<SignalSeverity, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

interface SigTemplate {
  kind: SignalKind;
  signalId: string;
  severity: SignalSeverity;
  vendor: string;
  platform: string;
  affectedPlatform: string;
  affectedVersions: string;
  published: string;
  sourceUrl: string;
  whyAffected: string;
  summary: string;
  /** running-version pool cycled across the asset links for this signal */
  versions: string[];
}

const advisoryTemplates: SigTemplate[] = [
  {
    kind: 'Advisory',
    signalId: 'FEED-cisco-sa-20190513-secureboot',
    severity: 'High',
    vendor: 'Cisco',
    platform: 'Cisco Catalyst 9500',
    affectedPlatform: 'Cisco Catalyst 9500',
    affectedVersions: 'See advisory',
    published: '2019-05-13',
    sourceUrl:
      'https://sec.cloudapps.cisco.com/security/center/content/CiscoSecurityAdvisory/cisco-sa-20190513-secureboot',
    whyAffected: 'Affected versions deployed and no limiting condition',
    summary:
      "A vulnerability in the logic that handles access control to one of the hardware components in Cisco's proprietary Secure Boot implementation could allow an authenticated, local attacker to write a modified firmware image to the component. This vulnerability affects multiple Cisco products that support hardware-based Secure Boot functionality. The vulnerability is due to an improper check on the area of code that manages on-premise updates to a Field Programmable Gate Array (FPGA) part of the Secure Boot hardware implementation. An attacker with elevated privileges and access to the underlying operating system that is running on the affected device could exploit this vulnerability by writing a modified firmware image to the FPGA. A successful exploit could either cause the device to become unusable (and require a hardware replacement) or allow tampering with the Secure Boot verification process, which under some circumstances may allow the attacker to install and boot a malicious software image. Cisco will release software updates that address this vulnerability. There are no workarounds that address this vulnerability.",
    versions: ['17.9.4', '17.12.2'],
  },
  {
    kind: 'Advisory',
    signalId: 'FEED-cisco-sa-20230419-iosxe-webui',
    severity: 'Critical',
    vendor: 'Cisco',
    platform: 'Cisco IOS XE',
    affectedPlatform: 'Cisco IOS XE',
    affectedVersions: '17.6.5, 17.9.4',
    published: '2023-04-19',
    sourceUrl:
      'https://sec.cloudapps.cisco.com/security/center/content/CiscoSecurityAdvisory/cisco-sa-iosxe-webui-privesc',
    whyAffected: 'Web UI reachable on a deployed, affected software release',
    summary:
      'A vulnerability in the web UI feature of Cisco IOS XE Software could allow an unauthenticated, remote attacker to create an account on an affected system with privilege level 15 access, then use that account to gain control of the affected system. The vulnerability exists because the web UI is exposed to untrusted networks on affected releases. An attacker could exploit this by submitting crafted requests to the web UI. A successful exploit could allow the attacker to run arbitrary commands with root privileges. Administrators are advised to disable the HTTP Server feature on internet-facing systems and apply the fixed release as soon as it is available.',
    versions: ['17.6.5', '17.9.4'],
  },
  {
    kind: 'Advisory',
    signalId: 'FEED-fortinet-fg-ir-2024-013',
    severity: 'High',
    vendor: 'Fortinet',
    platform: 'FortiGate 600F',
    affectedPlatform: 'FortiGate 600F',
    affectedVersions: '7.2.8 and earlier',
    published: '2024-03-12',
    sourceUrl: 'https://www.fortiguard.com/psirt/FG-IR-2024-013',
    whyAffected: 'SSL-VPN enabled on a deployed, affected FortiOS build',
    summary:
      'A stack-based buffer overflow in the SSL-VPN component of FortiOS may allow a remote, unauthenticated attacker to execute arbitrary code or commands via specially crafted requests. Devices with the SSL-VPN feature enabled are affected. Fortinet recommends upgrading to a fixed FortiOS build; as an interim mitigation, disable SSL-VPN until the upgrade can be scheduled. This advisory was matched against deployed FortiGate assets running affected FortiOS releases.',
    versions: ['7.2.8', '7.4.3'],
  },
  {
    kind: 'Advisory',
    signalId: 'FEED-paloalto-pan-sa-2024-0011',
    severity: 'Medium',
    vendor: 'Palo Alto',
    platform: 'Palo Alto PA-3220',
    affectedPlatform: 'Palo Alto PA-3220',
    affectedVersions: '11.1.x, 10.2.x',
    published: '2024-02-08',
    sourceUrl: 'https://security.paloaltonetworks.com/PAN-SA-2024-0011',
    whyAffected: 'Management interface reachable on an affected PAN-OS release',
    summary:
      'An improper neutralization of special elements in the PAN-OS management web interface may allow an authenticated administrator to disclose limited configuration information. Palo Alto Networks recommends restricting management interface access to trusted internal hosts and upgrading to a fixed PAN-OS maintenance release. The advisory was matched against deployed PA-series firewalls running affected PAN-OS releases.',
    versions: ['11.1.2-h4', '10.2.9'],
  },
  {
    kind: 'Advisory',
    signalId: 'FEED-juniper-jsa-2023-1179',
    severity: 'High',
    vendor: 'Juniper',
    platform: 'Juniper QFX5120',
    affectedPlatform: 'Juniper QFX5120',
    affectedVersions: '22.4R1 and earlier',
    published: '2023-11-02',
    sourceUrl: 'https://supportportal.juniper.net/JSA-2023-1179',
    whyAffected: 'Affected Junos OS release deployed on a governed switch',
    summary:
      'An out-of-bounds write vulnerability in the packet-forwarding engine of Junos OS on QFX5120 platforms may allow an adjacent, unauthenticated attacker to cause a Denial of Service (DoS) via crafted traffic. Continued receipt of the malicious frames sustains the outage. Juniper has released fixed Junos OS releases; there are no known workarounds other than upgrading. The advisory was matched against deployed QFX5120 switches running affected Junos OS releases.',
    versions: ['22.4R1.10', '21.4R3'],
  },
  {
    kind: 'Advisory',
    signalId: 'FEED-aruba-cx-2024-004',
    severity: 'Medium',
    vendor: 'Aruba',
    platform: 'Aruba CX 6300M',
    affectedPlatform: 'Aruba CX 6300M',
    affectedVersions: '10.09.x, 10.11.x',
    published: '2024-05-20',
    sourceUrl: 'https://www.arubanetworks.com/assets/alert/ARUBA-PSA-2024-004.txt',
    whyAffected: 'Affected AOS-CX firmware deployed on an access-layer switch',
    summary:
      'An authenticated command-injection vulnerability in the AOS-CX command-line interface on Aruba CX 6300M switches may allow a privileged user to execute arbitrary commands on the underlying operating system. HPE Aruba Networking recommends upgrading to a fixed AOS-CX firmware release and limiting CLI access to trusted administrators. The advisory was matched against deployed CX 6300M switches running affected firmware.',
    versions: ['10.09', '10.11'],
  },
];

const LC_PLATFORMS: Array<{ vendor: string; platform: string; model: string; versions: string[] }> = [
  { vendor: 'Cisco', platform: 'Cisco Catalyst 9300', model: 'c9300', versions: ['17.6.5', '17.9.4'] },
  { vendor: 'Cisco', platform: 'Cisco Catalyst 9500', model: 'c9500', versions: ['17.9.4', '17.12.2'] },
  { vendor: 'Cisco', platform: 'Cisco ASR 1001-X', model: 'asr1001x', versions: ['16.12.10', '17.3.6'] },
  { vendor: 'Cisco', platform: 'Cisco Nexus 9336C', model: 'n9336c', versions: ['9.3(10)', '10.2(5)'] },
  { vendor: 'Cisco', platform: 'Cisco Aironet 4800', model: 'air4800', versions: ['17.6.4', '17.9.3'] },
  { vendor: 'Juniper', platform: 'Juniper QFX5120', model: 'qfx5120', versions: ['22.4R1.10', '21.4R3'] },
  { vendor: 'Juniper', platform: 'Juniper MX204', model: 'mx204', versions: ['21.2R3', '22.2R2'] },
  { vendor: 'Fortinet', platform: 'FortiGate 600F', model: 'fg600f', versions: ['7.2.8', '7.4.3'] },
  { vendor: 'Palo Alto', platform: 'Palo Alto PA-3220', model: 'pa3220', versions: ['11.1.2-h4', '10.2.9'] },
  { vendor: 'Aruba', platform: 'Aruba CX 6300M', model: 'cx6300m', versions: ['10.09', '10.11'] },
];

const LC_MILESTONES: Array<{
  code: string;
  label: string;
  severity: SignalSeverity;
  why: string;
  tail: string;
}> = [
  {
    code: 'eos',
    label: 'End of Sale',
    severity: 'Medium',
    why: 'Deployed model has passed its end-of-sale milestone',
    tail: 'is no longer available for purchase. Migration planning is recommended before the remaining support milestones lapse.',
  },
  {
    code: 'eosw',
    label: 'End of SW Maintenance',
    severity: 'High',
    why: 'Software maintenance for the deployed model has ended',
    tail: 'no longer receives maintenance software releases, so security fixes will not be published for this platform.',
  },
  {
    code: 'ldos',
    label: 'Last Date of Support',
    severity: 'High',
    why: 'Deployed model is approaching its last date of support',
    tail: 'reaches its last date of support, after which no hardware or software support will be provided by the vendor.',
  },
];

function eoxUrl(vendor: string): string {
  switch (vendor) {
    case 'Juniper':
      return 'https://support.juniper.net/support/eol/';
    case 'Fortinet':
      return 'https://docs.fortinet.com/document/fortigate/end-of-life';
    case 'Palo Alto':
      return 'https://www.paloaltonetworks.com/services/support/end-of-life-announcements';
    case 'Aruba':
      return 'https://www.arubanetworks.com/support-services/end-of-life/';
    default:
      return 'https://www.cisco.com/c/en/us/products/eos-eol-listing.html';
  }
}

const lifecycleTemplates: SigTemplate[] = LC_PLATFORMS.flatMap((p, pi) =>
  LC_MILESTONES.map((m, mi) => ({
    kind: 'Lifecycle' as const,
    signalId: `EOX-${p.model}-${m.code}`,
    severity: m.severity,
    vendor: p.vendor,
    platform: p.platform,
    affectedPlatform: p.platform,
    affectedVersions: p.versions.join(', '),
    published: `2023-${String(((pi + mi) % 12) + 1).padStart(2, '0')}-15`,
    sourceUrl: eoxUrl(p.vendor),
    whyAffected: m.why,
    summary: `${m.label} — ${p.platform} ${m.tail} This lifecycle milestone was matched against deployed assets running ${p.versions.join(
      ' and ',
    )}. Governance recommends scheduling a refresh or support extension and creating a lifecycle alert to track remediation.`,
    versions: p.versions,
  })),
);

/** 8 real inventory hosts + generated hosts, 123 distinct in total. */
function buildAffectedHosts(): Array<{ host: string; location: string }> {
  const real: Array<{ host: string; location: string }> = [
    { host: 'CORE-SW-NYC-01', location: 'New York DC' },
    { host: 'WLC-DAL-02', location: 'Dallas DC' },
    { host: 'FW-CHI-07', location: 'Chicago' },
    { host: 'ACCESS-PHX-12', location: 'Phoenix' },
    { host: 'BR-EAST-118-1001', location: 'New York' },
    { host: 'EDGE-LON-04', location: 'London DC' },
    { host: 'AP-SF-221', location: 'San Francisco' },
    { host: 'CORE-CHI-01', location: 'Chicago DC' },
  ];
  const locs = [
    { p: 'nyc', city: 'New York' },
    { p: 'chi', city: 'Chicago' },
    { p: 'dal', city: 'Dallas' },
    { p: 'sfo', city: 'San Francisco' },
    { p: 'lon', city: 'London' },
    { p: 'phx', city: 'Phoenix' },
    { p: 'sea', city: 'Seattle' },
    { p: 'atl', city: 'Atlanta' },
    { p: 'bos', city: 'Boston' },
  ];
  const roles = ['pri', 'sec'];
  const dcs = ['dc1', 'dc2'];
  const TARGET = 123;
  const gen: Array<{ host: string; location: string }> = [];
  let n = 18;
  for (const role of roles) {
    for (const dc of dcs) {
      for (const loc of locs) {
        for (let k = 0; k < 4; k++) {
          if (real.length + gen.length >= TARGET) return [...real, ...gen];
          const num = String(n).padStart(3, '0');
          gen.push({ host: `${loc.p}-${dc}-9500-${role}${num}`, location: loc.city });
          n += 3;
        }
      }
    }
  }
  return [...real, ...gen];
}

const CONTEXTS = ['Datacenter Core', 'Wireless', 'Corporate Campus', 'Retail Branch', 'DMZ Edge', 'Branch WAN'];

function buildSignalLinks(): SignalLink[] {
  const templates = [...advisoryTemplates, ...lifecycleTemplates]; // 6 + 30 = 36
  const hosts = buildAffectedHosts(); // 123 distinct
  const TOTAL = 405;
  const out: SignalLink[] = [];
  for (let i = 0; i < TOTAL; i++) {
    const t = templates[i % templates.length];
    const h = hosts[i % hosts.length];
    // Already linked to an existing lifecycle alert on a slice of high-severity
    // lifecycle rows, so the drawer's "Create lifecycle alert" action is
    // conditionally hidden.
    const linkedAlertId =
      t.kind === 'Lifecycle' && t.severity !== 'Medium' && i % 6 === 0
        ? `ALT-${2000 + (i % 90)}`
        : undefined;
    out.push({
      id: `sl-${i + 1}`,
      kind: t.kind,
      signalId: t.signalId,
      severity: t.severity,
      host: h.host,
      platform: t.platform,
      runningVersion: t.versions[i % t.versions.length],
      businessContext: CONTEXTS[(i + (i % hosts.length)) % CONTEXTS.length],
      vendor: t.vendor,
      location: h.location,
      whyAffected: t.whyAffected,
      summary: t.summary,
      sourceUrl: t.sourceUrl,
      published: t.published,
      affectedPlatform: t.affectedPlatform,
      affectedVersions: t.affectedVersions,
      linkedAlertId,
    });
  }
  return out;
}

export const signalLinks: SignalLink[] = buildSignalLinks();

/** Distinct dropdown option sets, derived from the data. */
export const signalVendors: string[] = Array.from(new Set(signalLinks.map((l) => l.vendor))).sort();
export const signalLocations: string[] = Array.from(new Set(signalLinks.map((l) => l.location))).sort();

/**
 * Aggregates derived from the same rows the table renders. `affectedAssets`
 * is the post-filter population (assets matched by at least one signal);
 * `scanned` is the pre-filter governed total exposed as subtext so the
 * headline never disagrees with the Asset inventory / Verra insight figures.
 */
export const signalKpis = {
  affectedAssets: new Set(signalLinks.map((l) => l.host)).size,
  advisories: new Set(signalLinks.filter((l) => l.kind === 'Advisory').map((l) => l.signalId)).size,
  lifecycle: new Set(signalLinks.filter((l) => l.kind === 'Lifecycle').map((l) => l.signalId)).size,
  links: signalLinks.length,
  scanned: 474,
};

/* ============================================================================
 * Vendor Sources (EXTERNAL) — external vendor intelligence records
 * One row per distinct external signal (advisory or lifecycle milestone),
 * derived from the same templates that drive the Signal ↔ Asset Map so the
 * affected-match counts reconcile. Source attributes the record to the feed
 * that produced it (Cisco PSIRT / Juniper RSS / Cisco EoX / manual upload).
 * ==========================================================================*/
export type VendorRecordType = 'Security Advisory' | 'End of Sale' | 'End of Support' | 'End of Life' | 'Maintenance Notice';
export type VendorFeedSource = 'Cisco PSIRT API' | 'Juniper RSS' | 'Cisco EoX API' | 'Manual Upload';
export interface VendorRecord {
  id: string;
  vendor: string;
  platform: string;
  recordType: VendorRecordType;
  severity: SignalSeverity;
  published: string;
  milestone: string;
  source: VendorFeedSource;
  status: 'Live' | 'Snapshot' | 'Parsed';
  matches: number;
}

const LC_TYPE: Record<string, VendorRecordType> = { eos: 'End of Sale', eosw: 'End of Support', ldos: 'End of Life' };
function vendorSourceOf(kind: SignalKind, vendor: string): VendorFeedSource {
  if (kind === 'Lifecycle') return vendor === 'Cisco' ? 'Cisco EoX API' : 'Manual Upload';
  if (vendor === 'Cisco') return 'Cisco PSIRT API';
  if (vendor === 'Juniper') return 'Juniper RSS';
  return 'Manual Upload';
}
const matchCount = (signalId: string) => signalLinks.filter((l) => l.signalId === signalId).length;

export const vendorRecords: VendorRecord[] = [...advisoryTemplates, ...lifecycleTemplates].map((t) => {
  const lcCode = t.signalId.startsWith('EOX-') ? t.signalId.split('-').pop() ?? '' : '';
  const source = vendorSourceOf(t.kind, t.vendor);
  return {
    id: t.signalId,
    vendor: t.vendor,
    platform: t.platform,
    recordType: t.kind === 'Advisory' ? 'Security Advisory' : (LC_TYPE[lcCode] ?? 'Maintenance Notice'),
    severity: t.severity,
    published: t.published,
    milestone: t.kind === 'Lifecycle' ? (LC_TYPE[lcCode] ?? 'Maintenance') : '—',
    source,
    status: source === 'Manual Upload' ? 'Parsed' : source === 'Cisco PSIRT API' ? 'Live' : 'Snapshot',
    matches: matchCount(t.signalId),
  };
});

export const vendorFeedKpis = {
  recordsIngested: 1744,
  signalsRetained: 6,
  connectedSources: 3,
  lastScan: '2 min ago',
};

/* ============================================================================
 * Internal Inventory (INTERNAL) — source-level governed asset records
 * Derived from the governed `assets`, attributed to the internal system that
 * produced each record (CMDB / telemetry / file import / baseline).
 * ==========================================================================*/
export type InternalSource = 'ServiceNow CMDB' | 'Splunk' | 'File Import' | 'Baseline Inventory';
export interface InternalRecord {
  id: string;
  host: string;
  model: string;
  version: string;
  location: string;
  zone: AssetZone;
  owner: string;
  source: InternalSource;
  quality: number;
  status: 'Governed' | 'Needs review' | 'Unparsed';
  lastUpdated: string;
}

const INTERNAL_SOURCES: InternalSource[] = ['ServiceNow CMDB', 'Splunk', 'File Import', 'Baseline Inventory'];
export const internalRecords: InternalRecord[] = assets.map((a, i) => {
  const overviewSource = a.overview.find((o) => o.k === 'Source')?.v;
  const source: InternalSource = overviewSource === 'ServiceNow CMDB' ? 'ServiceNow CMDB'
    : overviewSource === 'Splunk' ? 'Splunk'
    : INTERNAL_SOURCES[i % INTERNAL_SOURCES.length];
  return {
    id: a.id,
    host: a.host,
    model: a.model,
    version: a.version,
    location: a.location,
    zone: a.zone,
    owner: a.owner,
    source,
    quality: a.parsed,
    status: a.parsed >= 98 ? 'Governed' : a.parsed >= 95 ? 'Needs review' : 'Unparsed',
    lastUpdated: a.overview.find((o) => o.k === 'Last synced')?.v ?? '—',
  };
});

export const internalKpis = {
  totalDevices: 477,
  connectedSources: 2,
  importedAssets: 477,
  dataQuality: '96%',
};

export const vendorFeeds: ConnectedSource[] = [
  { id: 'cisco-psirt', name: 'Cisco PSIRT openVuln', type: 'Cisco · Security advisories', logoText: 'CISCO', logoColor: '#1BA0D6', logoWeight: 700, status: 'Live', records: 1723, lastSynced: 'Last run 7/9/2026, 4:44:42 PM' },
  { id: 'juniper-sirt', name: 'Juniper SIRT (RSS)', type: 'Juniper · Security advisories', logoText: 'JNPR', logoColor: '#0F8354', logoWeight: 700, status: 'Connected', records: 3, lastSynced: 'Last run 7/9/2026, 4:44:44 PM' },
  { id: 'cisco-eox', name: 'Cisco EoX (lifecycle)', type: 'Cisco · Lifecycle milestones', logoText: 'CISCO', logoColor: '#1BA0D6', logoWeight: 700, status: 'Connected', records: 3, lastSynced: 'Last run 7/9/2026, 4:44:45 PM' },
];
