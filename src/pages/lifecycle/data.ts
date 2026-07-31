/**
 * Mock data for the Lifecycle & Failure Management module.
 * Kept separate from the page components (project convention). The 8 core
 * devices mirror the governed `assets` sample so cross-screen navigation
 * resolves to real rows.
 */

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export type Condition = 'Degrading' | 'Security advisory' | 'Telemetry anomaly' | 'Healthy';
export type MilestoneState = 'breached' | 'due90' | 'due180' | 'healthy' | 'unknown' | 'none';

export interface RiskDevice {
  id: string;
  host: string;
  model: string;
  version: string;
  location: string;
  environment: string;
  parsed: number;
  condition: Condition;
  conditionMeta: string;
  trend: 'up' | 'down' | 'flat';
  lifecycle: string;
  lifecycleMeta: string;
  segFilled: number; // 0..8 lifecycle progress segments filled
  segTone: Severity;
  dependencies: number;
  dependenciesLabel: string;
  criticalServices: number;
  risk: Severity;
  owner: string;
  action: 'Investigate' | 'View';
  // investigation detail
  verdict: string;
  aiConfidence: number;
  packetLoss: string;
  supportEnds: string;
  eolNoticeReached: boolean;
}

const sevColorMap: Record<Severity, { color: string; bg: string; border: string }> = {
  Critical: { color: 'var(--vd-red-text)', bg: 'var(--vd-red-bg)', border: 'var(--vd-red-border)' },
  High: { color: 'var(--vd-orange-text)', bg: 'var(--vd-orange-bg)', border: 'var(--vd-orange-border)' },
  Medium: { color: 'var(--vd-amber-text)', bg: 'var(--vd-amber-bg)', border: 'var(--vd-amber-border)' },
  Low: { color: 'var(--vd-green-text)', bg: 'var(--vd-green-bg)', border: 'var(--vd-green-border)' },
};
export function sevStyle(s: Severity) {
  return sevColorMap[s];
}

export const conditionTone: Record<Condition, Severity> = {
  Degrading: 'Critical',
  'Security advisory': 'High',
  'Telemetry anomaly': 'Medium',
  Healthy: 'Low',
};

