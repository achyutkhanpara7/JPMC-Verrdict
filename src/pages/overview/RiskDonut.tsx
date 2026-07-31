import { IconChevronRight } from '../../components/icons';

const legend = [
  { label: 'Critical', color: 'var(--vd-donut-critical)', value: 48, pct: '10.1%' },
  { label: 'High', color: 'var(--vd-donut-high)', value: 112, pct: '23.6%' },
  { label: 'Medium', color: 'var(--vd-donut-medium)', value: 164, pct: '34.6%' },
  { label: 'Low', color: 'var(--vd-donut-low)', value: 86, pct: '18.1%' },
  { label: 'None', color: 'var(--vd-donut-none)', value: 64, pct: '13.5%' },
];

export function RiskDonut() {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 18, boxShadow: 'var(--vd-shadow-section)', padding: 20 }}>
      <h2 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 17, color: 'var(--vd-text-heading)' }}>Risk Distribution</h2>
      <p style={{ margin: '4px 0 16px', fontSize: 12.5, color: 'var(--vd-text-muted)' }}>Devices by lifecycle risk severity</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <div
          style={{
            flex: '0 0 auto',
            position: 'relative',
            width: 132,
            height: 132,
            borderRadius: '50%',
            background:
              'conic-gradient(#E12A3B 0 36.4deg,#E5731C 36.4deg 121.3deg,#EEA83C 121.3deg 245.9deg,#0078CF 245.9deg 311deg,#C7CDD3 311deg 360deg)',
          }}
        >
          <div style={{ position: 'absolute', inset: 19, background: '#fff', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 26, color: 'var(--vd-text-heading)', lineHeight: 1 }}>474</span>
            <span style={{ fontSize: 11, color: 'var(--vd-text-faint)', marginTop: 2 }}>Total</span>
          </div>
        </div>
        <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: 9, minWidth: 150 }}>
          {legend.map((l) => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', fontSize: 13 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: l.color, marginRight: 9 }} />
              <span style={{ color: '#4C5157' }}>{l.label}</span>
              <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--vd-text-heading)' }}>
                {l.value} <span style={{ color: 'var(--vd-text-faint)', fontWeight: 400 }}>({l.pct})</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ borderTop: '1px solid var(--vd-border-hairline)', marginTop: 16, paddingTop: 14 }}>
        <a href="#" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 600 }}>
          View risk map
          <IconChevronRight size={14} />
        </a>
      </div>
    </div>
  );
}
