export type LifecycleStatus = 'Critical' | 'High' | 'Medium' | 'Healthy';

export interface LifecycleInfo {
  /** whole filled boxes, 1..10 */
  fill: number;
  /** solid status colour (matches the design tokens; used for text) */
  color: string;
  /** [light, deep] gradient stops for the filled segments */
  grad: [string, string];
  /** soft glow colour (rgba) beneath the filled run */
  glow: string;
  status: LifecycleStatus;
  /** short status label ("Critical", "High Risk", …) */
  label: string;
}

const LC_RED = 'var(--vd-red)';
const LC_ORANGE = 'var(--vd-orange)';
const LC_YELLOW = 'var(--vd-amber-text)';
const LC_GREEN = 'var(--vd-green-strong)';

/**
 * Remaining-lifecycle → status, colour, gradient and 10-box fill.
 *   ≤ 6 months   → Critical  · red    · 3 boxes
 *   6–12 months  → High Risk · orange · 5 boxes
 *   12–18 months → Medium    · yellow · 7 boxes
 *   > 18 months  → Healthy   · green  · 8–10 boxes (grows with runway)
 * Expired / End of Support is any value ≤ 0, which also lands in Critical.
 */
export function lifecycleFromMonths(months: number): LifecycleInfo {
  if (months <= 6) return { fill: 3, color: LC_RED, grad: ['#F6685E', '#C62828'], glow: 'rgba(198,40,40,0.40)', status: 'Critical', label: 'Critical' };
  if (months <= 12) return { fill: 5, color: LC_ORANGE, grad: ['#FBA94C', '#E8710A'], glow: 'rgba(232,113,10,0.38)', status: 'High', label: 'High Risk' };
  if (months <= 18) return { fill: 7, color: LC_YELLOW, grad: ['#F6CE55', '#E0A11B'], glow: 'rgba(224,161,27,0.36)', status: 'Medium', label: 'Medium Risk' };
  return { fill: Math.min(10, 8 + Math.floor((months - 18) / 12)), color: LC_GREEN, grad: ['#57C98A', '#188F53'], glow: 'rgba(24,143,83,0.36)', status: 'Healthy', label: 'Healthy' };
}
