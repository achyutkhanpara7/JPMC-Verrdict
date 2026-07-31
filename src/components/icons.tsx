import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base(size: number, props: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 2,
    // These are Feather/Lucide-style single-stroke paths; without rounded
    // caps/joins their sharp vertices (arrowheads, chevrons, checks) render
    // as spiky miter points and look broken. Round is the intended finish.
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...props,
  };
}

export function IconOverview({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function IconAssets({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M12 3 2 8.5 12 14l10-5.5L12 3Z" />
      <path d="M2 13.5 12 19l10-5.5" />
    </svg>
  );
}

export function IconLifecycleAlerts({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function IconClock({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function IconCompliance({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function IconChangeAssurance({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M17 3l4 4-4 4" />
      <path d="M21 7H7" />
      <path d="M7 21l-4-4 4-4" />
      <path d="M3 17h14" />
    </svg>
  );
}

export function IconTrendAnalysis({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

export function IconAuditLedger({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h6" />
    </svg>
  );
}

export function IconSettings({ size = 19, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 6.6 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H2a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 3.2 6.6l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H8a1.6 1.6 0 0 0 1-1.5V2a2 2 0 0 1 4 0v.1A1.6 1.6 0 0 0 15 3.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V8a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
    </svg>
  );
}

export function IconChevronLeft({ size = 18, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function IconChevronDown({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function IconChevronRight({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function IconBell({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  );
}

export function IconGlobe({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
    </svg>
  );
}

export function IconAlertTriangle({ size = 24, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

export function IconLock({ size = 34, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function IconTrendUp({ size = 17, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M3 12h4l3 8 4-16 3 8h4" />
    </svg>
  );
}

export function IconCheckCircle({ size = 17, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 5-5" />
    </svg>
  );
}

export function IconRefresh({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function IconFilter({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M3 4h18l-7 8v6l-4 2v-8L3 4Z" />
    </svg>
  );
}

export function IconSearch({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function IconSparkle({ size = 16, ...p }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M12 2l1.9 5.6L19.5 9.5 14 11.4 12 17l-2-5.6L4.5 9.5 10 7.6 12 2Z" />
    </svg>
  );
}

export function IconCircleCheck({ size = 17, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="m9 11 3 3 8-8" />
      <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

export function IconLink({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5" />
      <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5" />
    </svg>
  );
}

export function IconPulse({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
    </svg>
  );
}

export function IconShieldCheck({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M12 3 4 6v6c0 5 3.5 7.5 8 9 4.5-1.5 8-4 8-9V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function IconDatabase({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </svg>
  );
}

export function IconFileDoc({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h6" />
    </svg>
  );
}

export function IconInfo({ size = 18, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

export function IconXCircle({ size = 18, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9.5 9.5 5 5m0-5-5 5" />
    </svg>
  );
}

export function IconX({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function IconSliders({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M21 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

export function IconMapPin({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function IconBookmark({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M6 3h12v18l-6-4-6 4Z" />
    </svg>
  );
}

export function IconUploadCloud({ size = 22, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" />
      <path d="M12 19v-7" />
      <path d="m9 15 3-3 3 3" />
    </svg>
  );
}

export function IconDownload({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M12 4v12M7 12l5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function IconLightbulb({ size = 18, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 2a6 6 0 0 0-3.5 10.9c.6.44 1 1.15 1 1.95V16h5v-1.15c0-.8.4-1.5 1-1.95A6 6 0 0 0 12 2Z" />
    </svg>
  );
}

export function IconBrackets({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M8 3a3 3 0 0 0-3 3v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a3 3 0 0 0 3 3" />
      <path d="M16 3a3 3 0 0 1 3 3v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a3 3 0 0 1-3 3" />
    </svg>
  );
}

export function IconPlusCircle({ size = 17, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

export function IconArrowUpRight({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function IconNetwork({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="5" r="2.4" />
      <circle cx="5" cy="19" r="2.4" />
      <circle cx="19" cy="19" r="2.4" />
      <path d="M12 7.4v4M12 11.4 6.6 16.8M12 11.4l5.4 5.4" />
    </svg>
  );
}

export function IconSortArrows({ size = 13, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
    </svg>
  );
}

export function IconTrendUpSmall({ size = 14, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M3 17 9 11l4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

export function IconSparkle2({ size = 22, ...p }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M12 2l1.7 5L19 8.5 14 10.3 12 15l-2-4.7L5 8.5 10.3 7 12 2Z" />
      <circle cx="18.5" cy="17.5" r="1.6" />
      <circle cx="6" cy="16" r="1.2" />
    </svg>
  );
}

export function IconLayers({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M12 3 2 8.5 12 14l10-5.5L12 3Z" />
      <path d="M2 13.5 12 19l10-5.5" />
    </svg>
  );
}

export function IconLock2({ size = 44, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function IconPlay({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)} fill="currentColor" stroke="none">
      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

export function IconMoreVertical({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="5" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="12" cy="19" r="1.4" />
    </svg>
  );
}

export function IconCalendar({ size = 15, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9h18M8 3v3M16 3v3" />
    </svg>
  );
}

export function IconExternal({ size = 13, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function IconArrowDownRight({ size = 14, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M7 7l10 10" />
      <path d="M17 7v10H7" />
    </svg>
  );
}

export function IconGauge({ size = 20, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <path d="M12 13a2 2 0 1 0 2 2" />
      <path d="M4 18a9 9 0 1 1 16 0" />
      <path d="m14.5 10.5-2 2.5" />
    </svg>
  );
}

export function IconUser({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

/* Selected-option marker: a checkmark inside a rounded square (matches
   the platform dropdown reference). */
export function IconCheckSquare({ size = 16, ...p }: IconProps) {
  return (
    <svg {...base(size, p)}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="m8 12 2.5 2.5L16 9" />
    </svg>
  );
}
