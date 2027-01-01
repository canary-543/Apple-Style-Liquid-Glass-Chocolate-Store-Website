import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  VARIANT_OPTIONS,
  type ChocolateProduct,
} from '../data/products';
import { formatMoney, getUnitPrice } from '../utils/shopLogic';
import { PackStageArtwork } from './ChocolateArtwork';
import { UiBadge, UiButton } from './ui/AdaptiveGlass';

export type ProductQuickViewProps = {
  product: ChocolateProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart: (product: ChocolateProduct, variantId: string, qty: number) => void;
  onBuyNow: (product: ChocolateProduct, variantId: string, qty: number) => void;
};

export function ProductQuickView({
  product,
  open,
  onOpenChange,
  onAddToCart,
  onBuyNow,
}: ProductQuickViewProps) {
  const [variantId, setVariantId] = useState('single-85');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'ingredients' | 'nutrition'>('details');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (open && product) {
      setVariantId('single-85');
      setQty(1);
      setActiveTab('details');
      setJustAdded(false);
    }
  }, [open, product?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  if (!open || !product) return null;

  const unitPrice = getUnitPrice(product, variantId);
  const lineTotal = unitPrice * qty;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
      data-testid="quickview-dialog"
    >
      <button
        type="button"
        aria-label="Close product details"
        onClick={() => onOpenChange(false)}
        className="absolute inset-0 bg-black/28 backdrop-blur-md"
      />

      <div className="apple-glass-modal modal-appear relative z-10 max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[30px]">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1d1d1f]/12 bg-white/90 text-[#1d1d1f] transition-colors hover:bg-[#f5f5f7]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid max-h-[90vh] grid-cols-1 overflow-y-auto md:grid-cols-12 md:overflow-hidden">
          {/* Left dynamic pack-size visual showcase */}
          <div className="flex min-h-[290px] items-center justify-center bg-white/90 p-5 md:col-span-6 md:min-h-[520px] md:p-6">
            <PackStageArtwork product={product} variantId={variantId} />
          </div>

          {/* Right frosted details pane */}
          <div className="flex max-h-[90vh] flex-col overflow-y-auto border-t border-[#1d1d1f]/[0.07] bg-white/60 p-6 backdrop-blur-xl md:col-span-6 md:border-t-0 md:border-l md:p-8">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="font-mono-nums text-[12px] text-[#6e6e73]">
                {product.cacaoPercent}% Cacao · {product.origin}
              </span>
              {product.isVegan && <UiBadge tone="green">Vegan</UiBadge>}
            </div>

            <h2
              id="quickview-title"
              className="font-display mt-2 text-[28px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#1d1d1f]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-[14px] text-[#6e6e73]">{product.subtitle}</p>

            <div className="font-mono-nums mt-4 text-[22px] font-semibold text-[#1d1d1f]">
              {formatMoney(unitPrice)}
            </div>

            {/* Pack selector — updates visual preview directly with ZERO bottom notifications */}
            <div className="mt-6">
              <div className="mb-2 text-[12px] font-medium text-[#6e6e73]">
                Pack size
              </div>
              <div className="grid grid-cols-3 gap-2">
                {VARIANT_OPTIONS.map((opt) => {
                  const active = variantId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVariantId(opt.id)}
                      aria-pressed={active}
                      className={`cf-btn-ripple-host rounded-2xl border px-3 py-2.5 text-left transition-colors duration-150 ${
                        active
                          ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white'
                          : 'border-[#1d1d1f]/12 bg-white/85 text-[#1d1d1f] hover:border-[#1d1d1f]/30'
                      }`}
                    >
                      <div className="text-[12px] font-semibold whitespace-nowrap">
                        {opt.label}
                      </div>
                      <div
                        className={`font-mono-nums mt-0.5 text-[11px] ${
                          active ? 'text-white/75' : 'text-[#6e6e73]'
                        }`}
                      >
                        {formatMoney(getUnitPrice(product, opt.id))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Stay-open Add to Bag button */}
            <div className="mt-5 flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-full border border-[#1d1d1f]/12 bg-white/90 px-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-black/[0.05]"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="font-mono-nums w-8 text-center text-[13.5px] font-semibold text-[#1d1d1f]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-black/[0.05]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <UiButton
                size="lg"
                material="tinted"
                data-testid="quickview-add-button"
                onClick={() => {
                  onAddToCart(product, variantId, qty);
                  setJustAdded(true);
                  window.setTimeout(() => setJustAdded(false), 1200);
                }}
                className={`h-11 flex-1 text-[13.5px] font-medium text-white ${
                  justAdded ? 'bg-[#2c6642]' : 'bg-[#1d1d1f]'
                }`}
              >
                {justAdded ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </span>
                ) : (
                  <span>Add to Bag · {formatMoney(lineTotal)}</span>
                )}
              </UiButton>
            </div>

            <UiButton
              size="md"
              material="clear"
              onClick={() => onBuyNow(product, variantId, qty)}
              className="mt-2.5 h-10 w-full text-[13px] font-medium text-[#1d1d1f]"
            >
              Buy now
            </UiButton>

            {/* Clean details tabs */}
            <div className="mt-7 border-t border-[#1d1d1f]/[0.08] pt-5">
              <div className="inline-flex items-center gap-1 rounded-full bg-black/[0.045] p-1">
                {(['details', 'ingredients', 'nutrition'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-3.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                      activeTab === tab
                        ? 'bg-white text-[#1d1d1f] shadow-sm'
                        : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="mt-4 text-[13.5px] leading-[1.6] text-[#424245]">
                {activeTab === 'details' && (
                  <div className="space-y-2.5">
                    <p>{product.description}</p>
                    <p className="text-[#6e6e73]">{product.roastProfile}</p>
                  </div>
                )}
                {activeTab === 'ingredients' && (
                  <div className="space-y-2">
                    <p>{product.ingredients.join(', ')}.</p>
                    <p className="text-[12.5px] text-[#6e6e73]">{product.allergens}</p>
                  </div>
                )}
                {activeTab === 'nutrition' && (
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
                    <div className="flex justify-between border-b border-black/[0.06] pb-1.5">
                      <dt className="text-[#6e6e73]">Serving</dt>
                      <dd className="font-mono-nums font-medium text-[#1d1d1f]">
                        {product.nutrition.servingSize}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-black/[0.06] pb-1.5">
                      <dt className="text-[#6e6e73]">Calories</dt>
                      <dd className="font-mono-nums font-medium text-[#1d1d1f]">
                        {product.nutrition.calories}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-black/[0.06] pb-1.5">
                      <dt className="text-[#6e6e73]">Total Fat</dt>
                      <dd className="font-mono-nums font-medium text-[#1d1d1f]">
                        {product.nutrition.totalFat}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-black/[0.06] pb-1.5">
                      <dt className="text-[#6e6e73]">Sugar</dt>
                      <dd className="font-mono-nums font-medium text-[#1d1d1f]">
                        {product.nutrition.sugar}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#6e6e73]">Protein</dt>
                      <dd className="font-mono-nums font-medium text-[#1d1d1f]">
                        {product.nutrition.protein}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#6e6e73]">Cocoa Butter</dt>
                      <dd className="font-mono-nums font-medium text-[#1d1d1f]">
                        {product.nutrition.cacaoButter}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
