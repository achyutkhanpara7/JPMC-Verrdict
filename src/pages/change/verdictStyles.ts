import type { CSSProperties } from 'react';
import type { RiskLevel, CheckState, EvidenceState, IssuePriority } from '../../types';

export interface PillStyle {
  bg: string;
  border: string;
  color: string;
  label: string;
}

const GREEN: Omit<PillStyle, 'label'> = { bg: 'var(--vd-green-bg)', border: 'var(--vd-green-border)', color: 'var(--vd-green-text)' };
const AMBER: Omit<PillStyle, 'label'> = { bg: 'var(--vd-amber-bg)', border: 'var(--vd-amber-border)', color: 'var(--vd-amber-text)' };
const RED: Omit<PillStyle, 'label'> = { bg: 'var(--vd-red-bg)', border: 'var(--vd-red-border)', color: 'var(--vd-red-text)' };
const BLUE: Omit<PillStyle, 'label'> = { bg: 'var(--vd-insight-bg)', border: 'var(--vd-insight-border)', color: 'var(--vd-primary)' };

export function riskPill(r: RiskLevel): PillStyle {
  if (r === 'High') return { ...RED, label: 'High' };
  if (r === 'Medium') return { ...AMBER, label: 'Medium' };
  return { ...GREEN, label: 'Low' };
}

export function statePill(s: CheckState): PillStyle {
  if (s === 'Pass') return { ...GREEN, label: 'Pass' };
  if (s === 'Review') return { ...AMBER, label: 'Review' };
  return { ...RED, label: 'Gap' };
}

export function verdictPill(s: CheckState): PillStyle {
  return statePill(s);
}

export function evidencePill(s: EvidenceState): PillStyle {
  if (s === 'Verified') return { ...BLUE, label: 'Verified' };
  return statePill(s);
}

export function priorityDot(p: IssuePriority): string {
  if (p === 'High') return 'var(--vd-red)';
  if (p === 'Medium') return 'var(--vd-orange)';
  return 'var(--vd-donut-low)';
}

/** semantic color of an evidence-check row icon */
export function evidenceIconColor(s: EvidenceState): string {
  if (s === 'Gap') return 'var(--vd-orange)';
  if (s === 'Review') return 'var(--vd-amber-text)';
  return 'var(--vd-green)';
}

export const pillBase: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: 0.2,
  padding: '3px 10px',
  borderRadius: 999,
  whiteSpace: 'nowrap',
};