export const riskDevices: RiskDevice[] = [
  {
    id: 'd1', host: 'CORE-SW-NYC-01', model: 'Cisco C9300-48P', version: '17.9.3', location: 'New York DC', environment: 'Production',
    parsed: 98, condition: 'Degrading', conditionMeta: 'Packet loss +34%', trend: 'up', lifecycle: 'EOL in 62 days', lifecycleMeta: '18-month notice reached',
    segFilled: 6, segTone: 'Critical', dependencies: 18, dependenciesLabel: 'downstream', criticalServices: 2, risk: 'Critical', owner: 'Network Ops', action: 'Investigate',
    verdict: 'Failure signal + EOL collision', aiConfidence: 91, packetLoss: '+34%', supportEnds: '62 days', eolNoticeReached: true,
  },
  {
    id: 'd2', host: 'WLC-DAL-02', model: 'Cisco Catalyst 9800', version: '17.9.5', location: 'Dallas DC', environment: 'Production',
    parsed: 100, condition: 'Security advisory', conditionMeta: 'No active issues', trend: 'flat', lifecycle: 'Security advisory', lifecycleMeta: 'Advisory open',
    segFilled: 3, segTone: 'High', dependencies: 4, dependenciesLabel: 'dependencies', criticalServices: 1, risk: 'High', owner: 'Sarah M.', action: 'View',
    verdict: 'Vendor security advisory', aiConfidence: 84, packetLoss: '—', supportEnds: '—', eolNoticeReached: false,
  },
  {
    id: 'd3', host: 'FW-CHI-07', model: 'FortiGate 600F', version: '7.2.8', location: 'Chicago', environment: 'Production',
    parsed: 100, condition: 'Healthy', conditionMeta: 'No active issues', trend: 'flat', lifecycle: 'EOL in 94 days', lifecycleMeta: 'Approaching EOL',
    segFilled: 4, segTone: 'High', dependencies: 12, dependenciesLabel: 'dependencies', criticalServices: 1, risk: 'High', owner: 'Security Eng', action: 'View',
    verdict: 'EOL approaching', aiConfidence: 78, packetLoss: '—', supportEnds: '94 days', eolNoticeReached: true,
  },
  {
    id: 'd4', host: 'ACCESS-PHX-12', model: 'Aruba CX 6300M', version: '10.09', location: 'Phoenix', environment: 'Access',
    parsed: 92, condition: 'Telemetry anomaly', conditionMeta: 'Interface flaps', trend: 'up', lifecycle: 'Supported', lifecycleMeta: 'Within support',
    segFilled: 3, segTone: 'Medium', dependencies: 2, dependenciesLabel: 'dependencies', criticalServices: 0, risk: 'Medium', owner: 'Field Services', action: 'View',
    verdict: 'Telemetry anomaly', aiConfidence: 66, packetLoss: '—', supportEnds: '—', eolNoticeReached: false,
  },
  {
    id: 'd5', host: 'EDGE-LON-04', model: 'Palo Alto PA-3220', version: '11.1.2-h4', location: 'London DC', environment: 'Production',
    parsed: 100, condition: 'Degrading', conditionMeta: 'CPU utilization 82%', trend: 'up', lifecycle: 'EOL in 153 days', lifecycleMeta: 'Approaching EOL',
    segFilled: 3, segTone: 'High', dependencies: 6, dependenciesLabel: 'dependencies', criticalServices: 1, risk: 'High', owner: 'James L.', action: 'View',
    verdict: 'Degrading condition', aiConfidence: 73, packetLoss: '—', supportEnds: '153 days', eolNoticeReached: false,
  },
  {
    id: 'd6', host: 'BR-EAST-118-1001', model: 'Cisco ASR 1001-X', version: '16.12.10', location: 'New York', environment: 'DMZ',
    parsed: 100, condition: 'Healthy', conditionMeta: 'No active issues', trend: 'flat', lifecycle: 'Supported', lifecycleMeta: 'Within support',
    segFilled: 4, segTone: 'Low', dependencies: 8, dependenciesLabel: 'dependencies', criticalServices: 1, risk: 'Low', owner: 'Network Ops', action: 'View',
    verdict: 'No active risk', aiConfidence: 62, packetLoss: '—', supportEnds: '—', eolNoticeReached: false,
  },
  {
    id: 'd7', host: 'AP-SF-221', model: 'Cisco Aironet 4800', version: '17.6.4', location: 'San Francisco', environment: 'Access',
    parsed: 92, condition: 'Healthy', conditionMeta: 'No active issues', trend: 'flat', lifecycle: 'Supported', lifecycleMeta: 'Within support',
    segFilled: 2, segTone: 'Low', dependencies: 1, dependenciesLabel: 'dependency', criticalServices: 0, risk: 'Low', owner: 'Wireless Team', action: 'View',
    verdict: 'No active risk', aiConfidence: 58, packetLoss: '—', supportEnds: '—', eolNoticeReached: false,
  },
  {
    id: 'd8', host: 'CORE-CHI-01', model: 'Juniper QFX5120', version: '22.4R1.10', location: 'Chicago DC', environment: 'Production',
    parsed: 98, condition: 'Degrading', conditionMeta: 'CRC errors +12%', trend: 'up', lifecycle: 'EOL in 31 days', lifecycleMeta: '18-month notice reached',
    segFilled: 7, segTone: 'Critical', dependencies: 16, dependenciesLabel: 'downstream', criticalServices: 2, risk: 'Critical', owner: 'Network Ops', action: 'Investigate',
    verdict: 'Failure signal + EOL collision', aiConfidence: 89, packetLoss: '+12%', supportEnds: '31 days', eolNoticeReached: true,
  },
];

/* Risk Queue headline KPIs */
export const riskKpis = [
  { key: 'critical', label: 'Critical', value: '7', sub: '4.4% of at-risk', icon: 'alert', tone: 'Critical' as Severity },
  { key: 'due90', label: 'Due within 90 days', value: '24', sub: '15.0% of at-risk', icon: 'clock', tone: 'High' as Severity },
  { key: 'failure', label: 'Failure signals', value: '11', sub: '6.9% of at-risk', icon: 'pulse', tone: 'Medium' as Severity },
  { key: 'unparsed', label: 'Unparsed', value: '6', sub: '3.8% of at-risk', icon: 'db', tone: 'Low' as Severity },
];

export const riskDistribution = [
  { label: 'Critical', color: 'var(--vd-donut-critical)', value: 7, pct: '4.4%' },
  { label: 'High', color: 'var(--vd-donut-high)', value: 31, pct: '19.4%' },
  { label: 'Medium', color: 'var(--vd-donut-medium)', value: 33, pct: '20.6%' },
  { label: 'Low', color: 'var(--vd-donut-low)', value: 59, pct: '36.9%' },
  { label: 'Unparsed', color: 'var(--ai-purple)', value: 30, pct: '18.8%' },
];

export const upcomingWindows = [
  { label: '0–30 days', devices: 7, pct: '4.4% of at-risk', tone: 'Critical' as Severity, fill: 12 },
  { label: '31–90 days', devices: 24, pct: '15.0% of at-risk', tone: 'High' as Severity, fill: 40 },
  { label: '91–180 days', devices: 31, pct: '19.4% of at-risk', tone: 'Medium' as Severity, fill: 55 },
];

