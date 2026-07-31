import type {
  ChangeRecord,
  ChangeKpi,
  StatStripItem,
  IssueCluster,
  PriorityDriver,
  RiskLevel,
  CheckState,
  ChangeType,
} from '../types';

export const serviceNow = {
  status: 'ServiceNow connected',
  updated: 'Updated 2 min ago',
  lastFullScan: 'Jul 13, 2026 8:45 AM',
  instance: 'https://dev223695.service-now.com',
};

export const changeKpis: ChangeKpi[] = [
  {
    value: '501', label: 'Total changes', delta: '14% vs last 7 days', deltaDir: 'up',
    deltaColor: 'var(--vd-green)', icon: 'changes', iconBg: 'var(--vd-insight-bg)', iconColor: 'var(--vd-primary)',
  },
  {
    value: '135', label: 'Evidence gaps', delta: '6% vs last 7 days', deltaDir: 'down',
    deltaColor: 'var(--vd-green)', icon: 'gap', iconBg: 'var(--vd-orange-bg)', iconColor: 'var(--vd-orange)',
  },
  {
    value: '366', label: 'Needs review', delta: '8% vs last 7 days', deltaDir: 'up',
    deltaColor: 'var(--vd-red)', icon: 'review', iconBg: 'var(--vd-amber-bg)', iconColor: 'var(--vd-amber-text)',
  },
  {
    value: '0', label: 'Fully compliant', delta: 'No change vs last 7 days', deltaDir: 'flat',
    deltaColor: 'var(--vd-text-muted)', icon: 'compliant', iconBg: 'var(--vd-green-bg)', iconColor: 'var(--vd-green)',
  },
];

export const statStrip: StatStripItem[] = [
  { label: 'Assurance posture', value: '27% evidence gap rate', sub: '135 of 501 changes', icon: 'posture' },
  { label: 'Next SLA breach in', value: '2 days', sub: 'At risk changes: 24', icon: 'sla' },
  { label: 'Last full sync', value: 'Jul 13, 9:18 AM', sub: 'ServiceNow → VERRDICT', icon: 'sync' },
];

/* ---- Change records ---- */
interface RecSeed {
  summary: string;
  group: string;
  category: string;
  risk: RiskLevel;
  impl: CheckState;
  test: CheckState;
  verdict: CheckState;
  time: string;
  jira?: string;
}

