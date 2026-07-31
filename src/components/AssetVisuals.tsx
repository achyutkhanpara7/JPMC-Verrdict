import { lifecycleFromMonths } from '../lib/lifecycle';

/**
 * 10-box lifecycle indicator. Filled boxes carry a glossy band gradient
 * (red / orange / yellow / green) with a soft colour glow; empty boxes are a
 * subtle outlined track. Pass either an explicit `fill`+`color`, or `months`
 * to derive the gradient, glow and status tooltip from the band logic.
 */
export function SegmentBar({ fill, color, months, total = 10 }: { fill?: number; color?: string; months?: number; total?: number }) {
  let f = fill ?? 0;
  let grad: [string, string] = ['var(--ai-sev-gry)', 'var(--ai-sev-gry)'];
  let glow = 'rgba(20,45,80,0.18)';
  let title: string | undefined;
  if (months != null) {
    const info = lifecycleFromMonths(months);
    f = info.fill;
    grad = info.grad;
    glow = info.glow;
    title = info.label;
  } else if (color) {
    grad = [color, color];
  }
  const fillGradient = `linear-gradient(155deg, ${grad[0]} 0%, ${grad[1]} 100%)`;
  return (
    <div
      style={{ display: 'inline-flex', gap: 3, padding: '1px 0' }}
      role="img"
      aria-label={title ? `Lifecycle: ${title}` : undefined}
      title={title}
    >
      {Array.from({ length: total }, (_, i) => {
        const on = i < f;
        const isLead = on && i === f - 1;
        return (
          <span
            key={i}
            style={{
              width: 11,
              height: 11,
              borderRadius: 3,
              // glossy top highlight layered over the band gradient
              background: on
                ? `linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 42%), ${fillGradient}`
                : 'linear-gradient(180deg, #F7F9FC, #EEF2F7)',
              boxShadow: on
                ? `0 1px 2px ${glow}, 0 0 0 0.5px rgba(255,255,255,0.35) inset${isLead ? `, 0 0 6px ${glow}` : ''}`
                : 'inset 0 0 0 1px var(--ai-border-3)',
              transition: 'background .2s ease, box-shadow .2s ease',
            }}
          />
        );
      })}
    </div>
  );
}

export function Sparkline({ color }: { color: string }) {
  return (
    <svg width="52" height="16" viewBox="0 0 52 16" fill="none">
      <polyline points="0,11 7,9 13,12 20,7 26,10 33,5 40,8 46,3 52,4" stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