/* ---------------- EOL status ---------------- */
export const eolBanner = {
  platform: 'Cisco Catalyst 9800 WLC',
  serial: 'br-east-118-wlc-00155',
  message: 'threshold breached',
};

export type EolTone = 'neutral' | 'red' | 'amber';
export const eolKpisPrimary: { key: string; label: string; value: number; sub: string; tone: EolTone }[] = [
  { key: 'active', label: 'All active alerts', value: 331, sub: 'Includes advisory alerts', tone: 'neutral' },
  { key: 'breached', label: 'Thresholds breached', value: 148, sub: 'Past-due lifecycle milestones', tone: 'red' },
  { key: 'advance', label: '18-month advance notices', value: 153, sub: 'Proactive planning runway', tone: 'amber' },
];
export type MilestoneIcon = 'clock' | 'shield' | 'alert' | 'layers' | 'bell' | 'doc';
export const eolKpisMilestone: { key: string; label: string; short: string; value: number; icon: MilestoneIcon; accent: string; accentBg: string }[] = [
  { key: 'eos', label: 'EOS (End of Support)', short: 'EOS', value: 43, icon: 'clock', accent: 'var(--vd-amber-text)', accentBg: 'var(--vd-amber-bg)' },
  { key: 'eovs', label: 'EOVS (End of Vendor Support)', short: 'EOVS', value: 145, icon: 'shield', accent: 'var(--vd-orange)', accentBg: 'var(--vd-orange-bg)' },
  { key: 'eol', label: 'EOL (End of Life)', short: 'EOL', value: 9, icon: 'alert', accent: 'var(--vd-red)', accentBg: 'var(--vd-red-bg)' },
  { key: 'nn1', label: 'N/N-1', short: 'N/N-1', value: 3, icon: 'layers', accent: 'var(--vd-primary)', accentBg: 'var(--vd-blue-tint-bg, #EAF1F7)' },
  { key: 'advisory', label: 'Advisory', short: 'Advisory', value: 74, icon: 'doc', accent: '#6A3FC0', accentBg: '#F1ECFB' },
];

export type EolStatus = 'Breached' | '18-mo window' | 'Advisory' | 'Healthy';
export interface EolRow {
  id: string;
  platform: string;
  vendor: string;
  version: string;
  serial: string;
  count: number;
  date: string;
  /** remaining lifecycle months → drives the 10-box indicator band */
  months: number;
  status: EolStatus;
}

