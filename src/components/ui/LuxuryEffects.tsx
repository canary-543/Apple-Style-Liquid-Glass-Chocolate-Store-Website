import type { ReactNode } from 'react';
import { ChevronDown, Volume2, VolumeX } from 'lucide-react';

/**
 * Animated conic gold border beam wrapping featured luxury cards.
 * Uses pure CSS @property rotation for near-zero GPU cost.
 */
export function BorderBeam({ active = true, className = '' }: { active?: boolean; className?: string }) {
  if (!active) return null;
  return <span aria-hidden="true" className={`border-beam-ring ${className}`} />;
}

/**
 * Warm amber-cocoa Thinking Orbs displayed during pending async states.
 */
export function ThinkingOrbs({ label, light = false }: { label?: string; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" role="status" aria-live="polite">
      <span className="inline-flex items-center gap-1.5" aria-hidden="true">
        <span className="thinking-orb" style={{ animationDelay: '0s' }} />
        <span className="thinking-orb" style={{ animationDelay: '0.18s' }} />
        <span className="thinking-orb" style={{ animationDelay: '0.36s' }} />
      </span>
      {label ? (
        <span className={`text-xs font-medium tracking-wide ${light ? 'text-[#f2dfc4]' : 'text-[#6e5243]'}`}>
          {label}
        </span>
      ) : null}
    </span>
  );
}

/**
 * SVG feGaussianBlur + feColorMatrix Gooey Chocolate Melt section divider.
 * Creates an organic pouring-ganache silhouette transitioning between light & dark worlds.
 */
export function GooeyMeltDivider({
  topColor = '#faf3e7',
  bottomColor = '#22120b',
  flip = false,
}: {
  topColor?: string;
  bottomColor?: string;
  flip?: boolean;
}) {
  const filterId = flip ? 'cf-gooey-melt-flip' : 'cf-gooey-melt';
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden select-none leading-none -my-px pointer-events-none"
      style={{ backgroundColor: topColor, height: '86px' }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`w-full h-full block ${flip ? 'rotate-180' : ''}`}
      >
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`} fill={bottomColor}>
          <rect x="-20" y="64" width="1480" height="70" />
          <circle cx="110" cy="64" r="34" />
          <ellipse cx="250" cy="62" rx="46" ry="26" />
          <circle cx="420" cy="66" r="28" />
          <ellipse cx="620" cy="62" rx="58" ry="28" />
          <circle cx="810" cy="66" r="32" />
          <ellipse cx="1010" cy="60" rx="54" ry="28" />
          <circle cx="1195" cy="65" r="30" />
          <ellipse cx="1340" cy="62" rx="48" ry="26" />
        </g>
        {/* Subtle molten specular highlight along melt lip */}
        <path
          d="M0 78 C 120 42, 260 98, 420 66 C 580 34, 720 96, 890 66 C 1060 36, 1240 94, 1440 60"
          fill="none"
          stroke="rgba(248, 215, 132, 0.24)"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}

/**
 * Gaze cueing indicator directing attention naturally toward interactive content below.
 */
export function GazeCueArrow({
  label,
  onClick,
  light = false,
}: {
  label: string;
  onClick?: () => void;
  light?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
        light ? 'text-[#ebd4b2] hover:text-[#fff6e5]' : 'text-[#6a4c3b] hover:text-[#24130c]'
      }`}
    >
      <span>{label}</span>
      <span
        className={`gaze-cue inline-flex items-center justify-center h-7 w-7 rounded-full border transition-colors ${
          light
            ? 'border-[#e7aa44]/40 bg-[#e7aa44]/10 group-hover:bg-[#e7aa44]/20'
            : 'border-[#24130c]/18 bg-[#fffbf4]/80 group-hover:border-[#c87a24]'
        }`}
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

/**
 * Sound control with Voice Glow & concentric Voice Ring acoustic waves when active.
 */
export function VoiceControlButton({
  enabled,
  onToggle,
  size = 'md',
  label,
  className = '',
  children,
}: {
  enabled: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={label ?? (enabled ? 'Disable sound effects' : 'Enable sound effects')}
      className={`relative inline-flex items-center justify-center gap-2 rounded-full border transition-all duration-300 ${
        enabled
          ? 'border-[#e7aa44]/70 bg-[#24130c] text-[#fae19c] voice-glow-active'
          : 'border-[#24130c]/16 bg-[#fffbf4] text-[#4e2b1d] hover:border-[#24130c]/32'
      } ${size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'} ${className}`}
    >
      {enabled ? (
        <>
          <span aria-hidden="true" className="voice-ring" />
          <span aria-hidden="true" className="voice-ring voice-ring-delay" />
        </>
      ) : null}
      {enabled ? <Volume2 className={iconSize} /> : <VolumeX className={iconSize} />}
      {children ?? <span className="font-medium">{enabled ? 'Sound On' : 'Sound Off'}</span>}
    </button>
  );
}
