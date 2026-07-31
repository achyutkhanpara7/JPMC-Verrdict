import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { IconUploadCloud, IconCircleCheck, IconRefresh, IconInfo } from '../../components/icons';

/* Reusable building blocks shared by the Vendor Sources (external) and
   Internal Inventory (internal) tabs. Built on existing design tokens. */

/** Blue (info) / green (healthy) context banner. */
export function TabBanner({ tone, icon, title, desc }: { tone: 'info' | 'healthy'; icon: ReactNode; title: string; desc: string }) {
  const c = tone === 'healthy'
    ? { bg: 'var(--vd-green-bg)', border: 'var(--vd-green-border)', bar: 'var(--vd-green-strong)', iconBg: 'var(--vd-icon-healthy)' }
    : { bg: 'var(--vd-insight-bg)', border: 'var(--vd-insight-border)', bar: 'var(--vd-primary)', iconBg: 'var(--vd-icon-info)' };
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 18px', background: c.bg, border: `1px solid ${c.border}`, borderLeft: `3px solid ${c.bar}`, borderRadius: 14 }}>
      <span className="vd-icon-box" style={{ width: 40, height: 40, borderRadius: 11, background: c.iconBg }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 15, color: 'var(--vd-text-heading)' }}>{title}</div>
        <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', marginTop: 3, lineHeight: 1.5 }}>{desc}</div>
      </div>
    </div>
  );
}

export interface SourceCardModel {
  id: string;
  logoText: string;
  logoColor: string;
  logoWeight: number;
  name: string;
  subtitle: string;
  badge: string;
  status: string;
  records: string;
  lastSynced: string;
  tooltip?: string;
  actionLabel?: string;
}

/** Connection/source card with a per-card refresh → syncing → done flow. */
export function SourceCard({ m, onSynced }: { m: SourceCardModel; onSynced?: (id: string) => void }) {
  const [state, setState] = useState<'idle' | 'syncing' | 'done'>('idle');
  const [tip, setTip] = useState(false);
  const [synced, setSynced] = useState(m.lastSynced);
  function run() {
    if (state === 'syncing') return;
    setState('syncing');
    setTimeout(() => { setState('done'); setSynced('Last run just now'); onSynced?.(m.id); }, 1300);
    setTimeout(() => setState('idle'), 4000);
  }
  const live = /live/i.test(m.status);
  return (
    <div className="ai-source-card" style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 16, padding: 18, boxShadow: 'var(--vd-shadow-card)', display: 'flex', flexDirection: 'column', gap: 12, transition: 'box-shadow .15s, transform .15s' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: '0 0 auto', width: 44, height: 44, borderRadius: 12, border: '1px solid #E7EDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
          <span style={{ fontFamily: 'Outfit', fontWeight: m.logoWeight, fontSize: m.logoText.length > 4 ? 11 : 13, color: m.logoColor }}>{m.logoText}</span>
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</div>
          <div style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>{m.subtitle}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)', padding: '3px 8px', borderRadius: 6 }}>{m.badge}</span>
        <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 700, color: live ? 'var(--vd-green-text)' : 'var(--vd-amber-text)' }}
          onMouseEnter={() => setTip(true)} onMouseLeave={() => setTip(false)}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: live ? 'var(--vd-green-strong)' : 'var(--vd-amber-text)' }} />
          {m.status}
          {m.tooltip && <IconInfo size={12} style={{ color: 'var(--ai-text-faint)' }} />}
          {tip && m.tooltip && (
            <span role="tooltip" style={{ position: 'absolute', top: '100%', left: 0, marginTop: 6, zIndex: 20, width: 210, background: 'var(--vd-json-bg)', color: '#fff', fontSize: 11, fontWeight: 500, lineHeight: 1.4, padding: '8px 10px', borderRadius: 8, boxShadow: 'var(--vd-shadow-lift)' }}>{m.tooltip}</span>
          )}
        </span>
      </div>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vd-text-heading)' }}>{m.records}</div>
        <div style={{ fontSize: 12, color: 'var(--vd-text-muted)', marginTop: 2 }}>{synced}</div>
      </div>
      <button onClick={run} disabled={state === 'syncing'} className="vd-btn vd-btn-outline" style={{ marginTop: 'auto', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '9px 12px', borderRadius: 10, fontSize: 13 }}>
        {state === 'syncing' ? <IconRefresh size={14} style={{ animation: 'vdSpin .9s linear infinite' }} />
          : state === 'done' ? <IconCircleCheck size={14} style={{ color: 'var(--vd-green)' }} />
          : <IconRefresh size={14} />}
        {state === 'syncing' ? 'Refreshing…' : state === 'done' ? 'Refreshed' : (m.actionLabel ?? 'Refresh')}
      </button>
    </div>
  );
}

export interface UploadedFile { id: string; name: string; records: number; time: string; status: 'Parsed' | 'Processing' | 'Failed' }

interface UploadDropzoneProps {
  formats: string;
  hint: string;
  seed?: UploadedFile[];
  /** Show the built-in "Recent uploads" list under the dropzone (default true). */
  showRecent?: boolean;
  /** Records a newly added file expands into (defaults to 1 record per file). */
  recordsForFile?: () => number;
  /** Fires once a batch of files finishes parsing, with the parsed files. */
  onUploaded?: (files: UploadedFile[]) => void;
}