const eolSeed: { platform: string; vendor: string; version: string; date: string; status: EolStatus; months: number }[] = [
  // Breached (expired / ≤ a couple months) — Critical
  { platform: 'Cisco Catalyst 9800 WLC', vendor: 'Cisco', version: '17.9.5', date: '2026-07-10', status: 'Breached', months: 0 },
  { platform: 'Cisco Catalyst 9500', vendor: 'Cisco', version: '17.9.4', date: '2026-08-01', status: 'Breached', months: 1 },
  { platform: 'Cisco Catalyst 9300', vendor: 'Cisco', version: '16.12.10', date: '2026-10-30', status: 'Breached', months: 3 },
  { platform: 'Cisco Catalyst 9300', vendor: 'Cisco', version: '16.12.10', date: '2026-11-18', status: 'Breached', months: 4 },
  { platform: 'Juniper MX204', vendor: 'Juniper', version: '21.4R3', date: '2026-12-15', status: 'Breached', months: 5 },
  { platform: 'Cisco Firepower 2130', vendor: 'Cisco', version: '7.2.4', date: '2026-09-20', status: 'Breached', months: 2 },
  // 18-month window — spans High (6–12) and Medium (12–18)
  { platform: 'Cisco ASR 1001-X', vendor: 'Cisco', version: '16.12.10', date: '2027-01-03', status: '18-mo window', months: 8 },
  { platform: 'Cisco ASR 1001-X', vendor: 'Cisco', version: '16.12.10', date: '2027-02-03', status: '18-mo window', months: 9 },
  { platform: 'Dell PowerEdge R740', vendor: 'Dell', version: '2.19.0', date: '2027-02-18', status: '18-mo window', months: 10 },
  { platform: 'Fortinet FortiGate 600F', vendor: 'Fortinet', version: '7.2.8', date: '2027-03-14', status: '18-mo window', months: 11 },
  { platform: 'Juniper MX204', vendor: 'Juniper', version: '21.4R3', date: '2027-05-09', status: '18-mo window', months: 13 },
  { platform: 'Palo Alto PA-3220', vendor: 'Palo Alto', version: '11.1.2-h4', date: '2027-06-21', status: '18-mo window', months: 14 },
  { platform: 'Check Point 5800', vendor: 'Check Point', version: 'R81.20', date: '2027-07-05', status: '18-mo window', months: 15 },
  { platform: 'Cisco Catalyst 9300', vendor: 'Cisco', version: '16.12.10', date: '2027-08-01', status: '18-mo window', months: 16 },
  { platform: 'HPE Aruba 2930F', vendor: 'HPE', version: '16.10', date: '2027-09-01', status: '18-mo window', months: 17 },
  // Advisory — High/Medium runway
  { platform: 'Cisco Catalyst 9800 WLC', vendor: 'Cisco', version: '17.9.5', date: '2027-04-10', status: 'Advisory', months: 9 },
  { platform: 'Palo Alto PA-3220', vendor: 'Palo Alto', version: '11.1.2-h4', date: '2027-05-21', status: 'Advisory', months: 10 },
  { platform: 'Fortinet FortiGate 600F', vendor: 'Fortinet', version: '7.2.8', date: '2027-08-30', status: 'Advisory', months: 12 },
  { platform: 'Cisco Firepower 2130', vendor: 'Cisco', version: '7.2.4', date: '2027-10-30', status: 'Advisory', months: 15 },
  // Healthy (> 18 months) — Green
  { platform: 'Arista 7050X3', vendor: 'Arista', version: '4.29.3M', date: '2028-02-01', status: 'Healthy', months: 24 },
  { platform: 'HPE Aruba 2930F', vendor: 'HPE', version: '16.10', date: '2028-04-12', status: 'Healthy', months: 26 },
  { platform: 'Juniper EX4400', vendor: 'Juniper', version: '22.2R1', date: '2028-06-15', status: 'Healthy', months: 28 },
  { platform: 'Arista 7280R3', vendor: 'Arista', version: '4.30.1F', date: '2028-08-01', status: 'Healthy', months: 30 },
  { platform: 'Palo Alto PA-5220', vendor: 'Palo Alto', version: '11.1.3', date: '2028-09-01', status: 'Healthy', months: 31 },
  { platform: 'Cisco Catalyst 9300', vendor: 'Cisco', version: '17.12.2', date: '2028-10-01', status: 'Healthy', months: 32 },
  { platform: 'Cisco Catalyst 9500', vendor: 'Cisco', version: '17.12.1', date: '2028-12-01', status: 'Healthy', months: 34 },
  { platform: 'Dell PowerEdge R750', vendor: 'Dell', version: '2.20.1', date: '2029-01-01', status: 'Healthy', months: 36 },
  { platform: 'Check Point 6800', vendor: 'Check Point', version: 'R81.20', date: '2029-03-01', status: 'Healthy', months: 40 },
];

export const eolRows: EolRow[] = eolSeed.map((s, i) => {
  const hex = (0x25fb75 + i * 0x9d2f).toString(16).toUpperCase().slice(0, 6).padEnd(6, '0');
  return {
    id: `eol-${i}`,
    platform: s.platform,
    vendor: s.vendor,
    version: s.version,
    serial: `CIS${hex}`,
    count: i % 3 === 0 ? 4 : 2,
    date: s.date,
    months: s.months,
    status: s.status,
  };
});

/* ---------------- Milestone matrix ---------------- */
export interface PlatformRow {
  vendor: string;
  platform: string;
  risk: Severity;
  affectedServices: number;
  devices: number;
  eos: number;
  eovs: number;
  eol: number;
  nn1: number;
  advisory: number;
  failure: number;
}

