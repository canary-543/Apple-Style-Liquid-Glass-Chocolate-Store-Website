import { useEffect, useState } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import type { ChocolateProduct } from '../data/products';
import { UiButton } from './ui/AdaptiveGlass';

export type NavSectionId = 'discover' | 'unwrap' | 'ingredients' | 'shop';

export type HeaderProps = {
  products: ChocolateProduct[];
  cartCount: number;
  activeTab: NavSectionId;
  inCartView: boolean;
  soundEnabled: boolean;
  gentleMotion: boolean;
  liquidGlassEnabled: boolean;
  giftWrap: boolean;
  onToggleSound: (next: boolean) => void;
  onToggleGentle: (next: boolean) => void;
  onToggleLiquidGlass: (next: boolean, originEl?: HTMLElement | null) => void;
  onToggleGiftWrap: (next: boolean) => void;
  onNavigateSection: (id: NavSectionId | 'faq') => void;
  onAddBundle: (productIds: string[], label: string) => void;
  onQuickAdd: (productId: string) => void;
  onInspectProduct: (product: ChocolateProduct) => void;
  onOpenCart: (originEl?: HTMLElement | null) => void;
  onGoHome: (originEl?: HTMLElement | null) => void;
};

/**
 * Minimal Apple Liquid Glass top bar:
 * Left: Clean text-only brand wordmark (no logo icon)
 * Right: Real Liquid Glass toggle + Bag counter with subtle bump animation
 */
export function Header({
  cartCount,
  inCartView,
  liquidGlassEnabled,
  onToggleLiquidGlass,
  onOpenCart,
  onGoHome,
}: HeaderProps) {
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (cartCount === 0) return;
    setBump(true);
    const id = window.setTimeout(() => setBump(false), 340);
    return () => window.clearTimeout(id);
  }, [cartCount]);

  return (
    <header className="apple-glass-nav sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 md:px-6">
        <button
          type="button"
          onClick={(e) => onGoHome(e.currentTarget)}
          aria-label="Crumb & Foil home"
          className="font-display shrink-0 whitespace-nowrap rounded-md py-1 text-[20px] font-semibold tracking-[-0.02em] text-[#1d1d1f] transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1d1f]/25"
        >
          Crumb &amp; Foil
        </button>

        <div className="flex shrink-0 items-center gap-2.5">
          <UiButton
            size="sm"
            material={liquidGlassEnabled ? 'clear' : 'clear'}
            onClick={(e) => onToggleLiquidGlass(!liquidGlassEnabled, e.currentTarget)}
            aria-pressed={liquidGlassEnabled}
            data-testid="liquid-glass-toggle"
            className={`h-9 gap-1.5 px-3.5 text-[12.5px] font-medium ${
              liquidGlassEnabled
                ? 'text-[#1d1d1f]'
                : 'text-[#6e6e73] hover:text-[#1d1d1f]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Glass</span>
            <span className="font-mono-nums text-[10.5px] tracking-wider uppercase opacity-75">
              {liquidGlassEnabled ? 'On' : 'Off'}
            </span>
          </UiButton>

          <UiButton
            size="sm"
            material={inCartView ? 'tinted' : 'clear'}
            onClick={(e) => onOpenCart(e.currentTarget)}
            aria-label={`Open shopping bag, ${cartCount} items`}
            data-testid="header-cart-button"
            className={`h-9 gap-2 px-3.5 text-[12.5px] font-medium ${
              inCartView ? 'bg-[#1d1d1f] text-white' : 'text-[#1d1d1f]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={`num-badge rounded-full text-[11px] font-semibold ${bump ? 'bag-bump' : ''} ${
                inCartView
                  ? 'bg-white/20 text-white'
                  : cartCount > 0
                  ? 'bg-[#1d1d1f] text-white'
                  : 'bg-black/[0.08] text-[#424245]'
              }`}
              data-testid="cart-count-badge"
            >
              {cartCount}
            </span>
          </UiButton>
        </div>
      </div>
    </header>
  );
}
