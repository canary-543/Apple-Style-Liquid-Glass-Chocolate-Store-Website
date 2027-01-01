import { useEffect, useState } from 'react';
import type { ChocolateProduct } from '../data/products';

/**
 * Primary wrapped retail packaging URLs sourced directly from Blinkit (cdn.grofers.com),
 * verified live in Chromium with real brand wrappers & logos.
 * Automatic per-item fallback switches to verified Wikimedia Commons studio photography
 * if a retail CDN host ever blocks loading in a user's browser environment.
 */
export const REAL_PRODUCT_IMAGES: Record<string, string> = {
  'kitkat-dark':
    'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/rc-upload-1771598525494-1687.png',
  'dairy-milk-silk':
    'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/523ce109-1a0c-4f56-aa83-be0032c597e9.png',
  'lindt-excellence-70':
    'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/rc-upload-1771602170375-88.png',
  'ferrero-rocher':
    'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/37852cd7-4090-48d8-860e-94404dd7a0a1.png',
  'toblerone-swiss':
    'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/06bfa97c-369d-41a8-93a4-455c04095fb6.png',
  'oreo-cookies-cream':
    'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/7f6e7498-b06a-4dfc-9900-e3388188ad3b.png',
};

/** Optional authentic retail multipack / gift box photos for Quick View pack-size switching */
export const PACK_VARIANT_IMAGES: Record<string, Partial<Record<string, string>>> = {
  'kitkat-dark': {
    'tin-3pack':
      'https://cdn.grofers.com/da/cms-assets/cms/product/ba430958-fcc3-4cd7-b260-f6481199b770.png',
  },
  'dairy-milk-silk': {
    'double-170':
      'https://cdn.grofers.com/da/cms-assets/cms/product/72584b13-a7fe-40d6-adf1-2fadcd02b916.jpg',
    'tin-3pack':
      'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=1080/da/cms-assets/cms/product/a4777eb4-9f05-4e59-98a5-8832934d6864.png',
  },
};

export const FALLBACK_PRODUCT_IMAGES: Record<string, string> = {
  'kitkat-dark':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Kit-Kat-Split.jpg/960px-Kit-Kat-Split.jpg',
  'dairy-milk-silk':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Cadbury-Dairy-Milk-Caramel-Bar.jpg/960px-Cadbury-Dairy-Milk-Caramel-Bar.jpg',
  'lindt-excellence-70':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/2026_Lindt_Excellence_90_percent_cocoa_dark_chocolate_bar_with_10_embossed_chocolate_squares.jpg/960px-2026_Lindt_Excellence_90_percent_cocoa_dark_chocolate_bar_with_10_embossed_chocolate_squares.jpg',
  'ferrero-rocher':
    'https://upload.wikimedia.org/wikipedia/commons/9/9e/Ferrero_Rocher_ak.jpg',
  'toblerone-swiss':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Toblerone-Split.jpg/960px-Toblerone-Split.jpg',
  'oreo-cookies-cream':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Cadbury_Dairy_Milk_Oreo.jpg/960px-Cadbury_Dairy_Milk_Oreo.jpg',
};

type ChocolateArtworkProps = {
  product: ChocolateProduct;
  className?: string;
  fit?: 'cover' | 'contain';
  eager?: boolean;
  overrideSrc?: string;
  compact?: boolean;
};