export const platforms: PlatformRow[] = [
  { vendor: 'Cisco', platform: 'Cisco Catalyst 9300', risk: 'High', affectedServices: 82, devices: 31, eos: 1, eovs: 10, eol: 0, nn1: 0, advisory: 28, failure: 1 },
  { vendor: 'Cisco', platform: 'Cisco Catalyst 9500', risk: 'High', affectedServices: 76, devices: 33, eos: 5, eovs: 15, eol: 0, nn1: 0, advisory: 31, failure: 2 },
  { vendor: 'Cisco', platform: 'Cisco Catalyst 9800 WLC', risk: 'Medium', affectedServices: 48, devices: 33, eos: 2, eovs: 8, eol: 0, nn1: 0, advisory: 32, failure: 0 },
  { vendor: 'Cisco', platform: 'Cisco ASR 1001-X', risk: 'Medium', affectedServices: 41, devices: 25, eos: 0, eovs: 11, eol: 3, nn1: 1, advisory: 11, failure: 0 },
  { vendor: 'Fortinet', platform: 'Fortinet FortiGate 600F', risk: 'Medium', affectedServices: 37, devices: 27, eos: 2, eovs: 12, eol: 1, nn1: 0, advisory: 21, failure: 1 },
  { vendor: 'Juniper', platform: 'Juniper MX204', risk: 'Medium', affectedServices: 29, devices: 32, eos: 1, eovs: 7, eol: 2, nn1: 0, advisory: 18, failure: 0 },
  { vendor: 'Arista', platform: 'Arista 7050X3', risk: 'Low', affectedServices: 26, devices: 36, eos: 0, eovs: 4, eol: 1, nn1: 0, advisory: 9, failure: 0 },
  { vendor: 'Dell', platform: 'Dell PowerEdge R740', risk: 'Low', affectedServices: 21, devices: 18, eos: 0, eovs: 6, eol: 0, nn1: 0, advisory: 6, failure: 0 },
  { vendor: 'HPE', platform: 'HPE Aruba 2930F', risk: 'Low', affectedServices: 18, devices: 16, eos: 0, eovs: 3, eol: 0, nn1: 0, advisory: 5, failure: 0 },
  { vendor: 'Palo Alto', platform: 'Palo Alto PA-3220', risk: 'Low', affectedServices: 17, devices: 12, eos: 0, eovs: 2, eol: 0, nn1: 0, advisory: 4, failure: 0 },
  { vendor: 'Check Point', platform: 'Check Point 5800', risk: 'Low', affectedServices: 15, devices: 10, eos: 0, eovs: 2, eol: 0, nn1: 0, advisory: 3, failure: 0 },
  { vendor: 'Cisco', platform: 'Cisco Firepower 2130', risk: 'Low', affectedServices: 14, devices: 9, eos: 0, eovs: 1, eol: 0, nn1: 0, advisory: 3, failure: 0 },
  { vendor: 'Cisco', platform: 'Cisco Nexus 9336C', risk: 'Critical', affectedServices: 88, devices: 22, eos: 6, eovs: 14, eol: 2, nn1: 1, advisory: 24, failure: 3 },
  { vendor: 'Juniper', platform: 'Juniper EX4400', risk: 'High', affectedServices: 63, devices: 28, eos: 3, eovs: 13, eol: 1, nn1: 0, advisory: 19, failure: 1 },
  { vendor: 'Palo Alto', platform: 'Palo Alto PA-5220', risk: 'High', affectedServices: 57, devices: 15, eos: 2, eovs: 9, eol: 1, nn1: 0, advisory: 22, failure: 2 },
  { vendor: 'Fortinet', platform: 'Fortinet FortiGate 400F', risk: 'Medium', affectedServices: 44, devices: 21, eos: 1, eovs: 10, eol: 0, nn1: 0, advisory: 16, failure: 0 },
  { vendor: 'Cisco', platform: 'Cisco ISR 4451', risk: 'Medium', affectedServices: 39, devices: 24, eos: 2, eovs: 9, eol: 1, nn1: 1, advisory: 13, failure: 1 },
  { vendor: 'Arista', platform: 'Arista 7280R3', risk: 'Medium', affectedServices: 33, devices: 19, eos: 0, eovs: 7, eol: 1, nn1: 0, advisory: 12, failure: 0 },
  { vendor: 'Dell', platform: 'Dell PowerEdge R750', risk: 'Low', affectedServices: 24, devices: 20, eos: 0, eovs: 4, eol: 0, nn1: 0, advisory: 7, failure: 0 },
  { vendor: 'HPE', platform: 'HPE Aruba 6300M', risk: 'Low', affectedServices: 20, devices: 17, eos: 0, eovs: 3, eol: 0, nn1: 0, advisory: 5, failure: 0 },
  { vendor: 'Juniper', platform: 'Juniper SRX340', risk: 'High', affectedServices: 52, devices: 14, eos: 3, eovs: 11, eol: 2, nn1: 0, advisory: 17, failure: 1 },
  { vendor: 'Cisco', platform: 'Cisco Catalyst 9200', risk: 'Medium', affectedServices: 36, devices: 26, eos: 1, eovs: 8, eol: 0, nn1: 1, advisory: 14, failure: 0 },
  { vendor: 'Check Point', platform: 'Check Point 6800', risk: 'Low', affectedServices: 19, devices: 11, eos: 0, eovs: 2, eol: 0, nn1: 0, advisory: 4, failure: 0 },
  { vendor: 'Palo Alto', platform: 'Palo Alto PA-1410', risk: 'Low', affectedServices: 16, devices: 13, eos: 0, eovs: 2, eol: 0, nn1: 0, advisory: 3, failure: 0 },
  { vendor: 'Arista', platform: 'Arista 7060X4', risk: 'Low', affectedServices: 13, devices: 8, eos: 0, eovs: 1, eol: 0, nn1: 0, advisory: 2, failure: 0 },
  { vendor: 'Cisco', platform: 'Cisco Nexus 3548', risk: 'High', affectedServices: 49, devices: 12, eos: 2, eovs: 10, eol: 1, nn1: 0, advisory: 15, failure: 1 },
];

