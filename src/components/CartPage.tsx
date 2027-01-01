import { ArrowLeft, Check, Gift, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { VARIANT_OPTIONS, type ChocolateProduct } from '../data/products';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  formatMoney,
  getEstimatedDeliveryWindow,
  getUnitPrice,
  type CartItem,
} from '../utils/shopLogic';
import { ChocolateArtwork } from './ChocolateArtwork';
import { UiButton } from './ui/AdaptiveGlass';

export type CartPageProps = {
  items: CartItem[];
  products: ChocolateProduct[];
  giftWrap: boolean;
  handwrittenCard: boolean;
  ecoIcePack: boolean;
  deliverySpeed: string;
  onUpdateQty: (key: string, delta: number) => void;
  onChangeVariant: (oldKey: string, productId: string, nextVariantId: string) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onQuickAdd: (product: ChocolateProduct) => void;
  onInspectProduct: (product: ChocolateProduct) => void;
  onToggleGiftWrap: (next: boolean) => void;
  onToggleHandwrittenCard: (next: boolean) => void;
  onToggleEcoIcePack: (next: boolean) => void;
  onContinueShopping: () => void;
  onProceedToCheckout: () => void;
};

/**
 * True Apple Store Bag–inspired full-page cart:
 * Open airy white editorial canvas, crisp top total & primary checkout button,
 * hairline-divided item rows with inline pack-size selector, aligned summary
 * ledger beneath the item column, and a calm cross-sell shelf below.
 */
