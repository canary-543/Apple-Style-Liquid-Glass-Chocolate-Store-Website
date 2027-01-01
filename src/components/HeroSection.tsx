import { ArrowRight } from 'lucide-react';
import { TASTING_MARQUEE_ITEMS, type ChocolateProduct } from '../data/products';
import { formatMoney } from '../utils/shopLogic';
import { ChocolateArtwork } from './ChocolateArtwork';
import { UiButton, UiCard } from './ui/AdaptiveGlass';
import { BlurText } from './reactbits/BlurText';
import { ShinyText } from './reactbits/ShinyText';
import { TiltedCard } from './reactbits/TiltedCard';
import { ScrollVelocity } from './reactbits/ScrollVelocity';

export type HeroSectionProps = {
  products: ChocolateProduct[];
  activeProduct: ChocolateProduct;
  gentleMotion?: boolean;
  onSelectFlavor: (productId: string) => void;
  onQuickView: (product: ChocolateProduct) => void;
  onSweepToShop: () => void;
};

/**
 * Clean, sculptural Apple Liquid Glass hero with real refractive WebGL2 glass
 * cards & buttons over a soft ambient light field — zero swatch pill clutter.
 */
export function HeroSection({
  activeProduct,
  gentleMotion = false,
  onQuickView,
  onSweepToShop,
}: HeroSectionProps) {
  return (
    <section id="discover" className="relative overflow-x-clip">
      {/* Soft ambient glass orbs so WebGL2 Liquid Glass visibly refracts warm gold & cool blue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(218,176,112,0.42),transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-[6%] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(128,174,238,0.38),transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 left-[42%] h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(222,188,208,0.3),transparent_68%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-7.5rem)] max-w-6xl items-center px-5 py-12 md:px-6 md:py-16">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial headline & single real Liquid Glass CTA */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-[clamp(2.95rem,5.5vw,4.7rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-[#1d1d1f]">
              <BlurText text="Fine chocolate," as="span" gentle={gentleMotion} className="block" />
              <span className="block">
                <ShinyText variant="dark">purely wrapped.</ShinyText>
              </span>
            </h1>

            <p className="mt-5 max-w-md text-[16.5px] leading-[1.6] text-[#424245]">
              Iconic wafer bars, creamy milk chocolate, and rich dark cacao—real
              sealed wrappers, packed chilled and delivered fast.
            </p>

            <div className="mt-8 flex items-center gap-4">
              <UiButton
                size="lg"
                material="tinted"
                onClick={onSweepToShop}
                className="h-12 bg-[#1d1d1f] px-8 text-[14.5px] font-medium text-white shadow-[0_14px_34px_-14px_rgba(0,0,0,0.5)]"
              >
                <span className="inline-flex items-center gap-2">
                  <span>Shop Collection</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </UiButton>
            </div>
          </div>

          {/* Right real Apple Liquid Glass product showcase card */}
          <div className="lg:col-span-6">
            <TiltedCard maxTilt={6} gentle={gentleMotion}>
              <UiCard
                tint={0.48}
                blur={14}
                className="rounded-[32px] border border-white/80 bg-white/45 p-3.5 shadow-[0_24px_60px_-24px_rgba(29,29,31,0.22)]"
              >
                <button
                  type="button"
                  onClick={() => onQuickView(activeProduct)}
                  aria-label={`View ${activeProduct.name}`}
                  className="group block w-full overflow-hidden rounded-[22px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1d1f]/25"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                    <ChocolateArtwork product={activeProduct} fit="contain" eager />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-3 pt-4 pb-1.5">
                    <div className="min-w-0">
                      <div className="truncate text-[16.5px] font-semibold text-[#1d1d1f]">
                        {activeProduct.name}
                      </div>
                      <div className="mt-0.5 truncate text-[13px] text-[#6e6e73]">
                        {activeProduct.subtitle} · {activeProduct.cacaoPercent}% Cacao
                      </div>
                    </div>
                    <span className="font-mono-nums shrink-0 text-[17px] font-semibold text-[#1d1d1f]">
                      {formatMoney(activeProduct.price)}
                    </span>
                  </div>
                </button>
              </UiCard>
            </TiltedCard>
          </div>
        </div>
      </div>

      {/* Smooth scroll-velocity kinetic tasting ribbon */}
      <ScrollVelocity items={TASTING_MARQUEE_ITEMS} gentle={gentleMotion} speed={0.42} />
    </section>
  );
}
