import { ORIGIN_MARKERS } from '../data/products';
import { BlurText } from './reactbits/BlurText';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { CountUp } from './reactbits/CountUp';

const MARKER_NUMBERS: Record<string, { value: number; suffix: string; label: string }> = {
  'cacao-pods': { value: 1240, suffix: 'm', label: 'elevation' },
  'caramel-river': { value: 42, suffix: ' min', label: 'simmer' },
  hazelnuts: { value: 28, suffix: '%', label: 'nut inclusion' },
  'stone-mill': { value: 48, suffix: ' hrs', label: 'conching' },
};

/**
 * Editorial origin bento showcase using ReactBits BlurText, SpotlightCard, and CountUp.
 */
export function IngredientWorld({ gentleMotion = false }: { gentleMotion?: boolean }) {
  return (
    <section id="ingredients" className="border-t border-[#1d1d1f]/[0.06] py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-6">
        <div className="mb-10 max-w-xl">
          <BlurText
            text="Crafted for crisp snap."
            gentle={gentleMotion}
            className="font-display text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#1d1d1f]"
          />
          <p className="mt-3 text-[15px] leading-[1.6] text-[#6e6e73]">
            Every bar in our selection is chosen for texture, balanced cacao roast,
            and clean cold-chain handling from warehouse to doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ORIGIN_MARKERS.map((marker) => {
            const stat = MARKER_NUMBERS[marker.id];
            return (
              <SpotlightCard
                key={marker.id}
                spotlightColor="rgba(156, 120, 56, 0.13)"
                className="apple-glass-card rounded-[22px] p-6"
              >
                <article className="flex h-full flex-col justify-between">
                  <div>
                    <div className="font-mono-nums text-[12px] font-medium text-[#9c7838]">
                      {stat ? (
                        <>
                          <CountUp
                            to={stat.value}
                            suffix={stat.suffix}
                            gentle={gentleMotion}
                            duration={900}
                          />{' '}
                          {stat.label}
                        </>
                      ) : (
                        marker.metric
                      )}
                    </div>
                    <h3 className="mt-2 text-[16px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
                      {marker.label}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.58] text-[#6e6e73]">
                      {marker.detail}
                    </p>
                  </div>
                  <div className="mt-5 border-t border-[#1d1d1f]/[0.06] pt-3 text-[12px] font-medium text-[#424245]">
                    {marker.origin}
                  </div>
                </article>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