export function ChocolateArtwork({
  product,
  className = '',
  fit = 'contain',
  eager = true,
  overrideSrc,
  compact = false,
}: ChocolateArtworkProps) {
  const primarySrc = overrideSrc ?? REAL_PRODUCT_IMAGES[product.id];
  const fallbackSrc = FALLBACK_PRODUCT_IMAGES[product.id];
  const [stage, setStage] = useState<'primary' | 'fallback' | 'failed'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [primarySrc]);

  const activeSrc =
    stage === 'primary' ? primarySrc : stage === 'fallback' ? fallbackSrc : undefined;

  if (!activeSrc || stage === 'failed') {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center bg-[#f4f3ef] px-5 text-center ${className}`}
      >
        <span className="font-display text-[17px] font-semibold text-[#1d1d1f]">
          {product.name}
        </span>
        <span className="mt-1 text-[12px] text-[#6e6e73]">
          {product.cacaoPercent}% Cacao · {product.origin}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-white ${className}`}
    >
      <img
        src={activeSrc}
        alt={`${product.name} — ${product.subtitle}`}
        referrerPolicy="no-referrer"
        data-no-cors-copy="true"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={() => {
          if (stage === 'primary' && fallbackSrc && fallbackSrc !== primarySrc) {
            setStage('fallback');
          } else {
            setStage('failed');
          }
        }}
        className={`h-full w-full select-none ${
          fit === 'contain'
            ? compact
              ? 'scale-[1.18] object-contain p-0.5'
              : 'object-contain p-3.5'
            : 'object-cover object-center'
        }`}
      />
    </div>
  );
}

/**
 * Interactive pack-size visual stage used in Product Quick View:
 * Single Pack -> 1 crisp wrapped bar
 * Duo Pack    -> 2 fanned overlapping wrapped bars (or real multipack photo)
 * Gift Box    -> 3 curated wrapped bars in a frosted presentation frame (or real gift box photo)
 */
export function PackStageArtwork({
  product,
  variantId,
}: {
  product: ChocolateProduct;
  variantId: string;
}) {
  const variantPhoto = PACK_VARIANT_IMAGES[product.id]?.[variantId];
  const baseSrc = REAL_PRODUCT_IMAGES[product.id];

  if (variantPhoto) {
    return (
      <div
        key={variantId}
        className="pack-swap-anim relative flex aspect-[4/3] w-full flex-col items-center justify-center rounded-[22px] bg-white p-3"
      >
        <div className="h-full w-full">
          <ChocolateArtwork
            product={product}
            overrideSrc={variantPhoto}
            fit={product.id === 'kitkat-dark' && variantId === 'tin-3pack' ? 'cover' : 'contain'}
            className={product.id === 'kitkat-dark' && variantId === 'tin-3pack' ? 'rounded-[16px]' : ''}
          />
        </div>
        <span className="font-mono-nums absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#1d1d1f]/10 bg-white/90 px-3 py-1 text-[11px] font-medium whitespace-nowrap text-[#1d1d1f] shadow-sm backdrop-blur-md">
          {variantId === 'tin-3pack' ? 'Gift Box · 300g' : 'Duo Pack · 200g'}
        </span>
      </div>
    );
  }

  if (variantId === 'double-170') {
    return (
      <div
        key="double-170"
        className="pack-swap-anim relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-[22px] bg-gradient-to-br from-[#fafaf8] via-white to-[#f3f2ee] px-4 pt-4 pb-12"
      >
        <div className="grid h-full w-full grid-cols-2 items-center gap-3">
          <div className="aspect-square w-full -rotate-3 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_14px_28px_-16px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.06]">
            <ChocolateArtwork product={product} overrideSrc={baseSrc} fit="contain" compact />
          </div>
          <div className="aspect-square w-full translate-y-2 rotate-3 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_16px_32px_-16px_rgba(0,0,0,0.26)] ring-1 ring-black/[0.06]">
            <ChocolateArtwork product={product} overrideSrc={baseSrc} fit="contain" compact />
          </div>
        </div>
        <span className="font-mono-nums absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#1d1d1f]/10 bg-white/92 px-3 py-1 text-[11px] font-medium whitespace-nowrap text-[#1d1d1f] shadow-sm backdrop-blur-md">
          Duo Pack · 2× Bars (200g)
        </span>
      </div>
    );
  }

  if (variantId === 'tin-3pack') {
    return (
      <div
        key="tin-3pack"
        className="pack-swap-anim relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-[22px] border border-[#9c7838]/25 bg-gradient-to-br from-[#faf8f4] via-white to-[#f1ede5] px-4 pt-4 pb-12 shadow-inner"
      >
        {/* Subtle gold gift ribbon accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#9c7838]/35 to-transparent"
        />
        <div className="relative z-10 grid w-full grid-cols-3 items-center gap-2.5">
          <div className="aspect-square w-full -rotate-3 overflow-hidden rounded-xl bg-white p-1 shadow-[0_10px_22px_-12px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06]">
            <ChocolateArtwork product={product} overrideSrc={baseSrc} fit="contain" compact />
          </div>
          <div className="aspect-square w-full -translate-y-2 scale-[1.06] overflow-hidden rounded-xl bg-white p-1 shadow-[0_18px_34px_-14px_rgba(0,0,0,0.28)] ring-1 ring-[#9c7838]/35">
            <ChocolateArtwork product={product} overrideSrc={baseSrc} fit="contain" compact />
          </div>
          <div className="aspect-square w-full rotate-3 overflow-hidden rounded-xl bg-white p-1 shadow-[0_10px_22px_-12px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.06]">
            <ChocolateArtwork product={product} overrideSrc={baseSrc} fit="contain" compact />
          </div>
        </div>
        <span className="font-mono-nums absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#9c7838]/30 bg-white/95 px-3.5 py-1 text-[11px] font-medium whitespace-nowrap text-[#1d1d1f] shadow-sm backdrop-blur-md">
          Gift Box · 3× Bars (300g)
        </span>
      </div>
    );
  }

  return (
    <div
      key="single-85"
      className="pack-swap-anim relative flex aspect-[4/3] w-full items-center justify-center rounded-[22px] bg-white p-3"
    >
      <ChocolateArtwork product={product} overrideSrc={baseSrc} fit="contain" />
      <span className="font-mono-nums absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#1d1d1f]/10 bg-white/90 px-3 py-1 text-[11px] font-medium whitespace-nowrap text-[#1d1d1f] shadow-sm backdrop-blur-md">
        Single Pack · 100g
      </span>
    </div>
  );
}

export const ProductVisual = ChocolateArtwork;
