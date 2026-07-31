import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Select as VdSelect, RowsPerPage } from '../../components/Select';
import { Modal } from '../../components/Modal';
import { Drawer } from '../../components/Drawer';
import {
  makeExtractedRecords, resolveRecord, mergeDuplicate, excludeRecord, extractedToAsset,
  commitAssets, addImportJob, isReady, pickBatchSize,
  IMPORT_VENDORS, IMPORT_LOCATIONS, IMPORT_ZONES, IMPORT_OWNERS, IMPORT_MODELS,
} from '../../data/uploads';
import type { ExtractedRecord, ExtractStatus } from '../../data/uploads';
import {
  IconUploadCloud, IconCircleCheck, IconXCircle, IconAlertTriangle, IconInfo, IconSearch,
  IconChevronRight, IconChevronDown, IconRefresh, IconDownload, IconLayers, IconGauge, IconX, IconArrowUpRight,
} from '../../components/icons';

/* ============================================================================
 * ImportFlow — Upload → Process → Review/Resolve → Commit → Success
 * A self-contained state machine that lives inside the Internal Inventory tab.
 * ==========================================================================*/

type Phase = 'select' | 'processing' | 'review' | 'committing' | 'success';

interface SelectedFile { id: string; name: string; ext: string; size: number; status: 'ready' | 'failed'; }

interface StatusMeta { section: string; color: string; bg: string; icon: ReactNode; desc: string; }
const META: Record<ExtractStatus, StatusMeta> = {
  Valid: { section: 'Ready to Commit', color: 'var(--vd-green-text)', bg: 'var(--vd-green-bg)', icon: <IconCircleCheck size={15} />, desc: 'Validated records that will be created in the governed inventory.' },
  Warning: { section: 'Review Required', color: 'var(--vd-amber-text)', bg: 'var(--vd-amber-bg)', icon: <IconAlertTriangle size={14} />, desc: 'Records with non-blocking warnings — review and mark reviewed.' },
  MissingData: { section: 'Missing Required Fields', color: 'var(--vd-orange-text)', bg: 'var(--vd-orange-bg)', icon: <IconInfo size={14} />, desc: 'Records missing a required value — supply it to commit.' },
  Duplicate: { section: 'Duplicate Records', color: 'var(--vd-primary)', bg: 'var(--vd-blue-tint-bg, #EAF1F7)', icon: <IconLayers size={14} />, desc: 'Records that match an existing governed asset — merge or skip.' },
  Invalid: { section: 'Invalid Records', color: 'var(--vd-red-text)', bg: 'var(--vd-red-bg)', icon: <IconXCircle size={15} />, desc: 'Records with blocking errors — resolve or exclude.' },
  LowQuality: { section: 'Data Quality Issues', color: 'var(--ai-purple)', bg: '#F1ECFB', icon: <IconGauge size={15} />, desc: 'Records below the data-quality threshold — review before commit.' },
};
const SECTION_ORDER: ExtractStatus[] = ['Valid', 'Warning', 'MissingData', 'Duplicate', 'Invalid', 'LowQuality'];

const PROCESS_STEPS = [
  'Uploading files', 'Parsing records', 'Detecting records', 'Normalizing records',
  'Duplicate detection', 'Field validation', 'Data-quality checks', 'Preparing records for review',
];

function fmtSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${bytes} B`;
}
function extOf(name: string) { const m = name.match(/\.([a-z0-9]+)$/i); return m ? m[1].toUpperCase() : 'FILE'; }
function nowStr() { return new Date().toLocaleString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }

export function ImportFlow({ onCommitted, onOpenInventory }: { onCommitted?: (n: number) => void; onOpenInventory?: () => void }) {
  const [phase, setPhase] = useState<Phase>('select');
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [sourceName, setSourceName] = useState('Manual file import');
  const [records, setRecords] = useState<ExtractedRecord[]>([]);
  const [procStep, setProcStep] = useState(0);
  const [openSection, setOpenSection] = useState<ExtractStatus | null>('Valid');
  const [resolveRec, setResolveRec] = useState<ExtractedRecord | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [committing, setCommitting] = useState(0); // 0..100
  const [result, setResult] = useState<{ created: number; updated: number; skipped: number; excluded: number; failed: number; at: string; file: string } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  /* ---- counts ---- */
  const counts = useMemo(() => {
    const by = (s: ExtractStatus) => records.filter((r) => r.status === s).length;
    const ready = records.filter(isReady).length;
    return {
      total: records.length,
      ready,
      Valid: by('Valid'), Warning: by('Warning'), MissingData: by('MissingData'),
      Duplicate: by('Duplicate'), Invalid: by('Invalid'), LowQuality: by('LowQuality'),
    };
  }, [records]);

  /* ---- file selection ---- */
  function addFiles(list: FileList | null) {
    if (!list) return;
    const have = new Set(files.map((f) => f.name));
    const next: SelectedFile[] = [];
    for (const f of Array.from(list)) {
      if (have.has(f.name)) continue;
      next.push({ id: `f-${f.name}-${f.size}`, name: f.name, ext: extOf(f.name), size: f.size || Math.floor(Math.random() * 900000) + 40000, status: 'ready' });
    }
    if (next.length) setFiles((prev) => [...prev, ...next]);
  }
  function removeFile(id: string) { setFiles((prev) => prev.filter((f) => f.id !== id)); }
  function retryFile(id: string) { setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'ready' } : f))); }

  /* ---- processing ---- */
  function startProcessing() {
    if (files.length === 0) return;
    setPhase('processing');
    setProcStep(0);
  }
  useEffect(() => {
    if (phase !== 'processing') return;
    if (procStep >= PROCESS_STEPS.length) {
      const generated = files.flatMap((f) => makeExtractedRecords(pickBatchSize(), f.name));
      setRecords(generated);
      const firstIssue = SECTION_ORDER.find((s) => s !== 'Valid' && generated.some((r) => r.status === s));
      setOpenSection(firstIssue ?? 'Valid');
      setPhase('review');
      return;
    }
    const t = window.setTimeout(() => setProcStep((s) => s + 1), procStep === 0 ? 500 : 320);
    return () => window.clearTimeout(t);
  }, [phase, procStep, files]);

  /* ---- record mutations ---- */
  function patch(id: string, fn: (r: ExtractedRecord) => ExtractedRecord) {
    setRecords((prev) => prev.map((r) => (r.id === id ? fn(r) : r)));
  }
  function bulk(ids: Set<string>, fn: (r: ExtractedRecord) => ExtractedRecord) {
    setRecords((prev) => prev.map((r) => (ids.has(r.id) ? fn(r) : r)));
  }

  /* ---- commit ---- */
  const readyRecords = useMemo(() => records.filter(isReady), [records]);
  const newCreated = useMemo(() => readyRecords.filter((r) => !r.isUpdate), [readyRecords]);
  const updates = useMemo(() => readyRecords.filter((r) => r.isUpdate), [readyRecords]);
  const duplicatesSkipped = useMemo(() => records.filter((r) => r.status === 'Duplicate' && !r.included), [records]);
  const excluded = useMemo(() => records.filter((r) => !r.included && r.status !== 'Duplicate'), [records]);
  const fileLabel = files.length === 1 ? files[0].name : `${files.length} files`;

  function doCommit() {
    if (phase === 'committing') return;
    setShowConfirm(false);
    setPhase('committing');
    setCommitting(0);
  }
  useEffect(() => {
    if (phase !== 'committing') return;
    if (committing >= 100) {
      commitAssets(newCreated.map(extractedToAsset));
      const created = newCreated.length;
      const updated = updates.length;
      const at = nowStr();
      addImportJob({
        source: sourceName, file: fileLabel, uploadedBy: 'Achyut K.',
        detected: records.length, committed: created + updated, failed: 0,
        startedAt: at, completedAt: at, status: 'Committed',
      });
      setResult({ created, updated, skipped: duplicatesSkipped.length, excluded: excluded.length, failed: 0, at, file: fileLabel });
      onCommitted?.(created + updated);
      setPhase('success');
      return;
    }
    const t = window.setTimeout(() => setCommitting((c) => Math.min(100, c + 12)), 130);
    return () => window.clearTimeout(t);
  }, [phase, committing]); // eslint-disable-line react-hooks/exhaustive-deps

  function reset() {
    setFiles([]); setRecords([]); setProcStep(0); setCommitting(0);
    setResult(null); setOpenSection('Valid'); setPhase('select');
  }

  function downloadReport() {
    const head = 'hostname,vendor,model,version,location,zone,owner,source_file,status,quality';
    const body = records.map((r) => [r.host, r.vendor, r.model, r.version, r.location, r.zone, r.owner, r.sourceFile, r.status, `${r.quality}%`].join(',')).join('\n');
    const blob = new Blob([`${head}\n${body}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'commit-report.csv'; a.click(); URL.revokeObjectURL(url);
  }

  /* ============================ render ============================ */
  return (
    <div>
      {/* --- SELECT --- */}
      {phase === 'select' && (
        <div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 14 }}>
            <label className="vd-field" style={{ flex: '1 1 220px' }}>
              <span className="vd-field-label">Source name</span>
              <input className="vd-input" value={sourceName} onChange={(e) => setSourceName(e.target.value)} style={{ height: 40 }} />
            </label>
            <label className="vd-field" style={{ flex: '0 0 auto' }}>
              <span className="vd-field-label">Source classification</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 12px', borderRadius: 10, fontSize: 12.5, fontWeight: 700, letterSpacing: 0.3, color: 'var(--vd-green-text)', background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)' }}>INTERNAL FILE SOURCE</span>
            </label>
          </div>

          <div
            role="button" tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
            style={{ border: `1.5px dashed ${drag ? 'var(--vd-primary)' : '#C2D2E6'}`, background: drag ? 'var(--vd-insight-bg)' : '#F8FBFE', borderRadius: 14, padding: '30px 24px', textAlign: 'center', cursor: 'pointer', transition: 'border-color .15s, background .15s' }}
          >
            <IconUploadCloud size={26} style={{ color: 'var(--vd-primary)' }} />
            <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)', marginTop: 8 }}>Drop files here or click to browse</div>
            <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', marginTop: 4 }}>Supported: CSV, TSV, XLSX, JSON, XML, TXT, LOG, DOCX, PDF</div>
            <div style={{ fontSize: 11.5, color: 'var(--ai-text-faint)', marginTop: 3 }}>Upload one or multiple files. Large exports can contain thousands of assets.</div>
            <input ref={inputRef} type="file" multiple accept=".csv,.tsv,.xlsx,.json,.xml,.txt,.log,.docx,.pdf" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} style={{ display: 'none' }} />
          </div>

          {files.length > 0 && (
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {files.map((f) => <FileCard key={f.id} f={f} onRemove={() => removeFile(f.id)} onRetry={() => retryFile(f.id)} />)}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={startProcessing} disabled={files.length === 0} className="vd-btn vd-btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 20px', borderRadius: 11, fontSize: 14, boxShadow: 'var(--vd-shadow-primary-btn)', opacity: files.length === 0 ? 0.55 : 1, cursor: files.length === 0 ? 'not-allowed' : 'pointer' }}>
              <IconUploadCloud size={16} /> Upload and Validate{files.length ? ` (${files.length})` : ''}
            </button>
          </div>
        </div>
      )}

      {/* --- PROCESSING --- */}
      {phase === 'processing' && <ProcessingView step={procStep} files={files.length} />}

      {/* --- REVIEW --- */}
      {phase === 'review' && (
        <div>
          {/* validation summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, marginBottom: 18 }}>
            <SummaryTile tone="neutral" value={counts.total} label="Records detected" />
            <SummaryTile tone="green" value={counts.ready} label="Ready to commit" />
            <SummaryTile tone="amber" value={counts.Warning} label="Warnings" />
            <SummaryTile tone="orange" value={counts.MissingData} label="Missing fields" />
            <SummaryTile tone="blue" value={counts.Duplicate} label="Duplicates" />
            <SummaryTile tone="red" value={counts.Invalid} label="Invalid" />
            <SummaryTile tone="purple" value={counts.LowQuality} label="Data quality" />
          </div>

          {/* accordions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {SECTION_ORDER.map((s) => {
              const subset = records.filter((r) => r.status === s);
              const open = openSection === s;
              return (
                <section key={s} style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 14, overflow: 'hidden' }}>
                  <button
                    onClick={() => setOpenSection(open ? null : s)}
                    aria-expanded={open}
                    className="vd-btn"
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: open ? '#F7FAFD' : '#fff', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                  >
                    <span style={{ flex: '0 0 auto', width: 30, height: 30, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: META[s].color, background: META[s].bg }}>{META[s].icon}</span>
                    <span style={{ flex: '1 1 auto', minWidth: 0 }}>
                      <span style={{ display: 'block', fontFamily: 'Outfit', fontWeight: 600, fontSize: 14.5, color: 'var(--vd-text-heading)' }}>{META[s].section}</span>
                      <span style={{ display: 'block', fontSize: 12, color: 'var(--vd-text-muted)', marginTop: 1 }}>{META[s].desc}</span>
                    </span>
                    <span style={{ flex: '0 0 auto', fontSize: 12, fontWeight: 700, color: META[s].color, background: META[s].bg, padding: '4px 11px', borderRadius: 999 }}>{subset.length.toLocaleString()}</span>
                    {open ? <IconChevronDown size={16} style={{ color: 'var(--ai-text-faint)' }} /> : <IconChevronRight size={16} style={{ color: 'var(--ai-text-faint)' }} />}
                  </button>
                  {open && (
                    <div style={{ borderTop: '1px solid var(--ai-border-2)' }}>
                      {subset.length === 0 ? (
                        <div style={{ padding: '30px 20px', textAlign: 'center', fontSize: 13, color: 'var(--ai-text-muted)' }}>No records in this group.</div>
                      ) : (
                        <ReviewTable
                          scope={s}
                          records={subset}
                          onResolveQuick={(id) => patch(id, (r) => resolveRecord(r))}
                          onEdit={(r) => setResolveRec(r)}
                          onExclude={(id) => patch(id, excludeRecord)}
                          onMerge={(id) => patch(id, mergeDuplicate)}
                          onSkip={(id) => patch(id, excludeRecord)}
                          onBulkResolve={(ids) => bulk(ids, (r) => resolveRecord(r))}
                          onBulkExclude={(ids) => bulk(ids, excludeRecord)}
                          onBulkMerge={(ids) => bulk(ids, mergeDuplicate)}
                        />
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* commit bar */}
          <div style={{ position: 'sticky', bottom: 0, marginTop: 16, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', padding: '14px 16px', background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 14, boxShadow: 'var(--vd-shadow-card)' }}>
            <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)' }}>
              <b style={{ color: 'var(--vd-green-text)' }}>{counts.ready.toLocaleString()}</b> ready ·{' '}
              <b style={{ color: 'var(--vd-orange-text)' }}>{(counts.MissingData + counts.Invalid).toLocaleString()}</b> need attention ·{' '}
              <b style={{ color: 'var(--vd-text-muted)' }}>{excluded.length + duplicatesSkipped.length}</b> excluded
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button onClick={reset} className="vd-btn vd-btn-outline vd-btn-tb">Start over</button>
              <button
                onClick={() => setShowConfirm(true)}
                disabled={counts.ready === 0}
                className="vd-btn vd-btn-primary vd-btn-tb"
                style={{ boxShadow: 'var(--vd-shadow-primary-btn)', opacity: counts.ready === 0 ? 0.55 : 1, cursor: counts.ready === 0 ? 'not-allowed' : 'pointer' }}
              >
                Commit {counts.ready.toLocaleString()} Asset{counts.ready === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- COMMITTING --- */}
      {phase === 'committing' && (
        <div style={{ padding: '36px 24px', textAlign: 'center' }}>
          <IconRefresh size={30} style={{ color: 'var(--vd-primary)', animation: 'vdSpin .9s linear infinite' }} />
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 17, color: 'var(--vd-text-heading)', marginTop: 12 }}>Committing assets…</div>
          <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', marginTop: 5 }}>
            Creating {newCreated.length.toLocaleString()} · updating {updates.length.toLocaleString()} · skipping {duplicatesSkipped.length.toLocaleString()} duplicates
          </div>
          <div style={{ maxWidth: 420, margin: '18px auto 0', height: 8, background: '#E7EEF5', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${committing}%`, background: 'var(--vd-grad-primary-btn)', borderRadius: 999, transition: 'width .13s linear' }} />
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', marginTop: 8 }}>{committing}%</div>
        </div>
      )}

      {/* --- SUCCESS --- */}
      {phase === 'success' && result && (
        <SuccessView result={result} onOpenInventory={onOpenInventory} onImportMore={reset} onDownload={downloadReport} />
      )}

      {/* --- confirm modal --- */}
      {showConfirm && (
        <CommitModal
          fileLabel={fileLabel}
          total={records.length}
          ready={counts.ready}
          created={newCreated.length}
          updated={updates.length}
          skipped={duplicatesSkipped.length}
          excluded={excluded.length}
          preview={newCreated.slice(0, 6)}
          onCancel={() => setShowConfirm(false)}
          onCommit={doCommit}
        />
      )}

      {/* --- resolve drawer --- */}
      {resolveRec && (
        <ResolveDrawer
          rec={resolveRec}
          onClose={() => setResolveRec(null)}
          onSave={(patchVals) => { patch(resolveRec.id, (r) => resolveRecord(r, patchVals)); setResolveRec(null); }}
          onMerge={() => { patch(resolveRec.id, mergeDuplicate); setResolveRec(null); }}
          onExclude={() => { patch(resolveRec.id, excludeRecord); setResolveRec(null); }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* File card                                                                   */
/* -------------------------------------------------------------------------- */
function FileCard({ f, onRemove, onRetry }: { f: SelectedFile; onRemove: () => void; onRetry: () => void }) {
  const failed = f.status === 'failed';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', border: `1px solid ${failed ? 'var(--vd-red-border)' : 'var(--ai-border-2)'}`, borderRadius: 11, background: failed ? 'var(--vd-red-bg)' : '#fff' }}>
      <span style={{ flex: '0 0 auto', width: 38, height: 38, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--vd-primary)', background: 'var(--vd-blue-tint-bg, #EAF1F7)' }}>{f.ext}</span>
      <div style={{ flex: '1 1 auto', minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vd-text-heading)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</div>
        <div style={{ fontSize: 11.5, color: 'var(--vd-text-muted)', marginTop: 2 }}>{f.ext} · {fmtSize(f.size)}</div>
      </div>
      <span style={{ flex: '0 0 auto', fontSize: 10.5, fontWeight: 700, padding: '3px 9px', borderRadius: 999, color: failed ? 'var(--vd-red-text)' : 'var(--vd-green-text)', background: failed ? 'var(--vd-red-bg)' : 'var(--vd-green-bg)' }}>{failed ? 'Upload failed' : 'Ready'}</span>
      {failed && <button onClick={onRetry} className="vd-btn vd-btn-outline vd-btn-tb" style={{ height: 30 }}><IconRefresh size={13} /> Retry</button>}
      <button onClick={onRemove} aria-label={`Remove ${f.name}`} className="vd-btn" style={{ flex: '0 0 auto', width: 30, height: 30, borderRadius: 8, border: '1px solid var(--ai-border-3)', background: '#fff', color: 'var(--ai-text-faint)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><IconX size={14} /></button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Processing view                                                             */
/* -------------------------------------------------------------------------- */
function ProcessingView({ step, files }: { step: number; files: number }) {
  const pct = Math.min(100, Math.round((step / PROCESS_STEPS.length) * 100));
  const current = PROCESS_STEPS[Math.min(step, PROCESS_STEPS.length - 1)];
  return (
    <div style={{ padding: '20px 4px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 16 }}>
        <IconRefresh size={22} style={{ color: 'var(--vd-primary)', animation: 'vdSpin .9s linear infinite' }} />
        <div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>{current}…</div>
          <div style={{ fontSize: 12.5, color: 'var(--vd-text-secondary)' }}>Processing {files} file{files === 1 ? '' : 's'} — no records are committed yet.</div>
        </div>
        <span style={{ marginLeft: 'auto', fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, color: 'var(--vd-primary)' }}>{pct}%</span>
      </div>
      <div style={{ height: 8, background: '#E7EEF5', borderRadius: 999, overflow: 'hidden', marginBottom: 18 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--vd-grad-primary-btn)', borderRadius: 999, transition: 'width .28s ease' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 8 }}>
        {PROCESS_STEPS.map((s, i) => {
          const done = i < step; const active = i === step;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 12px', borderRadius: 10, background: active ? 'var(--vd-insight-bg)' : '#fff', border: `1px solid ${active ? 'var(--vd-insight-border)' : 'var(--ai-border-2)'}` }}>
              <span style={{ flex: '0 0 auto', width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? 'var(--vd-green)' : active ? 'var(--vd-primary)' : 'var(--vd-chip-bg)', color: done || active ? '#fff' : 'var(--vd-text-muted)' }}>
                {done ? <IconCircleCheck size={12} /> : active ? <IconRefresh size={11} style={{ animation: 'vdSpin .9s linear infinite' }} /> : <span style={{ fontSize: 10, fontWeight: 700 }}>{i + 1}</span>}
              </span>
              <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, color: done ? 'var(--vd-text-secondary)' : active ? 'var(--vd-primary)' : 'var(--vd-text-muted)' }}>{s}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Summary tile                                                                */
/* -------------------------------------------------------------------------- */
function SummaryTile({ tone, value, label }: { tone: 'neutral' | 'green' | 'amber' | 'orange' | 'blue' | 'red' | 'purple'; value: number; label: string }) {
  const c: Record<string, { color: string; bg: string }> = {
    neutral: { color: 'var(--vd-text-heading)', bg: 'var(--vd-chip-bg)' },
    green: { color: 'var(--vd-green-text)', bg: 'var(--vd-green-bg)' },
    amber: { color: 'var(--vd-amber-text)', bg: 'var(--vd-amber-bg)' },
    orange: { color: 'var(--vd-orange-text)', bg: 'var(--vd-orange-bg)' },
    blue: { color: 'var(--vd-primary)', bg: 'var(--vd-blue-tint-bg, #EAF1F7)' },
    red: { color: 'var(--vd-red-text)', bg: 'var(--vd-red-bg)' },
    purple: { color: 'var(--ai-purple)', bg: '#F1ECFB' },
  };
  return (
    <div style={{ background: '#fff', border: '1px solid var(--vd-border)', borderRadius: 12, padding: '12px 14px' }}>
      <div style={{ display: 'inline-flex', fontFamily: 'Outfit', fontWeight: 700, fontSize: 22, lineHeight: 1, color: c[tone].color, background: tone === 'neutral' ? 'transparent' : c[tone].bg, padding: tone === 'neutral' ? 0 : '2px 8px', borderRadius: 8 }}>{value.toLocaleString()}</div>
      <div style={{ fontSize: 11.5, color: 'var(--vd-text-secondary)', marginTop: 6 }}>{label}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Review table                                                                */
/* -------------------------------------------------------------------------- */
const GRID = '34px minmax(140px,1.2fr) minmax(150px,1.3fr) 96px minmax(130px,1fr) 120px minmax(140px,1.1fr) 108px 84px minmax(150px,1.2fr) 150px';
const ALLF = { vendor: 'All vendors', model: 'All models', loc: 'All locations', file: 'All files', quality: 'All quality' };
const QUALITY_BANDS = [ALLF.quality, 'High (≥95%)', 'Medium (85–94%)', 'Low (<85%)'];

function ReviewTable({ scope, records, onResolveQuick, onEdit, onExclude, onMerge, onSkip, onBulkResolve, onBulkExclude, onBulkMerge }: {
  scope: ExtractStatus;
  records: ExtractedRecord[];
  onResolveQuick: (id: string) => void;
  onEdit: (r: ExtractedRecord) => void;
  onExclude: (id: string) => void;
  onMerge: (id: string) => void;
  onSkip: (id: string) => void;
  onBulkResolve: (ids: Set<string>) => void;
  onBulkExclude: (ids: Set<string>) => void;
  onBulkMerge: (ids: Set<string>) => void;
}) {
  const [search, setSearch] = useState('');
  const [f, setF] = useState({ ...ALLF });
  const [sort, setSort] = useState<{ dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sel, setSel] = useState<Set<string>>(new Set());

  const models = useMemo(() => [ALLF.model, ...Array.from(new Set(records.map((r) => r.model)))], [records]);
  const filesOpts = useMemo(() => [ALLF.file, ...Array.from(new Set(records.map((r) => r.sourceFile)))], [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = records.filter((r) => {
      if (f.vendor !== ALLF.vendor && r.vendor !== f.vendor) return false;
      if (f.model !== ALLF.model && r.model !== f.model) return false;
      if (f.loc !== ALLF.loc && r.location !== f.loc) return false;
      if (f.file !== ALLF.file && r.sourceFile !== f.file) return false;
      if (f.quality !== ALLF.quality) {
        const band = r.quality >= 95 ? 'High (≥95%)' : r.quality >= 85 ? 'Medium (85–94%)' : 'Low (<85%)';
        if (band !== f.quality) return false;
      }
      if (q && !`${r.host} ${r.vendor} ${r.model} ${r.version} ${r.location} ${r.owner} ${r.sourceFile}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort) rows = [...rows].sort((a, b) => (sort.dir === 'asc' ? a.host.localeCompare(b.host) : b.host.localeCompare(a.host)));
    return rows;
  }, [records, search, f, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safe = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safe * pageSize, safe * pageSize + pageSize);
  const dirty = search !== '' || Object.keys(ALLF).some((k) => f[k as keyof typeof f] !== ALLF[k as keyof typeof ALLF]);

  const pageIds = rows.map((r) => r.id);
  const allChecked = pageIds.length > 0 && pageIds.every((id) => sel.has(id));
  function toggle(id: string) { setSel((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; }); }
  function toggleAll() { setSel((p) => { const n = new Set(p); if (allChecked) pageIds.forEach((id) => n.delete(id)); else pageIds.forEach((id) => n.add(id)); return n; }); }
  function patchF(k: keyof typeof f, v: string) { setF((s) => ({ ...s, [k]: v })); setPage(0); }
  function clearF() { setF({ ...ALLF }); setSearch(''); setPage(0); }
  function afterBulk() { setSel(new Set()); }

  return (
    <div style={{ padding: '12px 14px 4px' }}>
      {/* toolbar */}
      <div className="vd-toolbar" style={{ marginBottom: 10 }}>
        <div className="vd-search" style={{ minWidth: 200, flex: '1 1 220px', height: 36 }}>
          <IconSearch size={14} style={{ color: 'var(--ai-text-faint)' }} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search hostname, vendor, model, owner…" />
        </div>
        <MiniSelect label="Vendor" value={f.vendor} onChange={(v) => patchF('vendor', v)} options={[ALLF.vendor, ...IMPORT_VENDORS]} />
        <MiniSelect label="Model" value={f.model} onChange={(v) => patchF('model', v)} options={models} />
        <MiniSelect label="Location" value={f.loc} onChange={(v) => patchF('loc', v)} options={[ALLF.loc, ...IMPORT_LOCATIONS]} />
        <MiniSelect label="Source file" value={f.file} onChange={(v) => patchF('file', v)} options={filesOpts} />
        <MiniSelect label="Data quality" value={f.quality} onChange={(v) => patchF('quality', v)} options={QUALITY_BANDS} />
        {dirty && <button onClick={clearF} className="vd-btn vd-btn-outline vd-btn-tb" style={{ height: 36 }}>Clear filters</button>}
      </div>

      {/* bulk bar */}
      {sel.size > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '9px 12px', marginBottom: 10, background: 'var(--vd-insight-bg)', border: '1px solid var(--vd-insight-border)', borderRadius: 10 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-primary)' }}>{sel.size} selected</span>
          <span style={{ display: 'flex', gap: 7, marginLeft: 'auto' }}>
            {scope === 'Duplicate' ? (
              <>
                <button onClick={() => { onBulkMerge(sel); afterBulk(); }} className="vd-btn vd-btn-outline vd-btn-tb" style={{ height: 30 }}>Merge selected</button>
                <button onClick={() => { onBulkExclude(sel); afterBulk(); }} className="vd-btn vd-btn-outline vd-btn-tb" style={{ height: 30 }}>Skip selected</button>
              </>
            ) : scope === 'Valid' ? (
              <button onClick={() => { onBulkExclude(sel); afterBulk(); }} className="vd-btn vd-btn-outline vd-btn-tb" style={{ height: 30 }}>Exclude selected</button>
            ) : (
              <>
                <button onClick={() => { onBulkResolve(sel); afterBulk(); }} className="vd-btn vd-btn-primary vd-btn-tb" style={{ height: 30 }}>{scope === 'Warning' || scope === 'LowQuality' ? 'Mark reviewed' : 'Resolve selected'}</button>
                <button onClick={() => { onBulkExclude(sel); afterBulk(); }} className="vd-btn vd-btn-outline vd-btn-tb" style={{ height: 30 }}>Exclude selected</button>
              </>
            )}
          </span>
        </div>
      )}

      {/* table */}
      <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }} className="vd-scroll">
          <div style={{ minWidth: 1120 }}>
            <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 8, padding: '10px 14px', borderBottom: '1px solid var(--ai-border-2)', fontSize: 10, fontWeight: 700, letterSpacing: 0.4, color: 'var(--ai-text-muted)', textTransform: 'uppercase', whiteSpace: 'nowrap', background: '#F8FAFC', position: 'sticky', top: 0, zIndex: 2, alignItems: 'center' }}>
              <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all on page" style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15, cursor: 'pointer' }} />
              <button onClick={() => setSort((s) => ({ dir: s?.dir === 'asc' ? 'desc' : 'asc' }))} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', color: sort ? 'var(--vd-primary)' : 'inherit', cursor: 'pointer', textAlign: 'left' }}>Hostname ⬍</button>
              <span>Vendor / Model</span><span>Version</span><span>Location / Zone</span><span>Owner</span><span>Source file</span><span>Status</span><span>Quality</span><span>Issue</span><span style={{ textAlign: 'right' }}>Action</span>
            </div>
            <div style={{ maxHeight: 440, overflowY: 'auto' }} className="vd-scroll">
              {rows.map((r) => (
                <RRow key={r.id} r={r} scope={scope} checked={sel.has(r.id)} onToggle={() => toggle(r.id)}
                  onResolveQuick={() => onResolveQuick(r.id)} onEdit={() => onEdit(r)} onExclude={() => onExclude(r.id)}
                  onMerge={() => onMerge(r.id)} onSkip={() => onSkip(r.id)} />
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 14px', borderTop: '1px solid var(--ai-border-2)', flexWrap: 'wrap', fontSize: 12.5, color: 'var(--ai-text-muted)' }}>
          <span>{filtered.length.toLocaleString()} record{filtered.length === 1 ? '' : 's'}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>Rows per page: <RowsPerPage options={['10', '25', '50', '100']} value={String(pageSize)} onChange={(v) => { setPageSize(Number(v)); setPage(0); }} /></span>
          <span>{filtered.length === 0 ? 0 : safe * pageSize + 1}–{Math.min(filtered.length, safe * pageSize + pageSize)} of {filtered.length.toLocaleString()}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Pg disabled={safe === 0} onClick={() => setPage(safe - 1)}>◀</Pg>
            <span style={{ minWidth: 24, height: 24, borderRadius: '50%', background: 'var(--vd-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, padding: '0 7px' }}>{safe + 1}</span>
            <span style={{ fontSize: 11.5, color: 'var(--ai-text-faint)' }}>of {pageCount}</span>
            <Pg disabled={safe >= pageCount - 1} onClick={() => setPage(safe + 1)}>▶</Pg>
          </span>
        </div>
      </div>
    </div>
  );
}

function RRow({ r, scope, checked, onToggle, onResolveQuick, onEdit, onExclude, onMerge, onSkip }: {
  r: ExtractedRecord; scope: ExtractStatus; checked: boolean; onToggle: () => void;
  onResolveQuick: () => void; onEdit: () => void; onExclude: () => void; onMerge: () => void; onSkip: () => void;
}) {
  const m = META[r.status];
  const qColor = r.quality >= 95 ? 'var(--vd-green-text)' : r.quality >= 85 ? 'var(--vd-amber-text)' : 'var(--vd-red-text)';
  return (
    <div className="vd-row" style={{ display: 'grid', gridTemplateColumns: GRID, gap: 8, alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--ai-border-2)', background: '#fff' }}>
      <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Select ${r.host}`} style={{ accentColor: 'var(--vd-primary)', width: 15, height: 15, cursor: 'pointer' }} />
      <span title={r.host} style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-heading)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.host}</span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 12.5, color: 'var(--ai-text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.vendor}</span>
        <span style={{ display: 'block', fontSize: 11.5, color: 'var(--ai-text-faint)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.model}</span>
      </span>
      <span style={{ fontSize: 12, color: 'var(--ai-text-body)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{r.version}</span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 12.5, color: r.location ? 'var(--ai-text-body)' : 'var(--vd-red-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.location || 'Missing'}</span>
        <span style={{ display: 'block', fontSize: 11, color: 'var(--ai-text-faint)' }}>{r.zone}</span>
      </span>
      <span title={r.owner || 'Missing'} style={{ fontSize: 12.5, color: r.owner ? 'var(--ai-text-body)' : 'var(--vd-red-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.owner || 'Missing'}</span>
      <span title={r.sourceFile} style={{ fontSize: 11.5, color: 'var(--vd-text-secondary)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.sourceFile}</span>
      <span><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 999, color: m.color, background: m.bg }}>{m.icon}{r.resolved ? 'Resolved' : r.status === 'Valid' ? 'Ready' : r.status}</span></span>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: qColor }}>{r.quality}%</span>
      <span title={r.issue || '—'} style={{ fontSize: 11.5, color: 'var(--ai-text-faint)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.issue || '—'}</span>
      <span style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        {scope === 'Duplicate' ? (
          <>
            <RowAction onClick={onMerge}>Merge</RowAction>
            <RowAction onClick={onSkip} muted>Skip</RowAction>
          </>
        ) : scope === 'Valid' ? (
          <RowAction onClick={onExclude} muted>Exclude</RowAction>
        ) : scope === 'Warning' || scope === 'LowQuality' ? (
          <>
            <RowAction onClick={onResolveQuick}>Mark reviewed</RowAction>
            <RowAction onClick={onExclude} muted>Exclude</RowAction>
          </>
        ) : (
          <>
            <RowAction onClick={onEdit}>Resolve</RowAction>
            <RowAction onClick={onExclude} muted>Exclude</RowAction>
          </>
        )}
      </span>
    </div>
  );
}

function RowAction({ children, onClick, muted }: { children: ReactNode; onClick: () => void; muted?: boolean }) {
  return <button onClick={onClick} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, fontSize: 12, fontWeight: 600, color: muted ? 'var(--ai-text-muted)' : 'var(--vd-primary)', cursor: 'pointer', whiteSpace: 'nowrap' }}>{children}</button>;
}

function MiniSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="vd-field">
      <span className="vd-field-label">{label}</span>
      <VdSelect value={value} onChange={onChange} options={options} minWidth={130} ariaLabel={label} style={{ height: 36 }} />
    </label>
  );
}
function Pg({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} disabled={disabled} className="vd-btn" style={{ minWidth: 28, height: 28, padding: '0 8px', borderRadius: 8, border: '1px solid var(--ai-border-3)', background: '#fff', color: disabled ? '#C0C9D3' : 'var(--vd-text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, cursor: disabled ? 'default' : 'pointer' }}>{children}</button>;
}

/* -------------------------------------------------------------------------- */
/* Resolve drawer                                                              */
/* -------------------------------------------------------------------------- */
function ResolveDrawer({ rec, onClose, onSave, onMerge, onExclude }: {
  rec: ExtractedRecord; onClose: () => void;
  onSave: (patch: Partial<Pick<ExtractedRecord, 'vendor' | 'model' | 'version' | 'location' | 'zone' | 'owner'>>) => void;
  onMerge: () => void; onExclude: () => void;
}) {
  const [vendor, setVendor] = useState(rec.vendor === 'Unknown' ? IMPORT_VENDORS[0] : rec.vendor);
  const [model, setModel] = useState(rec.model === 'Unrecognized model' ? IMPORT_MODELS[0].model : rec.model);
  const [version, setVersion] = useState(rec.version);
  const [location, setLocation] = useState(rec.location || IMPORT_LOCATIONS[0]);
  const [zone, setZone] = useState(rec.zone);
  const [owner, setOwner] = useState(rec.owner || IMPORT_OWNERS[0]);
  const isDup = rec.status === 'Duplicate';

  return (
    <Drawer labelledBy="resolve-title" onClose={onClose} width="min(460px,94vw)">
      <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--ai-border-2)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <span style={{ flex: '0 0 auto', width: 34, height: 34, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: META[rec.status].color, background: META[rec.status].bg }}>{META[rec.status].icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 id="resolve-title" style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 600, fontSize: 16, color: 'var(--vd-text-heading)' }}>Resolve record</h3>
          <div style={{ fontSize: 12.5, color: 'var(--vd-text-muted)', marginTop: 2, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{rec.host}</div>
        </div>
        <button onClick={onClose} aria-label="Close" className="vd-btn vd-btn-icon" style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconX size={15} /></button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }} className="vd-scroll">
        {rec.issue && (
          <div style={{ display: 'flex', gap: 9, padding: '11px 13px', marginBottom: 16, background: META[rec.status].bg, borderRadius: 10, fontSize: 12.5, color: META[rec.status].color, fontWeight: 500 }}>
            <span style={{ flex: '0 0 auto' }}>{META[rec.status].icon}</span>{rec.issue}
          </div>
        )}

        {isDup ? (
          <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', lineHeight: 1.6 }}>
            This record matches an existing governed asset by hostname. Merge it to update the existing asset, or skip it to leave the inventory unchanged.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <DField label="Vendor"><VdSelect value={vendor} onChange={setVendor} options={IMPORT_VENDORS} ariaLabel="Vendor" style={{ width: '100%', height: 42 }} /></DField>
            <DField label="Model"><VdSelect value={model} onChange={setModel} options={IMPORT_MODELS.map((m) => m.model)} ariaLabel="Model" style={{ width: '100%', height: 42 }} /></DField>
            <DField label="Version"><input className="vd-input" value={version} onChange={(e) => setVersion(e.target.value)} style={{ height: 42 }} /></DField>
            <DField label="Location"><VdSelect value={location} onChange={setLocation} options={IMPORT_LOCATIONS} ariaLabel="Location" style={{ width: '100%', height: 42 }} /></DField>
            <DField label="Zone"><VdSelect value={zone} onChange={(v) => setZone(v as ExtractedRecord['zone'])} options={IMPORT_ZONES} ariaLabel="Zone" style={{ width: '100%', height: 42 }} /></DField>
            <DField label="Owner"><VdSelect value={owner} onChange={setOwner} options={IMPORT_OWNERS} ariaLabel="Owner" style={{ width: '100%', height: 42 }} /></DField>
          </div>
        )}
      </div>

      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--ai-border-2)', display: 'flex', gap: 10 }}>
        <button onClick={onExclude} className="vd-btn vd-btn-outline" style={{ padding: '10px 14px', borderRadius: 10, fontSize: 13 }}>Exclude</button>
        {isDup ? (
          <button onClick={onMerge} className="vd-btn vd-btn-primary" style={{ marginLeft: 'auto', padding: '10px 18px', borderRadius: 10, fontSize: 13.5, boxShadow: 'var(--vd-shadow-primary-btn)' }}>Merge into existing</button>
        ) : (
          <button onClick={() => onSave({ vendor, model, version, location, zone, owner })} className="vd-btn vd-btn-primary" style={{ marginLeft: 'auto', padding: '10px 18px', borderRadius: 10, fontSize: 13.5, boxShadow: 'var(--vd-shadow-primary-btn)' }}>Save &amp; mark ready</button>
        )}
      </div>
    </Drawer>
  );
}
function DField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--vd-text-label)', marginBottom: 6 }}>{label}</span>
      {children}
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/* Commit confirmation modal                                                   */
/* -------------------------------------------------------------------------- */
function CommitModal({ fileLabel, total, ready, created, updated, skipped, excluded, preview, onCancel, onCommit }: {
  fileLabel: string; total: number; ready: number; created: number; updated: number; skipped: number; excluded: number;
  preview: ExtractedRecord[]; onCancel: () => void; onCommit: () => void;
}) {
  return (
    <Modal labelledBy="commit-title" onClose={onCancel} width="min(560px,94vw)">
      <div style={{ padding: '20px 22px 14px' }}>
        <h3 id="commit-title" style={{ margin: 0, fontFamily: 'Outfit', fontWeight: 700, fontSize: 19, color: 'var(--vd-text-heading)' }}>Commit reviewed assets</h3>
        <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--vd-text-secondary)', lineHeight: 1.5 }}>
          Committed records become part of the governed <b>Asset Inventory</b>. Excluded, duplicate-skipped, and unresolved records are not committed.
        </p>
      </div>
      <div style={{ padding: '0 22px 8px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <SumRow label="Source file" value={fileLabel} mono />
          <SumRow label="Total detected" value={total.toLocaleString()} />
          <SumRow label="Ready to commit" value={ready.toLocaleString()} tone="green" />
          <SumRow label="New assets created" value={created.toLocaleString()} tone="green" />
          <SumRow label="Existing assets updated" value={updated.toLocaleString()} tone="blue" />
          <SumRow label="Duplicates skipped" value={skipped.toLocaleString()} />
          <SumRow label="Records excluded" value={excluded.toLocaleString()} />
          <SumRow label="Destination" value="Asset Inventory" />
        </div>

        {preview.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', color: 'var(--ai-text-muted)', marginBottom: 6 }}>Preview · assets being committed</div>
            <div style={{ border: '1px solid var(--ai-border-2)', borderRadius: 10, overflow: 'hidden' }}>
              {preview.map((r, i) => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderBottom: i < preview.length - 1 ? '1px solid var(--ai-border-2)' : 'none', fontSize: 12.5 }}>
                  <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 600, color: 'var(--vd-text-heading)' }}>{r.host}</span>
                  <span style={{ color: 'var(--ai-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.model}</span>
                  <span style={{ marginLeft: 'auto', color: 'var(--ai-text-faint)' }}>{r.location}</span>
                </div>
              ))}
              {ready > preview.length && <div style={{ padding: '8px 12px', fontSize: 12, color: 'var(--ai-text-faint)', background: '#F8FAFC' }}>+ {(ready - preview.length).toLocaleString()} more</div>}
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 10, padding: '14px 22px 20px', flexWrap: 'wrap' }}>
        <button onClick={onCancel} className="vd-btn vd-btn-outline" style={{ padding: '10px 16px', borderRadius: 10, fontSize: 13.5 }}>Cancel</button>
        <button onClick={onCancel} className="vd-btn vd-btn-ghost" style={{ padding: '10px 16px', borderRadius: 10, fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>Back to review</button>
        <button onClick={onCommit} disabled={ready === 0} className="vd-btn vd-btn-primary" style={{ marginLeft: 'auto', padding: '10px 20px', borderRadius: 10, fontSize: 14, boxShadow: 'var(--vd-shadow-primary-btn)' }}>Commit {ready.toLocaleString()} Asset{ready === 1 ? '' : 's'}</button>
      </div>
    </Modal>
  );
}
function SumRow({ label, value, tone, mono }: { label: string; value: string; tone?: 'green' | 'blue'; mono?: boolean }) {
  const color = tone === 'green' ? 'var(--vd-green-text)' : tone === 'blue' ? 'var(--vd-primary)' : 'var(--vd-text-heading)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '9px 12px', background: '#F8FAFC', border: '1px solid var(--ai-border-2)', borderRadius: 9 }}>
      <span style={{ fontSize: 12, color: 'var(--vd-text-muted)' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color, fontFamily: mono ? 'ui-monospace, SFMono-Regular, Menlo, monospace' : undefined, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Success view                                                                */
/* -------------------------------------------------------------------------- */
function SuccessView({ result, onOpenInventory, onImportMore, onDownload }: {
  result: { created: number; updated: number; skipped: number; excluded: number; failed: number; at: string; file: string };
  onOpenInventory?: () => void; onImportMore: () => void; onDownload: () => void;
}) {
  return (
    <div style={{ padding: '10px 4px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', background: 'var(--vd-green-bg)', border: '1px solid var(--vd-green-border)', borderRadius: 14, marginBottom: 16 }}>
        <span style={{ flex: '0 0 auto', width: 44, height: 44, borderRadius: 12, background: 'var(--vd-green)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconCircleCheck size={24} /></span>
        <div>
          <div style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 17, color: 'var(--vd-green-text)' }}>Assets committed successfully</div>
          <div style={{ fontSize: 13, color: 'var(--vd-text-secondary)', marginTop: 2 }}>{result.file} · {result.at}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, marginBottom: 18 }}>
        <SummaryTile tone="green" value={result.created} label="Assets created" />
        <SummaryTile tone="blue" value={result.updated} label="Assets updated" />
        <SummaryTile tone="neutral" value={result.skipped} label="Duplicates skipped" />
        <SummaryTile tone="neutral" value={result.excluded} label="Records excluded" />
        <SummaryTile tone="red" value={result.failed} label="Failed records" />
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button onClick={onOpenInventory} className="vd-btn vd-btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 18px', borderRadius: 11, fontSize: 14, boxShadow: 'var(--vd-shadow-primary-btn)' }}><IconArrowUpRight size={15} /> Open Asset Inventory</button>
        <button onClick={onDownload} className="vd-btn vd-btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 16px', borderRadius: 11, fontSize: 13.5 }}><IconDownload size={15} style={{ color: 'var(--vd-primary)' }} /> Download commit report</button>
        <button onClick={onImportMore} className="vd-btn vd-btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 16px', borderRadius: 11, fontSize: 13.5 }}><IconUploadCloud size={15} style={{ color: 'var(--vd-primary)' }} /> Import more files</button>
        <button disabled={result.failed === 0} className="vd-btn vd-btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 16px', borderRadius: 11, fontSize: 13.5, opacity: result.failed === 0 ? 0.5 : 1, cursor: result.failed === 0 ? 'not-allowed' : 'pointer' }}>Review failed records</button>
      </div>
    </div>
  );
}
