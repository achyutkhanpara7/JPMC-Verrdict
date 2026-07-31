import type { CSSProperties } from 'react';
import type { Severity } from './data';
import { sevStyle } from './data';

const pill: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600,
  padding: '3px 10px', borderRadius: 999, whiteSpace: 'nowrap',
};

/** Severity badge — dot + label so meaning is never color-only. */
export function SevBadge({ level, subtle }: { level: Severity; subtle?: boolean }) {
  const s = sevStyle(level);
  if (subtle) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: s.color }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flex: '0 0 auto' }} />
        {level}
      </span>
    );
  }
  return <span style={{ ...pill, background: s.bg, border: `1px solid ${s.border}`, color: s.color }}>{level}</span>;
}

const stateStyles: Record<string, { bg: string; color: string }> = {
  New: { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' },
  Acknowledged: { bg: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)' },
  Authorized: { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
};
export function StateBadge({ state }: { state: string }) {
  const s = stateStyles[state] ?? stateStyles.Acknowledged;
  return <span style={{ ...pill, fontSize: 11.5, background: s.bg, color: s.color }}>{state}</span>;
}

/** Confidence / neutral chip. */
export function Chip({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'blue' | 'green' }) {
  const map = {
    neutral: { bg: 'var(--vd-app-bg)', color: 'var(--vd-text-secondary)' },
    blue: { bg: 'var(--vd-blue-tint-bg, #EAF1F7)', color: 'var(--vd-primary)' },
    green: { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' },
  }[tone];
  return <span style={{ ...pill, fontSize: 11.5, background: map.bg, color: map.color }}>{children}</span>;
}

/** Conic-gradient donut built from weighted segments. */
export function Donut({
  segments, total, centerLabel, size = 132,
}: {
  segments: { label: string; color: string; value: number; pct: string }[];
  total: number;
  centerLabel: string;
  size?: number;
}) {
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;
  let acc = 0;
  const stops = segments
    .map((s) => {
      const start = (acc / sum) * 360;
      acc += s.value;
      const end = (acc / sum) * 360;
      return `${s.color} ${start}deg ${end}deg`;
    })
    .join(',');
  const ring = Math.round(size * 0.145);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
      <div
        role="img"
        aria-label={`${centerLabel}: ${segments.map((s) => `${s.label} ${s.value}`).join(', ')}`}
        style={{ flex: '0 0 auto', position: 'relative', width: size, height: size, borderRadius: '50%', background: `conic-gradient(${stops})` }}
      >
        <div style={{ position: 'absolute', inset: ring, background: '#fff', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: size * 0.2, color: 'var(--vd-text-heading)', lineHeight: 1 }}>{total}</span>
          <span style={{ fontSize: 11, color: 'var(--vd-text-faint)', marginTop: 2 }}>{centerLabel}</span>
        </div>
      </div>
      <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: 9, minWidth: 150 }}>
        {segments.map((l) => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', fontSize: 13 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: l.color, marginRight: 9, flex: '0 0 auto' }} />
            <span style={{ color: 'var(--vd-text-secondary)' }}>{l.label}</span>
            <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--vd-text-heading)' }}>
              {l.value} <span style={{ color: 'var(--vd-text-faint)', fontWeight: 400 }}>({l.pct})</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 8-segment lifecycle progress bar (filled toward EOL). */
export function LifecycleProgress({ filled, tone }: { filled: number; tone: Severity }) {
  const color = sevStyle(tone).color;
  return (
    <span style={{ display: 'inline-flex', gap: 3 }} aria-hidden="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <span key={i} style={{ width: 12, height: 6, borderRadius: 2, background: i < filled ? color : 'var(--ai-border-3)' }} />
      ))}
    </span>
  );
}

/** Tiny trend sparkline. */
export function MiniSpark({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  const color = trend === 'up' ? 'var(--vd-red)' : trend === 'down' ? 'var(--vd-green)' : 'var(--vd-text-faint)';
  const d = trend === 'up' ? 'M0 14 L10 11 L20 12 L30 6 L40 2' : trend === 'down' ? 'M0 3 L10 6 L20 5 L30 10 L40 14' : 'M0 8 L10 7 L20 9 L30 8 L40 8';
  return (
    <svg width="42" height="16" viewBox="0 0 42 16" fill="none" aria-hidden="true">
      <path d={d} stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Vertical bar chart (Exposure by milestone). */
export function BarChart({ data, max }: { data: { label: string; value: number }[]; max?: number }) {
  const peak = max ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, height: 150, paddingTop: 18 }}>
      {data.map((d) => (
        <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--vd-text-heading)' }}>{d.value}</span>
          <div style={{ width: '100%', maxWidth: 34, height: `${Math.max(6, (d.value / peak) * 100)}%`, background: 'var(--vd-primary)', borderRadius: '5px 5px 0 0' }} />
          <span style={{ fontSize: 11, color: 'var(--vd-text-muted)' }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
