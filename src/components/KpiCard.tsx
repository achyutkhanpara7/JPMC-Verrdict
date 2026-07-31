import type { ReactNode } from 'react';

export type KpiTone = 'info' | 'healthy' | 'warning' | 'critical' | 'neutral';

export interface KpiTrend {
  value: string;
  dir: 'up' | 'down' | 'flat';
}

interface KpiCardProps {
  icon: ReactNode;
  /** Legacy: solid icon-square color. Ignored when `tone` is set. */
  iconBg?: string;
  label: string;
  value: string;
  valueColor?: string;
  sub: string;
  subColor?: string;
  iconSize?: number;
  valueSize?: number;
  padding?: string;
  /** Semantic tone — tints the surface, top-accent, and icon gradient. */
  tone?: KpiTone;
  /** Icon-container style when a tone is set. */
  iconVariant?: 'gradient' | 'soft';
  /** Optional trend pill shown beside the value. */
  trend?: KpiTrend;
}

const trendArrow: Record<KpiTrend['dir'], string> = { up: '▲', down: '▼', flat: '—' };

export function KpiCard({
  icon, iconBg, label, value, valueColor, sub, subColor,
  iconSize = 52, valueSize = 32, padding = '20px',
  tone, iconVariant = 'gradient', trend,
}: KpiCardProps) {
  const toned = !!tone;
  const surfaceClass = toned ? ` vd-surface-${tone}` : '';
  const iconClass = toned
    ? `vd-icon-box ${iconVariant === 'soft' ? 'soft ' : ''}${tone}`
    : '';

  return (
    <div
      className={`vd-kpi${surfaceClass}`}
      data-accent={tone || undefined}
      style={{
        background: toned ? undefined : '#fff',
        border: '1px solid var(--vd-border)',
        borderRadius: 16,
        padding,
        display: 'flex',
        gap: 16,
        boxShadow: 'var(--vd-shadow-card)',
      }}
    >
      {toned ? (
        <div
          className={`vd-kpi-icon ${iconClass}`}
          style={{ width: iconSize, height: iconSize, borderRadius: iconSize >= 52 ? 15 : 14 }}
        >
          {icon}
        </div>
      ) : (
        <div
          className="vd-kpi-icon"
          style={{
            flex: '0 0 auto',
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize >= 52 ? 15 : 14,
            background: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25), 0 2px 6px rgba(20,45,80,0.12)',
          }}
        >
          {icon}
        </div>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: 0.5, color: 'var(--vd-text-label)', textTransform: 'uppercase' }}>
          {label}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, flexWrap: 'wrap', marginTop: 2 }}>
          <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: valueSize, color: valueColor ?? 'var(--vd-text-heading)', lineHeight: 1.15 }}>
            {value}
          </span>
          {trend && (
            <span className={`vd-trend ${trend.dir}`} aria-label={`Trend ${trend.dir}: ${trend.value}`}>
              <span aria-hidden="true">{trendArrow[trend.dir]}</span> {trend.value}
            </span>
          )}
        </div>
        <div style={{ fontSize: 12.5, fontWeight: subColor ? 600 : 400, color: subColor ?? 'var(--vd-text-muted)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

export function KpiSkeleton({ height = 118 }: { height?: number }) {
  return <div className="vd-skel" style={{ height }} />;
}