export const exposureByMilestone = [
  { label: 'EOS', value: 29 },
  { label: 'EOVS', value: 92 },
  { label: 'EOL', value: 41 },
  { label: 'Advisory', value: 74 },
  { label: 'Failure', value: 11 },
];

/* ---------------- Alert Center ---------------- */
export interface Bundle {
  id: string;
  title: string;
  icon: 'box' | 'wifi' | 'shield' | 'server';
  compatible: number;
  platform: string;
  combinedRisk: Severity;
  due: string;
  dependencies: number;
  criticalServices: number;
}

export const bundles: Bundle[] = [
  { id: 'b1', title: 'New York core-switch lifecycle remediation', icon: 'box', compatible: 4, platform: 'Cisco Catalyst 9300', combinedRisk: 'High', due: 'Due in 5 days', dependencies: 18, criticalServices: 2 },
  { id: 'b2', title: 'Dallas wireless controllers', icon: 'wifi', compatible: 3, platform: 'Cisco 9800', combinedRisk: 'High', due: 'Due in 12 days', dependencies: 7, criticalServices: 1 },
  { id: 'b3', title: 'QA Juniper maintenance', icon: 'server', compatible: 2, platform: 'Juniper EX4400', combinedRisk: 'Medium', due: 'Due in 21 days', dependencies: 3, criticalServices: 0 },
  { id: 'b4', title: 'Fortinet advisory bundle', icon: 'shield', compatible: 4, platform: 'FortiGate 600F', combinedRisk: 'Medium', due: 'Due in 28 days', dependencies: 6, criticalServices: 1 },
];

export interface IndividualAlert {
  id: string;
  trigger: string;
  triggerIcon: 'clock' | 'shield';
  asset: string;
  assetModel: string;
  context: string;
  team: string;
  horizon: string;
  horizonSub: string;
  priority: Severity;
  risk: string;
  state: 'New' | 'Acknowledged' | 'Authorized';
}

