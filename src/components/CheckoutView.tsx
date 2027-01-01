import { useState } from 'react';
import { ArrowLeft, Mail, MapPin, ShieldCheck, Truck, User } from 'lucide-react';
import { COUNTRIES, DELIVERY_SPEEDS, type ChocolateProduct } from '../data/products';
import {
  calculateCartTotals,
  formatMoney,
  getEstimatedDeliveryWindow,
  getUnitPrice,
  getVariantLabel,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormValues,
  type CheckoutValidationErrors,
} from '../utils/shopLogic';
import { ChocolateArtwork } from './ChocolateArtwork';
import { UiButton } from './ui/AdaptiveGlass';
import { ThinkingOrbs } from './ui/LuxuryEffects';

export type OrderReceipt = {
  orderId: string;
  placedAt: string;
  customerName: string;
  email: string;
  addressSummary: string;
  deliverySpeedLabel: string;
  estimatedDelivery: string;
  giftWrap: boolean;
  handwrittenCard: boolean;
  ecoIcePack: boolean;
  giftNote: string;
  items: {
    name: string;
    variantLabel: string;
    quantity: number;
    lineTotal: number;
  }[];
  total: number;
};

export type CheckoutViewProps = {
  items: CartItem[];
  products: ChocolateProduct[];
  giftWrap: boolean;
  handwrittenCard: boolean;
  ecoIcePack: boolean;
  deliverySpeed: string;
  onToggleGiftWrap: (next: boolean) => void;
  onToggleHandwrittenCard: (next: boolean) => void;
  onToggleEcoIcePack: (next: boolean) => void;
  onDeliverySpeedChange: (speed: string) => void;
  onBackToCart: () => void;
  onValidationError: (msg: string) => void;
  onOrderConfirmed: (receipt: OrderReceipt) => void;
};

