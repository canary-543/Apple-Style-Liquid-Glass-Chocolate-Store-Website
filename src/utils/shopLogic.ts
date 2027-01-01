import type { ChocolateProduct, ProductCategory } from '../data/products';
import { DELIVERY_SPEEDS, VARIANT_OPTIONS } from '../data/products';

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'cacao-desc';

export type CartItem = {
  key: string; // `${productId}:${variantId}`
  productId: string;
  variantId: string;
  quantity: number;
};

export type CartTotals = {
  itemCount: number;
  subtotal: number;
  giftWrapFee: number;
  handwrittenCardFee: number;
  icePackFee: number;
  shippingFee: number;
  total: number;
  freeShippingEligible: boolean;
  remainingForFreeShipping: number;
};

export type CheckoutFormValues = {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  deliverySpeed: string;
  giftNote: string;
  acknowledged: boolean;
};

export type CheckoutValidationErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export const GIFT_WRAP_PRICE = 4.0;
export const HANDWRITTEN_CARD_PRICE = 2.0;
export const ECO_ICE_PACK_PRICE = 2.5;
export const FREE_SHIPPING_THRESHOLD = 35;

export function getUnitPrice(product: ChocolateProduct, variantId: string): number {
  const variant = VARIANT_OPTIONS.find((v) => v.id === variantId) ?? VARIANT_OPTIONS[0];
  return Math.round(product.price * variant.multiplier * 100) / 100;
}

export function getVariantLabel(variantId: string): string {
  return VARIANT_OPTIONS.find((v) => v.id === variantId)?.label ?? VARIANT_OPTIONS[0].label;
}

export function filterAndSortProducts(
  products: ChocolateProduct[],
  opts: {
    category: ProductCategory;
    minCacao?: number;
    query?: string;
    sort: SortKey;
  }
): ChocolateProduct[] {
  const normalizedQuery = (opts.query ?? '').trim().toLowerCase();
  const minCacao = opts.minCacao ?? 0;

  const filtered = products.filter((p) => {
    if (opts.category !== 'all' && p.category !== opts.category) {
      return false;
    }
    if (p.cacaoPercent < minCacao) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        p.name,
        p.subtitle,
        p.origin,
        p.category,
        ...p.flavours,
        ...p.ingredients,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (opts.sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'cacao-desc':
        return b.cacaoPercent - a.cacaoPercent;
      case 'featured':
      default:
        return a.featuredRank - b.featuredRank;
    }
  });
}

export function calculateCartTotals(
  items: CartItem[],
  products: ChocolateProduct[],
  options: {
    giftWrap: boolean;
    handwrittenCard: boolean;
    ecoIcePack: boolean;
    deliverySpeed: string;
  }
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || item.quantity <= 0) continue;
    itemCount += item.quantity;
    subtotal += getUnitPrice(product, item.variantId) * item.quantity;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const giftWrapFee = items.length > 0 && options.giftWrap ? GIFT_WRAP_PRICE : 0;
  const handwrittenCardFee = items.length > 0 && options.handwrittenCard ? HANDWRITTEN_CARD_PRICE : 0;
  const icePackFee = items.length > 0 && options.ecoIcePack ? ECO_ICE_PACK_PRICE : 0;

  const selectedSpeed = DELIVERY_SPEEDS.find((d) => d.value === options.deliverySpeed) ?? DELIVERY_SPEEDS[0];
  const freeShippingEligible = subtotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD - subtotal) * 100) / 100);
  const shippingFee =
    items.length === 0
      ? 0
      : selectedSpeed.value === 'standard' && freeShippingEligible
      ? 0
      : selectedSpeed.price;

  const total = Math.round((subtotal + giftWrapFee + handwrittenCardFee + icePackFee + shippingFee) * 100) / 100;

  return {
    itemCount,
    subtotal,
    giftWrapFee,
    handwrittenCardFee,
    icePackFee,
    shippingFee,
    total,
    freeShippingEligible,
    remainingForFreeShipping,
  };
}

export function getEstimatedDeliveryWindow(speedValue: string, referenceDate = new Date()): string {
  const daysRange: Record<string, [number, number]> = {
    standard: [3, 5],
    chilled: [2, 3],
    courier: [1, 1],
    overnight: [1, 1],
  };
  const [minDays, maxDays] = daysRange[speedValue] ?? [3, 5];

  const addBusinessDays = (start: Date, count: number) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    let added = 0;
    while (added < count) {
      d.setDate(d.getDate() + 1);
      const day = d.getDay();
      if (day !== 0 && day !== 6) added += 1;
    }
    return d;
  };

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const start = addBusinessDays(referenceDate, minDays);
  if (minDays === maxDays) return fmt(start);
  const end = addBusinessDays(referenceDate, maxDays);
  return `${fmt(start)} – ${fmt(end)}`;
}

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.address.trim() || values.address.trim().length < 5) {
    errors.address = 'Please enter a street delivery address.';
  }
  if (!values.city.trim()) {
    errors.city = 'Please enter your city.';
  }
  if (!values.postalCode.trim() || values.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a postal code.';
  }
  if (!values.acknowledged) {
    errors.acknowledged = 'Please confirm your order details before placing the order.';
  }
  return errors;
}

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
