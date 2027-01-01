import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CRAFT_FAQS } from '../data/products';
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from './liquid-glass/glass-accordion';
import { Switch } from './liquid-glass/controls/Switch';
import { BlurText } from './reactbits/BlurText';

export type CraftFaqSectionProps = {
  soundEnabled: boolean;
  gentleMotion: boolean;
  liquidGlassEnabled: boolean;
  onToggleSound: (next: boolean) => void;
  onToggleGentle: (next: boolean) => void;
  onToggleLiquidGlass: (next: boolean, originEl?: HTMLElement | null) => void;
  onNavigateShop: () => void;
  onNavigateUnwrap: () => void;
  onNavigateIngredients: () => void;
  onScrollTop: () => void;
};

function LiteToggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 text-left"
    >
      <div className="min-w-0">
        <div className="text-[13.5px] font-medium text-[#1d1d1f]">{label}</div>
        <div className="mt-0.5 text-[12px] text-[#6e6e73]">{description}</div>
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
          checked ? 'bg-[#1d1d1f]' : 'bg-black/[0.14]'
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

export function CraftFaqSection({
  soundEnabled,
  gentleMotion,
  liquidGlassEnabled,
  onToggleSound,
  onToggleGentle,
  onToggleLiquidGlass,
}: CraftFaqSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(CRAFT_FAQS[0]?.id ?? null);

  return (
    <>
      <section
        id="faq"
        className="border-t border-[#1d1d1f]/[0.06] py-24 md:py-28"
        aria-labelledby="faq-heading"
      >
        <div className="mx-auto max-w-3xl px-5 md:px-6">
          <div className="text-center">
            <BlurText
              text="Frequently Asked"
              gentle={gentleMotion}
              className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-[#1d1d1f]"
            />
          </div>

          <div className="mt-10">
            {liquidGlassEnabled ? (
              <GlassAccordion
                variant="tiles"
                bounce={false}
                tempo="quick"
                defaultValue={[CRAFT_FAQS[0].id]}
                className="w-full"
              >
                {CRAFT_FAQS.map((faq) => (
                  <GlassAccordionItem key={faq.id} value={faq.id} className="w-full">
                    <GlassAccordionTrigger className="w-full justify-between text-left text-[15px] font-medium text-[#1d1d1f]">
                      <span>{faq.question}</span>
                    </GlassAccordionTrigger>
                    <GlassAccordionContent className="text-[14.5px] leading-[1.65] text-[#424245]">
                      {faq.answer}
                    </GlassAccordionContent>
                  </GlassAccordionItem>
                ))}
              </GlassAccordion>
            ) : (
              <div className="space-y-3">
                {CRAFT_FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="apple-glass-card overflow-hidden rounded-[20px]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-[#1d1d1f]"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#6e6e73] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <div className="accordion-fold" data-open={isOpen ? 'true' : 'false'}>
                        <div className="accordion-fold-inner">
                          <div className="border-t border-[#1d1d1f]/[0.06] px-5 py-4 text-[14.5px] leading-[1.65] text-[#424245]">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Calm Preferences Bar */}
          <div className="apple-glass-panel mt-12 grid grid-cols-1 gap-5 rounded-[24px] p-5 sm:grid-cols-3 sm:items-center">
            {liquidGlassEnabled ? (
              <>
                <Switch
                  checked={liquidGlassEnabled}
                  onChange={(next) => onToggleLiquidGlass(next)}
                  label="Liquid Glass"
                  description="Frosted glass refraction"
                  color="#1d1d1f"
                  size="sm"
                  labelSide="right"
                />
                <div className="sm:border-l sm:border-[#1d1d1f]/[0.08] sm:pl-5">
                  <Switch
                    checked={soundEnabled}
                    onChange={onToggleSound}
                    label="Sound"
                    description="Subtle tap chimes"
                    color="#1d1d1f"
                    size="sm"
                    labelSide="right"
                  />
                </div>
                <div className="sm:border-l sm:border-[#1d1d1f]/[0.08] sm:pl-5">
                  <Switch
                    checked={gentleMotion}
                    onChange={onToggleGentle}
                    label="Reduced Motion"
                    description="Pause scroll drift"
                    color="#1d1d1f"
                    size="sm"
                    labelSide="right"
                  />
                </div>
              </>
            ) : (
              <>
                <LiteToggle
                  checked={liquidGlassEnabled}
                  onChange={(next) => onToggleLiquidGlass(next)}
                  label="Liquid Glass"
                  description="Frosted glass refraction"
                />
                <div className="sm:border-l sm:border-[#1d1d1f]/[0.08] sm:pl-5">
                  <LiteToggle
                    checked={soundEnabled}
                    onChange={onToggleSound}
                    label="Sound"
                    description="Subtle tap chimes"
                  />
                </div>
                <div className="sm:border-l sm:border-[#1d1d1f]/[0.08] sm:pl-5">
                  <LiteToggle
                    checked={gentleMotion}
                    onChange={onToggleGentle}
                    label="Reduced Motion"
                    description="Pause scroll drift"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="relative border-t border-white/[0.08] bg-[#161618] py-14 text-[#a1a1a6]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center md:px-6">
          <div>
            <div className="font-display text-[22px] font-semibold tracking-[-0.02em] text-white">
              Crumb &amp; Foil
            </div>
            <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#86868b]">
              Authentic sealed chocolate bars and gift boxes—packed chilled for crisp delivery.
            </p>
          </div>
          <span className="text-[12.5px] text-[#6e6e73]">© Crumb &amp; Foil</span>
        </div>
      </footer>
    </>
  );
}
