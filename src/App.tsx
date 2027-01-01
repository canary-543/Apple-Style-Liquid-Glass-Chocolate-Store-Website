import { useEffect, useMemo, useState } from 'react';
import { CHOCOLATE_PRODUCTS, type ChocolateProduct, type ProductCategory } from './data/products';
import {
  calculateCartTotals,
  getVariantLabel,
  type CartItem,
  type SortKey,
} from './utils/shopLogic';
import { playSoftChime } from './utils/sound';
import { GlassSurfaceProvider } from './components/liquid-glass/glass-surface';
import { GlassStyles } from './components/liquid-glass/glass-layer';
import { GlassToaster, toast } from './components/liquid-glass/glass-toast';
import { sweepFrom, sweepPage, SWEEP_CSS } from './components/liquid-glass/glass-sweep';
import { LiquidGlassModeProvider } from './components/ui/AdaptiveGlass';
import { Header, type NavSectionId } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { IngredientWorld } from './components/IngredientWorld';
import { ShopSection } from './components/ShopSection';
import { ProductQuickView } from './components/ProductQuickView';
import { CartPage } from './components/CartPage';
import { CheckoutView, type OrderReceipt } from './components/CheckoutView';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { CraftFaqSection } from './components/CraftFaqSection';

type AppView = 'home' | 'cart' | 'checkout' | 'confirmation';