const seeds: RecSeed[] = [
  { summary: 'Add IP object and rule for Vendor VPN', group: 'EMEA Core Firewall', category: 'Firewall Rule', risk: 'Medium', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '9:12 AM' },
  { summary: 'Update OSPF cost on WAN links', group: 'Global WAN', category: 'Routing', risk: 'Low', impl: 'Pass', test: 'Review', verdict: 'Review', time: '8:58 AM' },
  { summary: 'Upgrade core switches to IOS-XE 17.11.1', group: 'Data Center Core', category: 'Firmware Upgrade', risk: 'High', impl: 'Pass', test: 'Gap', verdict: 'Gap', time: '8:45 AM', jira: 'NG-1' },
  { summary: 'Add new VLAN for Payments segment', group: 'Campus Network', category: 'VLAN', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '8:21 AM' },
  { summary: 'Enable BFD on OSPF neighbors', group: 'Global WAN', category: 'Routing', risk: 'Medium', impl: 'Review', test: 'Review', verdict: 'Review', time: '8:03 AM' },
  { summary: 'Remove unused ACL entries', group: 'EMEA Core Firewall', category: 'Security Policy', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '7:46 AM' },
  { summary: 'Change NTP server address', group: 'Infrastructure Services', category: 'Configuration', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '7:31 AM' },
  { summary: 'Add static route to Partner DC', group: 'Global WAN', category: 'Routing', risk: 'Medium', impl: 'Pass', test: 'Gap', verdict: 'Review', time: '7:10 AM' },
  { summary: 'Rotate TACACS shared secret', group: 'Infrastructure Services', category: 'Security Policy', risk: 'Medium', impl: 'Pass', test: 'Review', verdict: 'Review', time: '6:52 AM' },
  { summary: 'Decommission legacy edge router', group: 'LATAM Access', category: 'Decommission', risk: 'High', impl: 'Pass', test: 'Gap', verdict: 'Gap', time: '6:38 AM' },
  { summary: 'Adjust QoS policy for voice traffic', group: 'Campus Network', category: 'Configuration', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '6:15 AM' },
  { summary: 'Migrate VPN termination to new cluster', group: 'APAC Edge', category: 'Migration', risk: 'High', impl: 'Review', test: 'Gap', verdict: 'Gap', time: '5:58 AM' },
  { summary: 'Patch firewall for CVE-2026-2044', group: 'EMEA Core Firewall', category: 'Security Patch', risk: 'High', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '5:40 AM' },
  { summary: 'Add SVI for new server subnet', group: 'Data Center Core', category: 'Configuration', risk: 'Low', impl: 'Pass', test: 'Review', verdict: 'Review', time: '5:22 AM' },
  { summary: 'Replace power supply on SW-CORE-02', group: 'Data Center Core', category: 'Hardware Replacement', risk: 'Medium', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '5:04 AM' },
  { summary: 'Enable IP SLA for WAN monitoring', group: 'APAC Edge', category: 'Configuration', risk: 'Medium', impl: 'Pass', test: 'Gap', verdict: 'Gap', time: '4:47 AM' },
  { summary: 'Update DHCP scope options', group: 'Campus Network', category: 'Configuration', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '4:29 AM' },
  { summary: 'Add VLAN 210 to distribution switches', group: 'AMER Distribution', category: 'VLAN', risk: 'Medium', impl: 'Pass', test: 'Gap', verdict: 'Gap', time: '4:11 AM' },
  { summary: 'Change management ACL for jump hosts', group: 'Infrastructure Services', category: 'Security Policy', risk: 'Medium', impl: 'Pass', test: 'Review', verdict: 'Review', time: '3:55 AM' },
  { summary: 'Update OSPF timers on core routers', group: 'AMER Distribution', category: 'Routing', risk: 'High', impl: 'Pass', test: 'Gap', verdict: 'Gap', time: '3:38 AM' },
  { summary: 'Add loopback for BGP peering', group: 'Global WAN', category: 'Routing', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '3:20 AM' },
  { summary: 'Refresh wireless controller firmware', group: 'Campus Network', category: 'Firmware Upgrade', risk: 'Medium', impl: 'Pass', test: 'Review', verdict: 'Review', time: '3:02 AM' },
  { summary: 'Tighten egress filtering on DMZ', group: 'EMEA Core Firewall', category: 'Security Policy', risk: 'High', impl: 'Pass', test: 'Gap', verdict: 'Gap', time: '2:44 AM' },
  { summary: 'Add secondary DNS resolver', group: 'Infrastructure Services', category: 'Configuration', risk: 'Low', impl: 'Pass', test: 'Pass', verdict: 'Pass', time: '2:26 AM' },
  { summary: 'Rebalance ECMP paths for LATAM', group: 'LATAM Access', category: 'Routing', risk: 'Medium', impl: 'Pass', test: 'Review', verdict: 'Review', time: '2:08 AM' },
];

const WHY: Record<CheckState, string | undefined> = {
  Pass: undefined,
  Review: 'The evidence is complete but the AI test-plan quality check was inconclusive and needs a manual reviewer sign-off before the change is cleared.',
  Gap: 'The test plan names validation activities but does not define measurable success criteria or rollback validation.',
};

/** ServiceNow change type, derived from the change category. Two values:
 *  urgent/unplanned work → Emergency, everything else → Normal. */
function changeType(category: string): ChangeType {
  if (category === 'Security Patch' || category === 'Decommission' || category === 'Migration' || category === 'Firmware Upgrade') return 'Emergency';
  return 'Normal';
}

export const changeRecords: ChangeRecord[] = seeds.map((s, i) => {
  const id = `CHG00${30001 + i}`;
  const evRef = `EV-${(0x7f3a + i * 37).toString(16).toUpperCase().slice(0, 4)}-${(0x2c91 + i * 53).toString(16).toUpperCase().slice(0, 4)}`;
  return {
    id,
    summary: s.summary,
    group: s.group,
    category: s.category,
    type: changeType(s.category),
    risk: s.risk,
    implementation: s.impl,
    test: s.test,
    // Tier-2 (deep evidence + AI) verification is the gate that drives the
    // verdict: it fails when the change ends in a Gap, flags on Review.
    tier2: s.verdict,
    ai: 'Verified',
    verdict: s.verdict,
    updated: `Jul 13, 2026 ${s.time}`,
    jira: s.jira,
    created: 'Jul 10, 2026 11:32 AM',
    lastScanned: `Jul 13, 2026 ${s.time}`,
    lastUpdated: 'Jul 13, 2026 8:12 AM',
    evidenceRef: evRef,
    whyAttention: WHY[s.verdict],
    checks: [
      { name: 'Risk assessment', state: s.risk === 'High' && s.verdict === 'Gap' ? 'Pass' : 'Pass' },
      { name: 'Implementation plan', state: s.impl },
      { name: 'Test plan', state: s.test },
      { name: 'AI verification', state: 'Verified' },
    ],
    audit: [
      { time: `Jul 13, 2026 ${s.time}`, event: 'Record scanned' },
      { time: `Jul 13, 2026 ${s.time}`, event: 'Rules evaluated' },
      { time: `Jul 13, 2026 ${s.time}`, event: 'AI verification completed' },
    ],
  };
});

