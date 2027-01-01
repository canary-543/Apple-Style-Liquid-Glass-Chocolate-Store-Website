import { createContext, useContext, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { GlassButton, type GlassButtonProps } from '../liquid-glass/glass-button';
import { GlassActionButton, type GlassActionButtonProps } from '../liquid-glass/glass-action-button';
import { GlassCard, type GlassCardProps } from '../liquid-glass/glass-card';
import { GlassButtonGroup, GlassButtonGroupItem } from '../liquid-glass/glass-button-group';

const LiquidGlassModeContext = createContext<boolean>(false);

export function LiquidGlassModeProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  return (
    <LiquidGlassModeContext.Provider value={enabled}>
      {children}
    </LiquidGlassModeContext.Provider>
  );
}

export function useLiquidGlassEnabled(): boolean {
  return useContext(LiquidGlassModeContext);
}

/**
 * Crisp static editorial badge — replaces the marquee GlassBadge so short
 * tags like NEW / BEST / VEGAN / SALE never clip or scroll awkwardly.
 */
export function UiBadge({
  children,
  tone = 'amber',
  className = '',
}: {
  children: ReactNode;
  tone?: 'dark' | 'amber' | 'green' | 'berry' | 'gold';
  className?: string;
}) {
  const styles: Record<typeof tone, string> = {
    dark: 'bg-[#23120b] text-[#f8d98c] border border-[#f8d98c]/20',
    amber: 'bg-[#c87a24] text-white border border-white/15',
    green: 'bg-[#2f6846] text-white border border-white/15',
    berry: 'bg-[#b33249] text-white border border-white/15',
    gold: 'bg-[#e7aa44] text-[#23120b] border border-[#23120b]/10',
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase shadow-sm ${styles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Performance-adaptive button: renders ultra-lightweight CSS glass/solid button
 * when Liquid Glass is OFF (<5% GPU), and swaps live to the official WebGL
 * refraction <GlassButton> when Liquid Glass is toggled ON.
 */
export function UiButton({
  size = 'md',
  material,
  surface = 'hybrid',
  className = '',
  children,
  onClick,
  ...rest
}: GlassButtonProps & { onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'] }) {
  const glass = useLiquidGlassEnabled();

  if (glass) {
    return (
      <GlassButton
        size={size}
        material={material}
        surface={surface}
        className={className}
        onClick={onClick}
        {...rest}
      >
        {children}
      </GlassButton>
    );
  }

  const sizeCls =
    size === 'sm'
      ? 'h-9 px-3.5 text-xs'
      : size === 'lg'
      ? 'h-12 px-6 text-base'
      : 'h-10 px-5 text-sm';

  const hasDarkBg = /\bbg-\[#(1d1d1f|2b150d|23120b|b83d38|1b0e09)\]/i.test(className);
  const fallbackTheme = hasDarkBg
    ? 'shadow-[0_4px_14px_-4px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] hover:opacity-92'
    : 'border border-[#1d1d1f]/12 bg-white/80 backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] hover:bg-white';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-full whitespace-nowrap transition-colors duration-200 disabled:opacity-50 ${sizeCls} ${fallbackTheme} ${className}`}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}

/**
 * Performance-adaptive async action button. Renders sleek CSS pill when
 * Liquid Glass is OFF and real WebGL <GlassActionButton> when ON.
 */
export function UiActionButton({
  size = 'md',
  material,
  className = '',
  children,
  onAction,
  pendingLabel,
  successLabel,
  resetAfter,
  ...rest
}: GlassActionButtonProps) {
  const glass = useLiquidGlassEnabled();

  if (glass) {
    return (
      <GlassActionButton
        size={size}
        material={material}
        className={className}
        onAction={onAction}
        pendingLabel={pendingLabel}
        successLabel={successLabel}
        resetAfter={resetAfter}
        {...rest}
      >
        {children}
      </GlassActionButton>
    );
  }

  const sizeCls =
    size === 'sm'
      ? 'h-9 px-3.5 text-xs'
      : size === 'lg'
      ? 'h-12 px-6 text-base'
      : 'h-10 px-5 text-sm';

  return (
    <button
      type="button"
      onClick={() => {
        void onAction?.();
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full whitespace-nowrap shadow-[0_6px_18px_-6px_rgba(38,20,13,0.5),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-150 hover:brightness-110 active:scale-[0.97] ${sizeCls} ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Performance-adaptive frosted glass card. Uses fast CSS backdrop-blur when
 * Liquid Glass is OFF and swaps live to official WebGL <GlassCard> when ON.
 */
export function UiCard({
  tint,
  blur,
  className = '',
  children,
}: GlassCardProps) {
  const glass = useLiquidGlassEnabled();

  if (glass) {
    return (
      <GlassCard tint={tint} blur={blur} className={className}>
        {children}
      </GlassCard>
    );
  }

  return (
    <div
      className={`backdrop-blur-md shadow-[0_10px_30px_-16px_rgba(38,20,13,0.22),inset_0_1px_0_rgba(255,255,255,0.65)] ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Performance-adaptive segmented button group.
 */
export function UiButtonGroup({
  className = '',
  size = 'md',
  children,
  'aria-label': ariaLabel,
}: {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  'aria-label'?: string;
}) {
  const glass = useLiquidGlassEnabled();

  if (glass) {
    return (
      <GlassButtonGroup aria-label={ariaLabel} size={size} className={className}>
        {children}
      </GlassButtonGroup>
    );
  }

  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 rounded-full border border-[#1d1d1f]/10 bg-white/60 p-1 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] ${className}`}
    >
      {children}
    </div>
  );
}

export function UiButtonGroupItem({
  className = '',
  children,
  onClick,
  'aria-pressed': ariaPressed,
}: {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  'aria-pressed'?: boolean;
}) {
  const glass = useLiquidGlassEnabled();

  if (glass) {
    return (
      <GlassButtonGroupItem
        aria-pressed={ariaPressed}
        onClick={onClick}
        className={className}
      >
        {children}
      </GlassButtonGroupItem>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={ariaPressed}
      onClick={onClick}
      className={`inline-flex h-8 items-center justify-center rounded-full px-3.5 text-xs whitespace-nowrap transition-colors duration-200 ${
        ariaPressed ? 'shadow-sm' : 'hover:bg-white/60'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Clean Apple frosted search pill.
 */
export function UiSearch({
  value,
  onClear,
  className = '',
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { onClear?: () => void }) {
  const hasVal = typeof value === 'string' && value.length > 0;
  return (
    <div
      className={`relative flex h-10 items-center rounded-full border border-[#1d1d1f]/10 bg-white/75 px-3.5 backdrop-blur-md transition-colors focus-within:border-[#1d1d1f]/25 focus-within:bg-white ${className}`}
    >
      <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-[#6e6e73]" aria-hidden="true" />
      <input
        type="text"
        value={value}
        className="w-full bg-transparent text-[13px] text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none"
        {...rest}
      />
      {hasVal && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="ml-1.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#6e6e73] transition-colors hover:text-[#1d1d1f]"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/**
 * Calm minimal range slider matching Apple Liquid Glass styling.
 */
export function UiSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  'aria-label': ariaLabel,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange: (val: number) => void;
  'aria-label'?: string;
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={ariaLabel}
      onChange={(e) => onValueChange(Number(e.target.value))}
      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/[0.1] accent-[#1d1d1f]"
    />
  );
}
