import { useState } from 'react';
import type { ViewState } from '../types';

interface DemoStateSwitcherProps {
  view: ViewState;
  onViewChange: (v: ViewState) => void;
}

const states: { value: ViewState; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
  { value: 'noPermission', label: 'No permission' },
];

export function DemoStateSwitcher({ view, onViewChange }: DemoStateSwitcherProps) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'fixed', top: 16, right: 96, zIndex: 80, fontSize: 12.5 }}>
      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: 8,
            background: '#fff',
            border: '1px solid var(--vd-border-strong)',
            borderRadius: 12,
            boxShadow: '0 8px 24px rgba(20,45,80,0.16)',
            padding: 12,
            width: 200,
          }}
        >
          <div style={{ fontWeight: 700, color: 'var(--vd-text-heading)', marginBottom: 8, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Demo: view state
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {states.map((s) => (
              <button
                key={s.value}
                onClick={() => onViewChange(s.value)}
                style={{
                  textAlign: 'left',
                  padding: '6px 8px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  background: view === s.value ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'transparent',
                  color: view === s.value ? 'var(--vd-primary)' : 'var(--vd-text-body)',
                  fontWeight: view === s.value ? 600 : 400,
                  fontSize: 12.5,
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: '1px solid var(--vd-border-strong)',
          background: '#fff',
          color: 'var(--vd-text-secondary)',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(20,45,80,0.12)',
        }}
        aria-label="Demo state switcher"
        title="Demo state switcher"
      >
        ⚙
      </button>
    </div>
  );
}