export const individualAlerts: IndividualAlert[] = [
  { id: 'a1', trigger: 'EOL in 31 days', triggerIcon: 'clock', asset: 'CORE-CHI-01', assetModel: 'Cisco Catalyst 9300', context: 'Chicago, IL · Production', team: 'Network Ops', horizon: '31 days', horizonSub: 'Due May 28, 2025', priority: 'High', risk: 'Risk 7.8', state: 'New' },
  { id: 'a2', trigger: 'EOS in 62 days', triggerIcon: 'clock', asset: 'WLC-DAL-02', assetModel: 'Cisco Catalyst 9800', context: 'Dallas, TX · Production', team: 'Wireless Team', horizon: '62 days', horizonSub: 'Due Jun 28, 2025', priority: 'High', risk: 'Risk 6.4', state: 'New' },
  { id: 'a3', trigger: 'Security advisory', triggerIcon: 'shield', asset: 'FW-CHI-07', assetModel: 'FortiGate 600F', context: 'Chicago, IL · Production', team: 'Security Engineering', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Medium', risk: 'Risk 5.1', state: 'Acknowledged' },
  { id: 'a4', trigger: 'EOL in 153 days', triggerIcon: 'clock', asset: 'EDGE-LON-04', assetModel: 'Palo Alto PA-3220', context: 'London, UK · Production', team: 'Network Ops', horizon: '153 days', horizonSub: 'Due Sep 27, 2025', priority: 'Medium', risk: 'Risk 4.8', state: 'New' },
  { id: 'a5', trigger: 'Security advisory', triggerIcon: 'shield', asset: 'AP-SF-221', assetModel: 'Cisco Aironet 4800', context: 'San Francisco, CA · Staging', team: 'Wireless Team', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Low', risk: 'Risk 2.9', state: 'Acknowledged' },
  { id: 'a6', trigger: 'EOL in 180 days', triggerIcon: 'clock', asset: 'BR-EAST-118-1001', assetModel: 'Cisco ASR 1001-X', context: 'New York, NY · Production', team: 'Network Ops', horizon: '180 days', horizonSub: 'Due Oct 24, 2025', priority: 'Medium', risk: 'Risk 4.3', state: 'New' },
  { id: 'a7', trigger: 'EOS in 12 days', triggerIcon: 'clock', asset: 'CORE-LON-02', assetModel: 'Juniper QFX5120', context: 'London, UK · Production', team: 'Network Ops', horizon: '12 days', horizonSub: 'Due May 9, 2025', priority: 'Critical', risk: 'Risk 8.6', state: 'New' },
  { id: 'a8', trigger: 'End of Support reached', triggerIcon: 'clock', asset: 'CORE-SW-NYC-02', assetModel: 'Cisco C9300-48P', context: 'New York, NY · Production', team: 'Network Ops', horizon: 'Expired', horizonSub: 'Past due 8 days', priority: 'Critical', risk: 'Risk 9.1', state: 'New' },
  { id: 'a9', trigger: 'Security advisory', triggerIcon: 'shield', asset: 'FW-DMZ-NYC-03', assetModel: 'Palo Alto PA-5220', context: 'New York, NY · DMZ', team: 'Security Engineering', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Critical', risk: 'Risk 8.2', state: 'Acknowledged' },
  { id: 'a10', trigger: 'EOL in 120 days', triggerIcon: 'clock', asset: 'DIST-DAL-09', assetModel: 'Cisco Catalyst 9500', context: 'Dallas, TX · Production', team: 'Network Ops', horizon: '120 days', horizonSub: 'Due Aug 28, 2025', priority: 'High', risk: 'Risk 6.9', state: 'New' },
  { id: 'a11', trigger: 'EOVS in 240 days', triggerIcon: 'clock', asset: 'AGG-CHI-04', assetModel: 'Cisco Catalyst 9500', context: 'Chicago, IL · Production', team: 'Sarah M.', horizon: '240 days', horizonSub: 'Due Dec 20, 2025', priority: 'High', risk: 'Risk 6.1', state: 'Acknowledged' },
  { id: 'a12', trigger: 'Security advisory', triggerIcon: 'shield', asset: 'FW-CHI-08', assetModel: 'FortiGate 600F', context: 'Chicago, IL · DMZ', team: 'Security Engineering', horizon: '—', horizonSub: 'No lifecycle date', priority: 'High', risk: 'Risk 5.9', state: 'New' },
  { id: 'a13', trigger: 'EOL in 300 days', triggerIcon: 'clock', asset: 'EDGE-SFO-05', assetModel: 'Palo Alto PA-3220', context: 'San Francisco, CA · Production', team: 'James L.', horizon: '300 days', horizonSub: 'Due Mar 2, 2026', priority: 'High', risk: 'Risk 5.6', state: 'Authorized' },
  { id: 'a14', trigger: 'EOVS in 330 days', triggerIcon: 'clock', asset: 'WLC-LON-03', assetModel: 'Cisco Catalyst 9800', context: 'London, UK · Production', team: 'Wireless Team', horizon: '330 days', horizonSub: 'Due Apr 1, 2026', priority: 'High', risk: 'Risk 5.2', state: 'New' },
  { id: 'a15', trigger: 'Telemetry anomaly', triggerIcon: 'shield', asset: 'ACCESS-PHX-14', assetModel: 'Aruba CX 6300M', context: 'Phoenix, AZ · Access', team: 'Field Services', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Medium', risk: 'Risk 4.6', state: 'Acknowledged' },
  { id: 'a16', trigger: 'EOL in 480 days', triggerIcon: 'clock', asset: 'DIST-SEA-06', assetModel: 'Arista 7050X3', context: 'Seattle, WA · Production', team: 'Network Ops', horizon: '480 days', horizonSub: 'Due Aug 30, 2026', priority: 'Medium', risk: 'Risk 4.1', state: 'New' },
  { id: 'a17', trigger: 'EOVS in 540 days', triggerIcon: 'clock', asset: 'AGG-TOR-07', assetModel: 'Juniper MX204', context: 'Toronto, ON · Production', team: 'Network Ops', horizon: '540 days', horizonSub: 'Due Oct 29, 2026', priority: 'Medium', risk: 'Risk 3.8', state: 'Acknowledged' },
  { id: 'a18', trigger: 'Security advisory', triggerIcon: 'shield', asset: 'ACCESS-AUS-21', assetModel: 'Cisco Aironet 4800', context: 'Austin, TX · Access', team: 'Wireless Team', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Medium', risk: 'Risk 3.5', state: 'New' },
  { id: 'a19', trigger: 'EOL in 720 days', triggerIcon: 'clock', asset: 'CORE-FRA-01', assetModel: 'Arista 7280R3', context: 'Frankfurt, DE · Production', team: 'Network Ops', horizon: '720 days', horizonSub: 'Due May 28, 2027', priority: 'Low', risk: 'Risk 2.7', state: 'Authorized' },
  { id: 'a20', trigger: 'Supported', triggerIcon: 'shield', asset: 'ACCESS-MIA-33', assetModel: 'HPE Aruba 2930F', context: 'Miami, FL · Access', team: 'Field Services', horizon: '—', horizonSub: 'Within support', priority: 'Low', risk: 'Risk 2.2', state: 'Authorized' },
  { id: 'a21', trigger: 'EOVS in 780 days', triggerIcon: 'clock', asset: 'DIST-BOS-11', assetModel: 'Cisco Catalyst 9300', context: 'Boston, MA · Production', team: 'Network Ops', horizon: '780 days', horizonSub: 'Due Jul 27, 2027', priority: 'Low', risk: 'Risk 2.0', state: 'Acknowledged' },
  { id: 'a22', trigger: 'Supported', triggerIcon: 'shield', asset: 'FW-SYD-02', assetModel: 'Check Point 5800', context: 'Sydney, AU · DMZ', team: 'Security Engineering', horizon: '—', horizonSub: 'Within support', priority: 'Low', risk: 'Risk 1.8', state: 'Authorized' },
  { id: 'a23', trigger: 'EOL in 900 days', triggerIcon: 'clock', asset: 'EDGE-TOK-08', assetModel: 'Palo Alto PA-3220', context: 'Tokyo, JP · Production', team: 'James L.', horizon: '900 days', horizonSub: 'Due Nov 24, 2027', priority: 'Low', risk: 'Risk 1.5', state: 'Authorized' },
  { id: 'a24', trigger: 'Telemetry anomaly', triggerIcon: 'shield', asset: 'ACCESS-DEN-27', assetModel: 'Aruba CX 6300M', context: 'Denver, CO · Access', team: 'Field Services', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Low', risk: 'Risk 1.3', state: 'New' },
  { id: 'a25', trigger: 'EOS in 45 days', triggerIcon: 'clock', asset: 'CORE-CHI-02', assetModel: 'Juniper QFX5120', context: 'Chicago, IL · Production', team: 'Network Ops', horizon: '45 days', horizonSub: 'Due Jun 11, 2025', priority: 'Critical', risk: 'Risk 7.9', state: 'New' },
  { id: 'a26', trigger: 'Security advisory', triggerIcon: 'shield', asset: 'FW-LAX-05', assetModel: 'FortiGate 600F', context: 'Los Angeles, CA · DMZ', team: 'Security Engineering', horizon: '—', horizonSub: 'No lifecycle date', priority: 'Medium', risk: 'Risk 4.9', state: 'Acknowledged' },
];

export const queueHealth = [
  { label: 'New', color: 'var(--vd-donut-low)', value: 74, pct: '21.8%' },
  { label: 'Acknowledged', color: 'var(--vd-donut-high)', value: 102, pct: '30.1%' },
  { label: 'Ready to bundle', color: 'var(--ai-purple)', value: 18, pct: '5.3%' },
  { label: 'Authorized', color: 'var(--vd-green-strong)', value: 145, pct: '42.8%' },
];

/* Header summary counts per tab */
export const lifecycleSummary = {
  atRisk: 160, activeAlerts: 339,
  new: 74, acknowledged: 102, readyToBundle: 18, authorized: 145,
  platforms: 47, milestoneAlerts: 206, failureSignals: 11,
};

/* Bundle review detail (image 1) */
export const bundleReview = {
  title: 'New York core-switch lifecycle remediation',
  alerts: 4, impact: 'High impact', aiSuggested: true,
  devices: 4, downstream: 18, criticalServices: 2, earliestMilestone: '62 days',
  affectedDevices: [
    { host: 'CORE-SW-NYC-01', condition: 'Failure + EOL', condTone: 'Critical' as Severity, lifecycle: 'End of Support', lifecycleDays: '0 days', deps: 7, depTone: 'Critical' as Severity, confidence: 'High', criticalSvc: 2 },
    { host: 'CORE-SW-NYC-02', condition: 'EOL', condTone: 'High' as Severity, lifecycle: 'End of Support', lifecycleDays: '71 days', deps: 5, depTone: 'High' as Severity, confidence: 'High', criticalSvc: 0 },
    { host: 'CORE-SW-NYC-03', condition: 'EOL', condTone: 'High' as Severity, lifecycle: 'End of Support', lifecycleDays: '84 days', deps: 4, depTone: 'High' as Severity, confidence: 'Medium', criticalSvc: 0 },
    { host: 'CORE-SW-NYC-04', condition: 'Advisory', condTone: 'Medium' as Severity, lifecycle: 'End of Support', lifecycleDays: '153 days', deps: 2, depTone: 'High' as Severity, confidence: 'Medium', criticalSvc: 0 },
  ],
  rationale: [
    'Same platform: Cisco Catalyst 9300',
    'Same location: New York — Same window',
    'Same maintenance window available',
    'Compatible remediation path and process',
  ],
  maintenanceWindow: 'Jul 18, 2025 · 1:00 AM – 3:00 AM CT',
  approvals: 2, approvers: 'Network Ops, Service Owner', evidenceItems: 12,
};