export function CartPage({
  items,
  products,
  giftWrap,
  handwrittenCard,
  ecoIcePack,
  deliverySpeed,
  onUpdateQty,
  onChangeVariant,
  onRemoveItem,
  onClearCart,
  onQuickAdd,
  onInspectProduct,
  onToggleGiftWrap,
  onToggleHandwrittenCard,
  onToggleEcoIcePack,
  onContinueShopping,
  onProceedToCheckout,
}: CartPageProps) {
  const totals = calculateCartTotals(items, products, {
    giftWrap,
    handwrittenCard,
    ecoIcePack,
    deliverySpeed,
  });

  const cartProductIds = new Set(items.map((i) => i.productId));
  const recommended = products.filter((p) => !cartProductIds.has(p.id)).slice(0, 3);
  const etaWindow = getEstimatedDeliveryWindow(deliverySpeed);

  const packingExtras = [
    {
      id: 'gift',
      label: 'Gift wrapping',
      price: '+$4.00',
      active: giftWrap,
      onToggle: () => onToggleGiftWrap(!giftWrap),
    },
    {
      id: 'card',
      label: 'Handwritten card',
      price: '+$2.00',
      active: handwrittenCard,
      onToggle: () => onToggleHandwrittenCard(!handwrittenCard),
    },
    {
      id: 'ice',
      label: 'Extra chilled pack',
      price: '+$3.00',
      active: ecoIcePack,
      onToggle: () => onToggleEcoIcePack(!ecoIcePack),
    },
  ];

  return (
    <section
      className="page-appear apple-checkout-backdrop min-h-[calc(100vh-4rem)]"
      data-testid="cart-page"
    >
      <div className="mx-auto max-w-[980px] px-5 pt-10 pb-16 md:px-6 md:pt-14">
        {/* Back link */}
        <button
          type="button"
          onClick={onContinueShopping}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6e6e73] transition-colors hover:text-[#1d1d1f]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to collection</span>
        </button>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#f5f5f7] text-[#6e6e73]">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-[36px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              Your bag is empty.
            </h1>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#6e6e73]">
              Free chilled delivery on orders over {formatMoney(FREE_SHIPPING_THRESHOLD)}.
            </p>
            <UiButton
              size="lg"
              material="tinted"
              onClick={onContinueShopping}
              className="mt-8 bg-[#1d1d1f] px-8 text-[14px] font-medium text-white"
            >
              Continue Shopping
            </UiButton>
          </div>
        ) : (
          <>
            {/* Apple-style centered headline with immediate top Checkout CTA */}
            <div className="border-b border-[#d2d2d7]/80 pb-10 pt-8 text-center">
              <h1 className="font-display text-[clamp(2rem,4vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#1d1d1f]">
                Your bag total is{' '}
                <span className="font-mono-nums font-medium">{formatMoney(totals.total)}</span>.
              </h1>
              <p className="mt-2.5 text-[15px] text-[#6e6e73]">
                {totals.freeShippingEligible
                  ? 'Free chilled delivery unlocked.'
                  : `Add ${formatMoney(totals.remainingForFreeShipping)} more for free delivery.`}
              </p>

              <div className="mt-7 flex flex-col items-center gap-3">
                <UiButton
                  size="lg"
                  material="tinted"
                  onClick={onProceedToCheckout}
                  className="h-12 w-full max-w-[280px] bg-[#1d1d1f] text-[15px] font-medium text-white"
                  data-testid="proceed-to-checkout-top"
                >
                  Check Out
                </UiButton>
              </div>
            </div>

            {/* Open hairline-divided line items — zero nested card boxes */}
            <div className="divide-y divide-[#d2d2d7]/75 border-b border-[#d2d2d7]/75">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const unitPrice = getUnitPrice(product, item.variantId);
                const lineTotal = unitPrice * item.quantity;

                return (
                  <article
                    key={item.key}
                    data-testid={`cart-item-${item.productId}`}
                    className="grid grid-cols-1 gap-6 py-9 sm:grid-cols-[180px_1fr] sm:gap-10"
                  >
                    {/* Crisp product image */}
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#f5f5f7] sm:w-[180px]"
                    >
                      <ChocolateArtwork product={product} fit="contain" eager />
                    </button>

                    {/* Open details column */}
                    <div className="flex flex-col justify-between gap-5">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_110px] md:items-start">
                        {/* Title & pack selector */}
                        <div className="min-w-0">
                          <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                            <button
                              type="button"
                              onClick={() => onInspectProduct(product)}
                              className="text-left hover:underline decoration-[#1d1d1f]/25 underline-offset-4"
                            >
                              {product.name}
                            </button>
                          </h2>
                          <p className="mt-1 text-[13.5px] text-[#6e6e73]">
                            {product.subtitle}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <label
                              htmlFor={`variant-${item.key}`}
                              className="text-[12px] text-[#6e6e73]"
                            >
                              Pack:
                            </label>
                            <select
                              id={`variant-${item.key}`}
                              value={item.variantId}
                              onChange={(e) =>
                                onChangeVariant(item.key, item.productId, e.target.value)
                              }
                              className="rounded-lg border border-[#d2d2d7] bg-white px-2.5 py-1 text-[12.5px] font-medium text-[#1d1d1f] focus:border-[#1d1d1f] focus:outline-none"
                            >
                              {VARIANT_OPTIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label} ({formatMoney(getUnitPrice(product, opt.id))})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Sleek minimalist quantity stepper */}
                        <div className="inline-flex h-9 w-fit items-center rounded-full border border-[#d2d2d7] bg-white px-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-[#f5f5f7]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="font-mono-nums w-8 text-center text-[13.5px] font-medium text-[#1d1d1f]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-[#f5f5f7]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        {/* Line price + Remove */}
                        <div className="flex items-center justify-between md:flex-col md:items-end md:gap-2">
                          <span className="font-mono-nums text-[19px] font-semibold text-[#1d1d1f]">
                            {formatMoney(lineTotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="text-[12.5px] font-medium text-[#0066cc] transition-colors hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Quiet arrival note */}
                      <div className="flex items-center gap-2 border-t border-black/[0.05] pt-3.5 text-[12.5px] text-[#6e6e73]">
                        <Truck className="h-3.5 w-3.5 shrink-0 text-[#1d1d1f]" aria-hidden="true" />
                        <span>
                          In stock · Chilled delivery arrives <strong className="font-medium text-[#1d1d1f]">{etaWindow}</strong>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Minimal inline Packing Options row */}
            <div className="flex flex-col gap-4 border-b border-[#d2d2d7]/75 py-7 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-[14px] font-medium text-[#1d1d1f]">
                <Gift className="h-4 w-4 text-[#6e6e73]" aria-hidden="true" />
                <span>Add packing extras</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {packingExtras.map((extra) => (
                  <button
                    key={extra.id}
                    type="button"
                    aria-pressed={extra.active}
                    onClick={extra.onToggle}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                      extra.active
                        ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white'
                        : 'border-[#d2d2d7] bg-white text-[#1d1d1f] hover:border-[#1d1d1f]/40'
                    }`}
                  >
                    {extra.active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{extra.label}</span>
                    <span className={`font-mono-nums text-[11.5px] ${extra.active ? 'text-white/75' : 'text-[#6e6e73]'}`}>
                      {extra.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right-aligned Apple Summary Ledger directly beneath the item details column */}
            <div className="py-10 sm:pl-[220px]">
              <dl className="space-y-2.5 text-[15px]">
                <div className="flex justify-between text-[#424245]">
                  <dt>Subtotal</dt>
                  <dd className="font-mono-nums text-[#1d1d1f]">{formatMoney(totals.subtotal)}</dd>
                </div>
                {totals.giftWrapFee > 0 && (
                  <div className="flex justify-between text-[#424245]">
                    <dt>Gift wrapping</dt>
                    <dd className="font-mono-nums text-[#1d1d1f]">{formatMoney(totals.giftWrapFee)}</dd>
                  </div>
                )}
                {totals.handwrittenCardFee > 0 && (
                  <div className="flex justify-between text-[#424245]">
                    <dt>Handwritten card</dt>
                    <dd className="font-mono-nums text-[#1d1d1f]">{formatMoney(totals.handwrittenCardFee)}</dd>
                  </div>
                )}
                {totals.icePackFee > 0 && (
                  <div className="flex justify-between text-[#424245]">
                    <dt>Extra chilled pack</dt>
                    <dd className="font-mono-nums text-[#1d1d1f]">{formatMoney(totals.icePackFee)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#424245]">
                  <dt>Shipping</dt>
                  <dd className="font-mono-nums text-[#1d1d1f]">
                    {totals.shippingFee === 0 ? 'FREE' : formatMoney(totals.shippingFee)}
                  </dd>
                </div>
                <div className="mt-4 flex justify-between border-t border-[#d2d2d7]/80 pt-5 text-[22px] font-semibold text-[#1d1d1f]">
                  <dt>Total</dt>
                  <dd className="font-mono-nums">{formatMoney(totals.total)}</dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[13px] font-medium text-[#6e6e73] transition-colors hover:text-[#1d1d1f]"
                >
                  Clear bag
                </button>
                <UiButton
                  size="lg"
                  material="tinted"
                  onClick={onProceedToCheckout}
                  className="h-12 w-full bg-[#1d1d1f] px-10 text-[15px] font-medium text-white sm:w-auto sm:min-w-[260px]"
                  data-testid="proceed-to-checkout"
                >
                  Check Out
                </UiButton>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Soft alabaster cross-sell band */}
      {recommended.length > 0 && (
        <div className="border-t border-[#1d1d1f]/[0.06] bg-[#f5f5f7] py-16">
          <div className="mx-auto max-w-[980px] px-5 md:px-6">
            <h2 className="font-display mb-8 text-center text-[28px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              You may also like
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {recommended.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col items-center rounded-[22px] bg-white p-5 text-center shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)]"
                >
                  <button
                    type="button"
                    onClick={() => onInspectProduct(prod)}
                    className="aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-white"
                  >
                    <ChocolateArtwork product={prod} fit="contain" />
                  </button>
                  <h3 className="mt-4 text-[15px] font-semibold text-[#1d1d1f]">
                    {prod.name}
                  </h3>
                  <div className="font-mono-nums mt-1 text-[13.5px] text-[#6e6e73]">
                    {formatMoney(prod.price)}
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(prod)}
                    className="mt-4 inline-flex h-8 items-center rounded-full border border-[#d2d2d7] bg-white px-5 text-[12.5px] font-medium text-[#1d1d1f] transition-colors hover:bg-[#1d1d1f] hover:text-white"
                  >
                    Add to Bag
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