/** Drag-and-drop + click-to-browse upload area with a recent-uploads list. */
/** Above this many recent uploads the list becomes a scroll area with a
 *  "more below" affordance so it never pushes the page down indefinitely. */
const RECENT_VISIBLE = 4;

export function UploadDropzone({ formats, hint, seed = [], showRecent = true, recordsForFile, onUploaded }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>(seed);
  const seq = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState<{ overflow: boolean; atEnd: boolean }>({ overflow: false, atEnd: true });

  const capped = files.length > RECENT_VISIBLE;
  const totalRecords = files.reduce((n, f) => n + f.records, 0);

  function measure() {
    const el = listRef.current;
    if (!el) return;
    const overflow = el.scrollHeight > el.clientHeight + 2;
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    setScroll({ overflow, atEnd });
  }
  // Recompute the "more below" hint whenever the list contents change.
  useLayoutEffect(measure, [files, capped]);
  useEffect(() => {
    if (!capped) return;
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [capped]);
  function add(list: FileList | null) {
    if (!list) return;
    const now = new Set(files.map((f) => f.name));
    const next: UploadedFile[] = [];
    for (const f of Array.from(list)) {
      if (now.has(f.name)) continue; // duplicate-file handling
      const records = recordsForFile ? recordsForFile() : 1;
      next.push({ id: `up-${++seq.current}`, name: f.name, records, time: 'just now', status: 'Processing' });
    }
    if (next.length === 0) return;
    setFiles((prev) => [...next, ...prev]);
    // simulate parse completion, then notify the host with the parsed batch
    const ids = new Set(next.map((n) => n.id));
    setTimeout(() => {
      setFiles((prev) => prev.map((f) => (ids.has(f.id) ? { ...f, status: 'Parsed' } : f)));
      onUploaded?.(next.map((n) => ({ ...n, status: 'Parsed' })));
    }, 1100);
  }
  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        style={{ border: `1.5px dashed ${drag ? 'var(--vd-primary)' : '#C2D2E6'}`, background: drag ? 'var(--vd-insight-bg)' : '#F8FBFE', borderRadius: 14, padding: '30px 24px', textAlign: 'center', cursor: 'pointer', transition: 'border-color .15s, background .15s' }}
      >
        <IconUploadCloud size={26} style={{ color: 'var(--vd-primary)' }} />
        <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)', marginTop: 8 }}>Drop files here or click to browse</div>
        <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', marginTop: 4 }}>Supported: {formats}</div>
        <div style={{ fontSize: 11.5, color: 'var(--ai-text-faint)', marginTop: 3 }}>{hint}</div>
        <input ref={inputRef} type="file" multiple onChange={(e) => { add(e.target.files); e.target.value = ''; }} style={{ display: 'none' }} />
      </div>
      {showRecent && files.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', color: 'var(--ai-text-muted)' }}>Recent uploads</span>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--vd-text-muted)' }}>
              {files.length.toLocaleString()} file{files.length === 1 ? '' : 's'} · {totalRecords.toLocaleString()} record{totalRecords === 1 ? '' : 's'}
            </span>
          </div>
          <div style={{ position: 'relative' }}>
            <div
              ref={listRef}
              onScroll={capped ? measure : undefined}
              className="vd-scroll"
              style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: capped ? 244 : 'none', overflowY: capped ? 'auto' : 'visible', paddingRight: capped ? 4 : 0 }}
            >
              {files.map((f) => <UploadRow key={f.id} f={f} />)}
            </div>
            {/* "more below" fade — only while there is unseen content underneath */}
            {capped && scroll.overflow && !scroll.atEnd && (
              <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 40, borderRadius: '0 0 12px 12px', background: 'linear-gradient(180deg, rgba(255,255,255,0), #fff 88%)', pointerEvents: 'none' }} />
            )}
          </div>
          {capped && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11.5, color: 'var(--ai-text-faint)' }}>
              <IconUploadCloud size={13} style={{ color: 'var(--ai-text-faint)' }} />
              {scroll.overflow && !scroll.atEnd
                ? `Scroll to see all ${files.length.toLocaleString()} uploaded files`
                : `Showing all ${files.length.toLocaleString()} uploaded files`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function UploadRow({ f }: { f: UploadedFile }) {
  const tone = f.status === 'Parsed' ? { bg: 'var(--vd-green-bg)', color: 'var(--vd-green-text)' }
    : f.status === 'Failed' ? { bg: 'var(--vd-red-bg)', color: 'var(--vd-red-text)' }
    : { bg: 'var(--vd-amber-bg)', color: 'var(--vd-amber-text)' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: '1px solid var(--ai-border-2)', borderRadius: 10, background: '#fff' }}>
      <span style={{ fontSize: 12.5, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1 1 auto' }}>{f.name}</span>
      <span style={{ flex: '0 0 auto', fontSize: 12, color: 'var(--vd-text-muted)' }}>{f.records.toLocaleString()} record{f.records === 1 ? '' : 's'} · {f.time}</span>
      <span style={{ flex: '0 0 auto', fontSize: 11, fontWeight: 700, color: tone.color, background: tone.bg, padding: '3px 10px', borderRadius: 999 }}>{f.status}</span>
    </div>
  );
}

/** Section heading + optional supporting copy + right-aligned actions. */
export function SectionHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>{title}</h3>
        {sub && <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}