/* ---- Risk-ranked issue clusters ---- */
export const issueClusters: IssueCluster[] = [
  {
    id: 'ic-1', priority: 'High', cluster: 'AMER Distribution', affected: 94, failure: 'Missing verification criteria', owner: 'Unassigned', resolveBy: '2 days', slaUrgent: true,
    changes: [
      { id: 'CHG0038291', summary: 'Update OSPF timers on core routers', failedCheck: 'Missing verification criteria', updated: 'Jul 12, 2026 9:21 AM' },
      { id: 'CHG0038274', summary: 'Add VLAN 210 to distribution switches', failedCheck: 'Missing verification criteria', updated: 'Jul 12, 2026 8:44 AM' },
      { id: 'CHG0038248', summary: 'Enable IP SLA for WAN monitoring', failedCheck: 'Missing verification criteria', updated: 'Jul 11, 2026 6:12 PM' },
    ],
  },
  {
    id: 'ic-2', priority: 'High', cluster: 'APAC Edge', affected: 88, failure: 'Weak rollback evidence', owner: 'Maria S.', resolveBy: '3 days', slaUrgent: true,
    changes: [
      { id: 'CHG0038102', summary: 'Migrate VPN termination to new cluster', failedCheck: 'Weak rollback evidence', updated: 'Jul 12, 2026 4:10 PM' },
      { id: 'CHG0038090', summary: 'Failover test for APAC edge pair', failedCheck: 'Weak rollback evidence', updated: 'Jul 12, 2026 2:02 PM' },
    ],
  },
  {
    id: 'ic-3', priority: 'High', cluster: 'EMEA Core Firewall', affected: 79, failure: 'Test-plan quality gap', owner: 'David R.', resolveBy: '5 days', slaUrgent: false,
    changes: [
      { id: 'CHG0037981', summary: 'Tighten egress filtering on DMZ', failedCheck: 'Test-plan quality gap', updated: 'Jul 11, 2026 11:20 AM' },
      { id: 'CHG0037944', summary: 'Add IP object and rule for Vendor VPN', failedCheck: 'Test-plan quality gap', updated: 'Jul 11, 2026 9:05 AM' },
    ],
  },
  {
    id: 'ic-4', priority: 'High', cluster: 'LATAM Access', affected: 74, failure: 'Missing implementation evidence', owner: 'Unassigned', resolveBy: '5 days', slaUrgent: false,
    changes: [
      { id: 'CHG0037820', summary: 'Decommission legacy edge router', failedCheck: 'Missing implementation evidence', updated: 'Jul 10, 2026 3:40 PM' },
      { id: 'CHG0037799', summary: 'Rebalance ECMP paths for LATAM', failedCheck: 'Missing implementation evidence', updated: 'Jul 10, 2026 1:14 PM' },
    ],
  },
  {
    id: 'ic-5', priority: 'Medium', cluster: 'Global Services', affected: 47, failure: 'Missing post-check', owner: 'Sarah M.', resolveBy: '5 weeks', slaUrgent: false,
    changes: [
      { id: 'CHG0037612', summary: 'Add secondary DNS resolver', failedCheck: 'Missing post-check', updated: 'Jul 9, 2026 5:02 PM' },
      { id: 'CHG0037588', summary: 'Change NTP server address', failedCheck: 'Missing post-check', updated: 'Jul 9, 2026 2:48 PM' },
    ],
  },
];

export const priorityDrivers: PriorityDriver[] = [
  { label: 'Test-plan gaps', pct: 42 },
  { label: 'Rollback gaps', pct: 31 },
  { label: 'Post-check gaps', pct: 18 },
];

export const slaAtRisk = { count: 12, label: 'clusters' };