export function CheckoutView({
  items,
  products,
  giftWrap,
  handwrittenCard,
  ecoIcePack,
  deliverySpeed,
  onToggleGiftWrap,
  onToggleHandwrittenCard,
  onToggleEcoIcePack,
  onDeliverySpeedChange,
  onBackToCart,
  onValidationError,
  onOrderConfirmed,
}: CheckoutViewProps) {
  const [values, setValues] = useState<Omit<CheckoutFormValues, 'deliverySpeed'>>({
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'US',
    giftNote: '',
    acknowledged: false,
  });

  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [placing, setPlacing] = useState(false);

  const totals = calculateCartTotals(items, products, {
    giftWrap,
    handwrittenCard,
    ecoIcePack,
    deliverySpeed,
  });

  const estimatedWindow = getEstimatedDeliveryWindow(deliverySpeed);

  const setField = <K extends keyof typeof values>(
    field: K,
    value: (typeof values)[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (submittedOnce) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const fullValues: CheckoutFormValues = { ...values, deliverySpeed };
    const nextErrors = validateCheckoutForm(fullValues);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstErr =
        Object.values(nextErrors)[0] ?? 'Please review the highlighted fields.';
      onValidationError(firstErr);
      return;
    }

    setPlacing(true);
    await new Promise((res) => setTimeout(res, 720));

    const speedObj =
      DELIVERY_SPEEDS.find((d) => d.value === deliverySpeed) ?? DELIVERY_SPEEDS[0];
    const countryLabel =
      COUNTRIES.find((c) => c.value === values.country)?.label ?? values.country;
    const orderNum = `CF-${Math.floor(1000 + Math.random() * 9000)}`;

    const receipt: OrderReceipt = {
      orderId: orderNum,
      placedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: values.fullName.trim(),
      email: values.email.trim(),
      addressSummary: `${values.address.trim()}, ${values.city.trim()} ${values.postalCode.trim()}, ${countryLabel}`,
      deliverySpeedLabel: speedObj.label,
      estimatedDelivery: estimatedWindow,
      giftWrap,
      handwrittenCard,
      ecoIcePack,
      giftNote: values.giftNote.trim(),
      items: items
        .map((item) => {
          const p = products.find((prod) => prod.id === item.productId);
          if (!p) return null;
          return {
            name: p.name,
            variantLabel: getVariantLabel(item.variantId),
            quantity: item.quantity,
            lineTotal: getUnitPrice(p, item.variantId) * item.quantity,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
      total: totals.total,
    };

    setPlacing(false);
    onOrderConfirmed(receipt);
  };

  const inputClass = (hasErr?: boolean) =>
    `apple-glass-input h-11 w-full rounded-2xl px-4 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] outline-none ${
      hasErr ? 'border-[#c0392b]!' : ''
    }`;

  return (
    <section
      className="apple-checkout-backdrop page-enter min-h-[calc(100vh-4rem)] py-10 pb-28 md:py-14 md:pb-24"
      data-testid="checkout-view"
    >
      <div className="mx-auto max-w-5xl px-5 md:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToCart}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/90 bg-white/75 px-4 text-[12.5px] font-medium text-[#1d1d1f] shadow-sm backdrop-blur-md transition-colors hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Bag</span>
          </button>
          <span className="font-mono-nums text-[12px] text-[#6e6e73]">
            Simulated Checkout
          </span>
        </div>

        <h1 className="font-display text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
          Checkout
        </h1>
        <p className="mt-2 max-w-xl text-[14.5px] text-[#6e6e73]">
          Enter your shipping address and speed—your chilled arrival window updates
          automatically.
        </p>

        <form
          onSubmit={handleConfirm}
          className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12"
          noValidate
        >
          {/* Left frosted glass form panels */}
          <div className="space-y-6 lg:col-span-7">
            <div className="apple-glass-panel rounded-[26px] p-5 md:p-7">
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                Shipping Details
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cf-name"
                    className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#424245]"
                  >
                    <User className="h-3.5 w-3.5 text-[#9c7838]" aria-hidden="true" />
                    <span>Full name</span>
                  </label>
                  <input
                    id="cf-name"
                    type="text"
                    value={values.fullName}
                    onChange={(e) => setField('fullName', e.target.value)}
                    placeholder="Clara Bennett"
                    className={inputClass(Boolean(errors.fullName))}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-[12px] text-[#c0392b]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cf-email"
                    className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#424245]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#9c7838]" aria-hidden="true" />
                    <span>Email address</span>
                  </label>
                  <input
                    id="cf-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => setField('email', e.target.value)}
                    placeholder="clara@example.com"
                    className={inputClass(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p className="mt-1 text-[12px] text-[#c0392b]">{errors.email}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="cf-address"
                    className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#424245]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#9c7838]" aria-hidden="true" />
                    <span>Street address</span>
                  </label>
                  <input
                    id="cf-address"
                    type="text"
                    value={values.address}
                    onChange={(e) => setField('address', e.target.value)}
                    placeholder="42 Cocoa Lane, Apt 3B"
                    className={inputClass(Boolean(errors.address))}
                  />
                  {errors.address && (
                    <p className="mt-1 text-[12px] text-[#c0392b]">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cf-city"
                    className="mb-1.5 block text-[12px] font-medium text-[#424245]"
                  >
                    City
                  </label>
                  <input
                    id="cf-city"
                    type="text"
                    value={values.city}
                    onChange={(e) => setField('city', e.target.value)}
                    placeholder="Portland"
                    className={inputClass(Boolean(errors.city))}
                  />
                  {errors.city && (
                    <p className="mt-1 text-[12px] text-[#c0392b]">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cf-postal"
                    className="mb-1.5 block text-[12px] font-medium text-[#424245]"
                  >
                    Postal code
                  </label>
                  <input
                    id="cf-postal"
                    type="text"
                    value={values.postalCode}
                    onChange={(e) => setField('postalCode', e.target.value)}
                    placeholder="97205"
                    className={inputClass(Boolean(errors.postalCode))}
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-[12px] text-[#c0392b]">{errors.postalCode}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="cf-country"
                    className="mb-1.5 block text-[12px] font-medium text-[#424245]"
                  >
                    Country
                  </label>
                  <select
                    id="cf-country"
                    value={values.country}
                    onChange={(e) => setField('country', e.target.value)}
                    className={inputClass()}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Delivery Speed (no delivery date picker) */}
            <div className="apple-glass-panel rounded-[26px] p-5 md:p-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                  Delivery Speed
                </h2>
                <Truck className="h-5 w-5 text-[#9c7838]" aria-hidden="true" />
              </div>

              <div className="mt-4 space-y-2.5">
                {DELIVERY_SPEEDS.map((speed) => {
                  const selected = deliverySpeed === speed.value;
                  const windowLabel = getEstimatedDeliveryWindow(speed.value);
                  const isFree =
                    speed.value === 'standard' && totals.freeShippingEligible;
                  return (
                    <button
                      key={speed.value}
                      type="button"
                      onClick={() => onDeliverySpeedChange(speed.value)}
                      aria-pressed={selected}
                      className={`cf-btn-ripple-host flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors duration-200 ${
                        selected
                          ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]'
                          : 'border-[#1d1d1f]/10 bg-white/70 text-[#1d1d1f] hover:border-[#1d1d1f]/25 hover:bg-white/95'
                      }`}
                    >
                      <div>
                        <p className="text-[14px] font-semibold">
                          {speed.label.split(' · ')[0]}
                        </p>
                        <p
                          className={`font-mono-nums mt-0.5 text-[12px] ${
                            selected ? 'text-white/75' : 'text-[#6e6e73]'
                          }`}
                        >
                          Est. arrival: {windowLabel}
                        </p>
                      </div>
                      <span
                        className={`font-mono-nums rounded-full px-3 py-1 text-[12px] font-semibold ${
                          selected
                            ? 'bg-white/15 text-white'
                            : 'bg-black/[0.05] text-[#1d1d1f]'
                        }`}
                      >
                        {isFree ? 'Free' : formatMoney(speed.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Packaging Extras & Confirmation */}
            <div className="apple-glass-panel space-y-4 rounded-[26px] p-5 md:p-7">
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                Packaging Extras
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  {
                    checked: giftWrap,
                    toggle: () => onToggleGiftWrap(!giftWrap),
                    title: 'Gift Wrap',
                    price: '+$4.00',
                  },
                  {
                    checked: handwrittenCard,
                    toggle: () => onToggleHandwrittenCard(!handwrittenCard),
                    title: 'Card Note',
                    price: '+$2.00',
                  },
                  {
                    checked: ecoIcePack,
                    toggle: () => onToggleEcoIcePack(!ecoIcePack),
                    title: 'Eco Ice Pack',
                    price: '+$2.50',
                  },
                ].map((opt) => (
                  <button
                    key={opt.title}
                    type="button"
                    onClick={opt.toggle}
                    aria-pressed={opt.checked}
                    className={`cf-btn-ripple-host flex items-center justify-between rounded-2xl border px-3.5 py-3 text-[12.5px] font-medium transition-colors ${
                      opt.checked
                        ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white'
                        : 'border-[#1d1d1f]/12 bg-white/75 text-[#1d1d1f] hover:border-[#1d1d1f]/30 hover:bg-white'
                    }`}
                  >
                    <span>{opt.title}</span>
                    <span className="font-mono-nums opacity-85">{opt.price}</span>
                  </button>
                ))}
              </div>

              {handwrittenCard && (
                <div>
                  <label
                    htmlFor="cf-gift-note"
                    className="mb-1.5 block text-[12px] font-medium text-[#424245]"
                  >
                    Handwritten note message
                  </label>
                  <input
                    id="cf-gift-note"
                    type="text"
                    value={values.giftNote}
                    onChange={(e) => setField('giftNote', e.target.value)}
                    placeholder="Happy birthday! Save a square for me."
                    className={inputClass()}
                  />
                </div>
              )}

              <label className="flex items-start gap-3 border-t border-[#1d1d1f]/[0.08] pt-4">
                <input
                  type="checkbox"
                  checked={values.acknowledged}
                  onChange={(e) => setField('acknowledged', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#1d1d1f]"
                />
                <span className="text-[12.5px] leading-relaxed text-[#424245]">
                  I confirm my delivery details for this simulated order (no real
                  payment is charged).
                </span>
              </label>
              {errors.acknowledged && (
                <p className="text-[12px] text-[#c0392b]">{errors.acknowledged}</p>
              )}
            </div>
          </div>

          {/* Right sticky frosted glass Order Summary */}
          <div className="lg:col-span-5">
            <div className="apple-glass-panel rounded-[26px] p-6 lg:sticky lg:top-24">
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3.5">
                {items.map((item) => {
                  const p = products.find((prod) => prod.id === item.productId);
                  if (!p) return null;
                  const price = getUnitPrice(p, item.variantId) * item.quantity;
                  return (
                    <div key={item.key} className="flex items-center gap-3.5">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#1d1d1f]/[0.08] bg-white">
                        <ChocolateArtwork product={p} fit="contain" compact />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-semibold text-[#1d1d1f]">
                          {p.name}
                        </div>
                        <div className="font-mono-nums text-[12px] text-[#6e6e73]">
                          {getVariantLabel(item.variantId)} × {item.quantity}
                        </div>
                      </div>
                      <span className="font-mono-nums text-[14px] font-semibold text-[#1d1d1f]">
                        {formatMoney(price)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 space-y-2 border-t border-[#1d1d1f]/[0.08] pt-4 text-[14px]">
                <div className="flex justify-between text-[#424245]">
                  <span>Subtotal</span>
                  <span className="font-mono-nums">{formatMoney(totals.subtotal)}</span>
                </div>
                {totals.giftWrapFee > 0 && (
                  <div className="flex justify-between text-[#424245]">
                    <span>Gift wrap</span>
                    <span className="font-mono-nums">
                      {formatMoney(totals.giftWrapFee)}
                    </span>
                  </div>
                )}
                {totals.handwrittenCardFee > 0 && (
                  <div className="flex justify-between text-[#424245]">
                    <span>Card note</span>
                    <span className="font-mono-nums">
                      {formatMoney(totals.handwrittenCardFee)}
                    </span>
                  </div>
                )}
                {totals.icePackFee > 0 && (
                  <div className="flex justify-between text-[#424245]">
                    <span>Eco ice pack</span>
                    <span className="font-mono-nums">
                      {formatMoney(totals.icePackFee)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#424245]">
                  <span>Shipping</span>
                  <span className="font-mono-nums">
                    {totals.shippingFee === 0
                      ? 'Free'
                      : formatMoney(totals.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#1d1d1f]/10 pt-3 text-[18px] font-semibold text-[#1d1d1f]">
                  <span>Total</span>
                  <span className="font-mono-nums">{formatMoney(totals.total)}</span>
                </div>
              </div>

              <UiButton
                type="submit"
                size="lg"
                material="tinted"
                disabled={placing}
                className="mt-6 h-12 w-full bg-[#1d1d1f] px-6 text-[14px] font-medium text-white shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)] disabled:opacity-70"
              >
                {placing ? (
                  <ThinkingOrbs label="Sealing your order..." />
                ) : (
                  `Place Order · ${formatMoney(totals.total)}`
                )}
              </UiButton>

              <div className="mt-4 flex items-center gap-2 text-[12px] text-[#6e6e73]">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#2c6642]"
                  aria-hidden="true"
                />
                <span>
                  Estimated arrival:{' '}
                  <strong className="font-mono-nums font-medium text-[#1d1d1f]">
                    {estimatedWindow}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
