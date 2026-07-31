import { useState } from 'react';
import type { ReactNode } from 'react';
import type { SignalLink } from '../../types';
import { SIGNAL_SEVERITY_STYLES, SIGNAL_KIND_STYLES } from '../../data/assetIntelligence';
import { Drawer } from '../../components/Drawer';
import { IconX, IconExternal, IconPlusCircle, IconCircleCheck, IconClock } from '../../components/icons';

interface SignalDrawerProps {
  link: SignalLink;
  onClose: () => void;
  onViewAsset: (host: string) => void;
}

const LABEL_STYLE = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: 0.6,
  color: 'var(--vd-text-label)',
  textTransform: 'uppercase' as const,
};

export function SignalDrawer({ link, onClose, onViewAsset }: SignalDrawerProps) {
  const [alertCreated, setAlertCreated] = useState(false);
  const sev = SIGNAL_SEVERITY_STYLES[link.severity];
  const kind = SIGNAL_KIND_STYLES[link.kind];
  const isAdvisory = link.kind === 'Advisory';
  const eyebrow = isAdvisory ? 'Security advisory' : 'Lifecycle milestone';
  const summaryLabel = isAdvisory ? 'Advisory summary' : 'Lifecycle detail';
  const alreadyLinked = Boolean(link.linkedAlertId);

  const meta: Array<{ k: string; v: string }> = [
    { k: 'Advisory', v: link.signalId },
    { k: 'Severity', v: link.severity },
    { k: 'Type', v: isAdvisory ? 'Vulnerability' : 'Lifecycle milestone' },
    { k: 'Published', v: link.published },
    { k: 'Affected platform', v: link.affectedPlatform },
    { k: 'Affected versions', v: link.affectedVersions },
    { k: 'Affected asset', v: link.host },
    { k: 'Running version', v: link.runningVersion },
  ];

  return (
    <Drawer labelledBy="signal-drawer-title" onClose={onClose}>
      <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--ai-border-2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ ...LABEL_STYLE, color: isAdvisory ? 'var(--vd-red-text)' : 'var(--vd-primary)' }}>{eyebrow}</div>
            <div
              id="signal-drawer-title"
              style={{
                fontFamily: 'Outfit',
                fontWeight: 700,
                fontSize: 18,
                color: 'var(--vd-text-heading)',
                marginTop: 7,
                wordBreak: 'break-word',
              }}
            >
              {link.signalId}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 11, flexWrap: 'wrap' }}>
              <Badge bg={kind.bg} color={kind.color}>
                {link.kind}
              </Badge>
              <Badge bg={sev.bg} color={sev.color}>
                {link.severity}
              </Badge>
            </div>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="vd-btn vd-btn-icon"
            style={{ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
          >
            <IconX size={15} />
          </button>
        </div>
      </div>

      <div className="vd-scroll" style={{ padding: 20, overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
        <div style={LABEL_STYLE}>Why this asset is affected</div>
        <p style={{ fontSize: 13.5, color: 'var(--ai-text-body)', marginTop: 8, lineHeight: 1.55, fontWeight: 500 }}>
          {link.whyAffected}
        </p>

        <div style={{ ...LABEL_STYLE, marginTop: 20 }}>{summaryLabel}</div>
        <div
          className="vd-scroll"
          style={{
            marginTop: 8,
            maxHeight: 220,
            overflowY: 'auto',
            border: '1px solid var(--ai-border-2)',
            borderRadius: 12,
            padding: '12px 14px',
            background: '#FBFCFE',
          }}
        >
          <p style={{ margin: 0, fontSize: 13, color: '#3D4A63', lineHeight: 1.6 }}>{link.summary}</p>
        </div>
        <a
          href={link.sourceUrl}
          target="_blank"
          rel="noreferrer noopener"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 12.5, fontWeight: 600, color: 'var(--vd-link)' }}
        >
          View source advisory
          <IconExternal size={13} />
        </a>

        <div style={{ ...LABEL_STYLE, marginTop: 22 }}>Details</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px', marginTop: 10 }}>
          {meta.map((f) => (
            <div key={f.k} style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11.5, color: 'var(--ai-text-muted)' }}>{f.k}</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ai-text-body)', marginTop: 2, wordBreak: 'break-word' }}>{f.v}</div>
            </div>
          ))}
        </div>

        {alreadyLinked && (
          <div
            style={{
              marginTop: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 13px',
              background: 'var(--vd-blue-tint-bg, #EAF1F7)',
              border: '1px solid var(--vd-insight-border)',
              borderRadius: 11,
              fontSize: 12.5,
              color: '#2A3340',
            }}
          >
            <IconClock size={15} style={{ color: 'var(--vd-primary)', flex: '0 0 auto' }} />
            Linked to lifecycle alert <strong>{link.linkedAlertId}</strong>
          </div>
        )}
      </div>

      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--ai-border-2)', display: 'flex', gap: 8 }}>
        <button
          className="vd-btn vd-btn-outline"
          onClick={() => onViewAsset(link.host)}
          style={{ flex: '1 1 auto', padding: '11px 14px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}
        >
          View asset
        </button>
        {!alreadyLinked &&
          (alertCreated ? (
            <button
              className="vd-btn vd-btn-outline"
              disabled
              style={{ flex: '1 1 auto', padding: '11px 14px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, color: 'var(--vd-green-text)', borderColor: 'var(--vd-green-border)', background: 'var(--vd-green-bg)' }}
            >
              <IconCircleCheck size={15} style={{ color: 'var(--vd-green)' }} />
              Lifecycle alert created
            </button>
          ) : (
            <button
              className="vd-btn vd-btn-primary"
              onClick={() => setAlertCreated(true)}
              style={{ flex: '1 1 auto', padding: '11px 14px', borderRadius: 11, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, boxShadow: 'var(--vd-shadow-primary-btn)' }}
            >
              <IconPlusCircle size={16} />
              Create lifecycle alert
            </button>
          ))}
      </div>
    </Drawer>
  );
}

function Badge({ bg, color, children }: { bg: string; color: string; children: ReactNode }) {
  return (
    <span style={{ display: 'inline-block', fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: bg, color }}>
      {children}
    </span>
  );
}
