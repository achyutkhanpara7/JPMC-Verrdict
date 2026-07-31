import type { ReactNode } from 'react';
import { Menu } from '../../components/Menu';
import type { MenuItem } from '../../components/Menu';
import { Select as VdSelect } from '../../components/Select';
import { IconX, IconSliders, IconDownload, IconCheckSquare, IconChevronDown } from '../../components/icons';

/* ============================================================
   Reusable Alert Center building blocks. Kept generic so the
   High Priority and Low Priority tabs share one implementation.
   ============================================================ */

export interface PriorityTab {
  id: string;
  label: string;
  count: number;
}

/**
 * Secondary (subordinate) tab control — visually distinct from the main
 * lifecycle nav: active tab sits on a white elevated pill with a subtle
 * border/shadow and JPMC-blue text; inactive tabs are muted text with a
 * neutral count badge. Full keyboard + roving semantics via role="tablist".
 */
export function AlertPriorityTabs({ tabs, active, onSelect }: { tabs: PriorityTab[]; active: string; onSelect: (id: string) => void }) {
  return (
    <div
      role="tablist"
      aria-label="Alert priority"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 4, background: 'var(--vd-app-bg)', border: '1px solid var(--vd-border)', borderRadius: 12 }}
    >
      {tabs.map((t) => {
        const on = t.id === active;
        return (
          <button
            key={t.id}
            role="tab"
            id={`ptab-${t.id}`}
            aria-selected={on}
            aria-controls={`ppanel-${t.id}`}
            onClick={() => onSelect(t.id)}
            className="vd-btn"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              border: on ? '1px solid var(--vd-border-strong)' : '1px solid transparent',
              background: on ? '#fff' : 'transparent',
              boxShadow: on ? 'var(--vd-shadow-card)' : 'none',
              color: on ? 'var(--vd-primary)' : 'var(--vd-text-secondary)',
              fontWeight: 600, fontSize: 13.5, padding: '8px 14px', borderRadius: 9, cursor: 'pointer',
            }}
          >
            {t.label}
            <span style={{
              fontSize: 11.5, fontWeight: 700, minWidth: 20, textAlign: 'center', padding: '1px 7px', borderRadius: 999,
              background: on ? 'var(--vd-blue-tint-bg, #EAF1F7)' : 'var(--vd-chip-bg)',
              color: on ? 'var(--vd-primary)' : 'var(--vd-text-muted)',
            }}>{t.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface AppliedChip { key: string; label: string; value: string; onRemove: () => void }

/** Applied-filter chips + result count + Clear all. */
export function AppliedFilterChips({ chips, onClearAll, resultLabel }: { chips: AppliedChip[]; onClearAll: () => void; resultLabel: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{resultLabel}</span>
      {chips.length > 0 && <span aria-hidden="true" style={{ width: 1, height: 16, background: 'var(--ai-border-3)' }} />}
      {chips.map((c) => (
        <span key={c.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '4px 6px 4px 11px', borderRadius: 999 }}>
          <span style={{ color: 'var(--vd-text-muted)', fontWeight: 600 }}>{c.label}:</span> {c.value}
          <button onClick={c.onRemove} aria-label={`Remove ${c.label} filter`} className="vd-chip-remove" style={{ width: 16, height: 16, color: 'var(--vd-primary)' }}><IconX size={11} /></button>
        </span>
      ))}
      {chips.length > 0 && (
        <button onClick={onClearAll} className="vd-btn" style={{ padding: 0, border: 'none', background: 'none', fontSize: 12, fontWeight: 600, color: 'var(--vd-text-secondary)', cursor: 'pointer' }}>Clear all</button>
      )}
    </div>
  );
}

/** Stacked label + single-select filter (matches the EOL/Scope pattern). */
export function LabeledFilter({ label, value, onChange, options, minWidth = 150 }: { label: string; value: string; onChange: (v: string) => void; options: string[]; minWidth?: number }) {
  return (
    <label className="vd-field">
      <span className="vd-field-label">{label}</span>
      <VdSelect value={value} onChange={onChange} options={options} minWidth={minWidth} ariaLabel={label} />
    </label>
  );
}

/**
 * Right-aligned table toolbar: optional Columns menu, Export CSV, and a Bulk
 * actions menu that stays disabled until at least one row is selected.
 */
export function AlertTableToolbar({ columnItems, onExport, exporting, bulkItems, selectedCount }: {
  columnItems?: MenuItem[];
  onExport: () => void;
  exporting?: boolean;
  bulkItems?: MenuItem[];
  selectedCount?: number;
}) {
  const hasSelection = (selectedCount ?? 0) > 0;
  return (
    <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 8 }}>
      {bulkItems && (
        <Menu
          ariaLabel="Bulk actions"
          items={bulkItems}
          trigger={({ toggle, ref, open }) => (
            <button ref={ref} onClick={hasSelection ? toggle : undefined} disabled={!hasSelection} aria-expanded={open} className="vd-btn vd-btn-outline vd-btn-tb">
              <IconCheckSquare size={14} style={{ color: hasSelection ? 'var(--vd-primary)' : 'currentColor' }} />
              Bulk actions{hasSelection ? ` (${selectedCount})` : ''}
              <IconChevronDown size={13} />
            </button>
          )}
        />
      )}
      {columnItems && (
        <Menu
          ariaLabel="Toggle columns"
          items={columnItems}
          trigger={({ toggle, ref, open }) => (
            <button ref={ref} onClick={toggle} aria-expanded={open} className="vd-btn vd-btn-outline vd-btn-tb">
              <IconSliders size={14} style={{ color: 'var(--vd-primary)' }} /> Columns <IconChevronDown size={13} />
            </button>
          )}
        />
      )}
      <button onClick={onExport} disabled={exporting} className="vd-btn vd-btn-outline vd-btn-tb">
        {exporting ? <Spinner /> : <IconDownload size={14} style={{ color: 'var(--vd-primary)' }} />} {exporting ? 'Exporting…' : 'Export CSV'}
      </button>
    </span>
  );
}

export function Spinner() {
  return <span aria-hidden="true" style={{ width: 13, height: 13, borderRadius: '50%', border: '2px solid var(--ai-border-3)', borderTopColor: 'var(--vd-primary)', display: 'inline-block', animation: 'vdSpin .7s linear infinite' }} />;
}

export function Tag({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--vd-text-secondary)', background: 'var(--vd-app-bg)', padding: '3px 9px', borderRadius: 999 }}>{children}</span>;
}