const STORAGE_CART_KEY = 'crumb_and_foil_cart_v2';
const STORAGE_PREFS_KEY = 'crumb_and_foil_prefs_v5';

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredPrefs(): {
  soundEnabled: boolean;
  gentleMotion: boolean;
  liquidGlassEnabled: boolean;
  giftWrap: boolean;
  handwrittenCard: boolean;
  ecoIcePack: boolean;
  deliverySpeed: string;
} {
  const defaults = {
    soundEnabled: false,
    gentleMotion: false,
    liquidGlassEnabled: true,
    giftWrap: false,
    handwrittenCard: false,
    ecoIcePack: false,
    deliverySpeed: 'standard',
  };
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return defaults;
    const p = JSON.parse(raw);
    return {
      soundEnabled: Boolean(p.soundEnabled),
      gentleMotion: Boolean(p.gentleMotion),
      liquidGlassEnabled: Boolean(p.liquidGlassEnabled),
      giftWrap: Boolean(p.giftWrap),
      handwrittenCard: Boolean(p.handwrittenCard),
      ecoIcePack: Boolean(p.ecoIcePack),
      deliverySpeed: typeof p.deliverySpeed === 'string' ? p.deliverySpeed : 'standard',
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [activeTab, setActiveTab] = useState<NavSectionId>('discover');
  const [cart, setCart] = useState<CartItem[]>(() => readStoredCart());
  const [prefs, setPrefs] = useState(() => readStoredPrefs());

  const [category, setCategory] = useState<ProductCategory>('all');
  const [minCacao, setMinCacao] = useState<number>(30);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortKey, setSortKey] = useState<SortKey>('featured');

  const [quickViewProduct, setQuickViewProduct] = useState<ChocolateProduct | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [activeFlavorId, setActiveFlavorId] = useState<string>(CHOCOLATE_PRODUCTS[0].id);

  const activeHeroProduct = useMemo(
    () => CHOCOLATE_PRODUCTS.find((p) => p.id === activeFlavorId) ?? CHOCOLATE_PRODUCTS[0],
    [activeFlavorId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  const totals = useMemo(
    () =>
      calculateCartTotals(cart, CHOCOLATE_PRODUCTS, {
        giftWrap: prefs.giftWrap,
        handwrittenCard: prefs.handwrittenCard,
        ecoIcePack: prefs.ecoIcePack,
        deliverySpeed: prefs.deliverySpeed,
      }),
    [cart, prefs]
  );

  // Instant native scrolling — zero JS wheel interception or lag
  const scrollToSection = (id: NavSectionId | 'faq') => {
    const domId = id === 'unwrap' ? 'ingredients' : id;
    if (id !== 'faq') setActiveTab(id);
    const jump = () => {
      const el = document.getElementById(domId);
      if (el) {
        el.scrollIntoView({ behavior: prefs.gentleMotion ? 'auto' : 'smooth', block: 'start' });
      }
    };
    if (view !== 'home') {
      setView('home');
      window.setTimeout(jump, 40);
    } else {
      jump();
    }
  };

  const runFluidSweep = (originEl: HTMLElement | null | undefined, change: () => void) => {
    if (!prefs.gentleMotion && originEl) {
      const played = sweepPage({
        ...sweepFrom(originEl, 'center'),
        work: Promise.resolve(),
        change,
      });
      if (played) return;
    }
    change();
  };

  const handleOpenCartPage = (originEl?: HTMLElement | null) => {
    playSoftChime(prefs.soundEnabled, 560);
    runFluidSweep(originEl, () => {
      setView('cart');
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  const handleAddToCart = (
    product: ChocolateProduct,
    variantId = 'single-85',
    qty = 1,
    showToast = true
  ) => {
    const key = `${product.id}:${variantId}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(20, i.quantity + qty) } : i
        );
      }
      return [...prev, { key, productId: product.id, variantId, quantity: qty }];
    });
    playSoftChime(prefs.soundEnabled, 580);
    if (showToast) {
      toast.success(`Added ${product.name}`, {
        description: `${getVariantLabel(variantId)} · Qty ${qty}`,
        action: {
          label: 'View Bag',
          onAction: () => handleOpenCartPage(),
        },
      });
    }
  };

  const handleAddBundle = (productIds: string[], label: string) => {
    setCart((prev) => {
      const next = [...prev];
      for (const pid of productIds) {
        const key = `${pid}:single-85`;
        const idx = next.findIndex((i) => i.key === key);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
        } else {
          next.push({ key, productId: pid, variantId: 'single-85', quantity: 1 });
        }
      }
      return next;
    });
    playSoftChime(prefs.soundEnabled, 640);
    toast.success(`Added ${label}`, {
      description: `${productIds.length} items placed in your bag`,
    });
  };

  const handleBuyNow = (
    product: ChocolateProduct,
    variantId: string,
    qty: number
  ) => {
    const key = `${product.id}:${variantId}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(20, i.quantity + qty) } : i
        );
      }
      return [...prev, { key, productId: product.id, variantId, quantity: qty }];
    });
    setQuickViewProduct(null);
    playSoftChime(prefs.soundEnabled, 660);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target) return prev;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((i) => i.key !== key);
      }
      return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, nextQty) } : i));
    });
    playSoftChime(prefs.soundEnabled, delta > 0 ? 540 : 410);
  };

  const handleChangeVariant = (oldKey: string, productId: string, nextVariantId: string) => {
    const nextKey = `${productId}:${nextVariantId}`;
    if (nextKey === oldKey) return;
    setCart((prev) => {
      const current = prev.find((i) => i.key === oldKey);
      if (!current) return prev;
      const existingTarget = prev.find((i) => i.key === nextKey);
      if (existingTarget) {
        return prev
          .filter((i) => i.key !== oldKey)
          .map((i) =>
            i.key === nextKey
              ? { ...i, quantity: Math.min(20, i.quantity + current.quantity) }
              : i
          );
      }
      return prev.map((i) =>
        i.key === oldKey ? { ...i, key: nextKey, variantId: nextVariantId } : i
      );
    });
    toast(`Updated to ${getVariantLabel(nextVariantId)}`);
  };

  const handleRemoveItem = (key: string) => {
    const target = cart.find((i) => i.key === key);
    const prod = target
      ? CHOCOLATE_PRODUCTS.find((p) => p.id === target.productId)
      : null;
    setCart((prev) => prev.filter((i) => i.key !== key));
    toast(prod ? `Removed ${prod.name}` : 'Item removed from bag');
  };

  const handleClearCart = () => {
    setCart([]);
    toast('Your bag has been cleared');
  };

  const handleOrderConfirmed = (nextReceipt: OrderReceipt) => {
    setReceipt(nextReceipt);
    setCart([]);
    playSoftChime(prefs.soundEnabled, 740);
    toast.success(`Order ${nextReceipt.orderId} confirmed`, {
      description: `Est. arrival: ${nextReceipt.estimatedDelivery}`,
    });
    setView('confirmation');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleToggleLiquidGlass = (
    liquidGlassEnabled: boolean,
    originEl?: HTMLElement | null
  ) => {
    const apply = () => setPrefs((p) => ({ ...p, liquidGlassEnabled }));
    runFluidSweep(originEl, apply);
    toast(
      liquidGlassEnabled
        ? 'Liquid Glass refraction enabled'
        : 'Fast clean glass mode enabled'
    );
  };

  return (
    <LiquidGlassModeProvider enabled={prefs.liquidGlassEnabled}>
      <GlassSurfaceProvider surface="hybrid">
        <style>{SWEEP_CSS}</style>
        {prefs.liquidGlassEnabled && <GlassStyles />}
        <div className={prefs.gentleMotion ? 'gentle-motion min-h-screen' : 'min-h-screen'}>
          <Header
            products={CHOCOLATE_PRODUCTS}
            cartCount={totals.itemCount}
            activeTab={activeTab}
            inCartView={view === 'cart'}
            soundEnabled={prefs.soundEnabled}
            gentleMotion={prefs.gentleMotion}
            liquidGlassEnabled={prefs.liquidGlassEnabled}
            giftWrap={prefs.giftWrap}
            onToggleSound={(soundEnabled) => {
              setPrefs((p) => ({ ...p, soundEnabled }));
              toast(soundEnabled ? 'Sound effects enabled' : 'Sound effects muted');
            }}
            onToggleGentle={(gentleMotion) => {
              setPrefs((p) => ({ ...p, gentleMotion }));
              toast(gentleMotion ? 'Reduced motion enabled' : 'Standard motion enabled');
            }}
            onToggleLiquidGlass={handleToggleLiquidGlass}
            onToggleGiftWrap={(giftWrap) => {
              setPrefs((p) => ({ ...p, giftWrap }));
              toast(giftWrap ? 'Gift wrapping added (+$4.00)' : 'Gift wrapping removed');
            }}
            onNavigateSection={scrollToSection}
            onAddBundle={handleAddBundle}
            onQuickAdd={(productId) => {
              const found = CHOCOLATE_PRODUCTS.find((p) => p.id === productId);
              if (found) handleAddToCart(found, 'single-85', 1);
            }}
            onInspectProduct={(prod) => setQuickViewProduct(prod)}
            onOpenCart={(originEl) => handleOpenCartPage(originEl)}
            onGoHome={(originEl) => {
              setActiveTab('discover');
              if (view !== 'home') {
                runFluidSweep(originEl, () => {
                  setView('home');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                });
              } else {
                window.scrollTo({ top: 0, behavior: prefs.gentleMotion ? 'auto' : 'smooth' });
              }
            }}
          />

          <main>
            {view === 'home' && (
              <>
                <HeroSection
                  products={CHOCOLATE_PRODUCTS}
                  activeProduct={activeHeroProduct}
                  gentleMotion={prefs.gentleMotion}
                  onSelectFlavor={(id) => {
                    setActiveFlavorId(id);
                    playSoftChime(prefs.soundEnabled, 520);
                  }}
                  onQuickView={(prod) => setQuickViewProduct(prod)}
                  onSweepToShop={() => scrollToSection('shop')}
                />

                <ShopSection
                  products={CHOCOLATE_PRODUCTS}
                  category={category}
                  minCacao={minCacao}
                  searchQuery={searchQuery}
                  sortKey={sortKey}
                  gentleMotion={prefs.gentleMotion}
                  onCategoryChange={setCategory}
                  onMinCacaoChange={setMinCacao}
                  onSearchQueryChange={setSearchQuery}
                  onSortChange={setSortKey}
                  onQuickView={(prod) => setQuickViewProduct(prod)}
                  onAddToCart={(prod, vId) => handleAddToCart(prod, vId, 1, false)}
                />

                <IngredientWorld gentleMotion={prefs.gentleMotion} />

                <CraftFaqSection
                  soundEnabled={prefs.soundEnabled}
                  gentleMotion={prefs.gentleMotion}
                  liquidGlassEnabled={prefs.liquidGlassEnabled}
                  onToggleSound={(soundEnabled) =>
                    setPrefs((p) => ({ ...p, soundEnabled }))
                  }
                  onToggleGentle={(gentleMotion) =>
                    setPrefs((p) => ({ ...p, gentleMotion }))
                  }
                  onToggleLiquidGlass={handleToggleLiquidGlass}
                  onNavigateShop={() => scrollToSection('shop')}
                  onNavigateUnwrap={() => scrollToSection('ingredients')}
                  onNavigateIngredients={() => scrollToSection('ingredients')}
                  onScrollTop={() => {
                    setActiveTab('discover');
                    window.scrollTo({ top: 0, behavior: prefs.gentleMotion ? 'auto' : 'smooth' });
                  }}
                />
              </>
            )}

            {view === 'cart' && (
              <CartPage
                items={cart}
                products={CHOCOLATE_PRODUCTS}
                giftWrap={prefs.giftWrap}
                handwrittenCard={prefs.handwrittenCard}
                ecoIcePack={prefs.ecoIcePack}
                deliverySpeed={prefs.deliverySpeed}
                onUpdateQty={handleUpdateQty}
                onChangeVariant={handleChangeVariant}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                onQuickAdd={(prod) => handleAddToCart(prod, 'single-85', 1)}
                onInspectProduct={(prod) => setQuickViewProduct(prod)}
                onToggleGiftWrap={(giftWrap) => setPrefs((p) => ({ ...p, giftWrap }))}
                onToggleHandwrittenCard={(handwrittenCard) =>
                  setPrefs((p) => ({ ...p, handwrittenCard }))
                }
                onToggleEcoIcePack={(ecoIcePack) =>
                  setPrefs((p) => ({ ...p, ecoIcePack }))
                }
                onContinueShopping={() => scrollToSection('shop')}
                onProceedToCheckout={() => {
                  playSoftChime(prefs.soundEnabled, 620);
                  setView('checkout');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
              />
            )}

            {view === 'checkout' && (
              <CheckoutView
                items={cart}
                products={CHOCOLATE_PRODUCTS}
                giftWrap={prefs.giftWrap}
                handwrittenCard={prefs.handwrittenCard}
                ecoIcePack={prefs.ecoIcePack}
                deliverySpeed={prefs.deliverySpeed}
                onToggleGiftWrap={(giftWrap) => setPrefs((p) => ({ ...p, giftWrap }))}
                onToggleHandwrittenCard={(handwrittenCard) =>
                  setPrefs((p) => ({ ...p, handwrittenCard }))
                }
                onToggleEcoIcePack={(ecoIcePack) =>
                  setPrefs((p) => ({ ...p, ecoIcePack }))
                }
                onDeliverySpeedChange={(deliverySpeed) =>
                  setPrefs((p) => ({ ...p, deliverySpeed }))
                }
                onBackToCart={() => {
                  setView('cart');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                onValidationError={(msg) =>
                  toast.error('Please review your details', { description: msg })
                }
                onOrderConfirmed={handleOrderConfirmed}
              />
            )}

            {view === 'confirmation' && receipt && (
              <OrderConfirmationView
                receipt={receipt}
                gentleMotion={prefs.gentleMotion}
                onReturnToShop={() => {
                  setView('home');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
              />
            )}
          </main>

          <ProductQuickView
            product={quickViewProduct}
            open={Boolean(quickViewProduct)}
            onOpenChange={(isOpen) => {
              if (!isOpen) setQuickViewProduct(null);
            }}
            onAddToCart={(prod, variantId, qty) =>
              handleAddToCart(prod, variantId, qty, false)
            }
            onBuyNow={handleBuyNow}
          />

          <GlassToaster
            title="Crumb & Foil"
            side="bottom"
            align="start"
            offset={20}
            gather={!prefs.gentleMotion}
          />
        </div>
      </GlassSurfaceProvider>
    </LiquidGlassModeProvider>
  );
}
