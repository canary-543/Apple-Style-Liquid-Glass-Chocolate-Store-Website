import { CheckCircle2, Copy, PackageCheck, Printer } from 'lucide-react';
import { formatMoney } from '../utils/shopLogic';
import type { OrderReceipt } from './CheckoutView';
import { UiButton } from './ui/AdaptiveGlass';
import { toast } from './liquid-glass/glass-toast';

export type OrderConfirmationViewProps = {
  receipt: OrderReceipt;
  gentleMotion: boolean;
  onReturnToShop: () => void;
};

export function OrderConfirmationView({
  receipt,
  onReturnToShop,
}: OrderConfirmationViewProps) {
  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(receipt.orderId);
      toast.success('Order ID copied', { description: receipt.orderId });
    } catch {
      toast('Order ID', { description: receipt.orderId });
    }
  };

  return (
    <section className="apple-checkout-backdrop page-enter min-h-[calc(100vh-4rem)] py-16 md:py-24">
      <div className="mx-auto max-w-2xl px-5 md:px-6">
        <div className="apple-glass-panel rounded-[30px] p-6 md:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2c6642]/12 text-[#2c6642]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="font-mono-nums mt-4 text-[12px] font-medium text-[#2c6642]">
              Order Confirmed · {receipt.orderId}
            </div>

            <h1 className="font-display mt-2 text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              Your chilled box is queued
            </h1>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#6e6e73]">
              Confirmed on {receipt.placedAt}. A receipt summary has been simulated
              for <strong className="font-medium text-[#1d1d1f]">{receipt.email}</strong>.
            </p>
          </div>

          <div className="mt-8 rounded-[22px] border border-[#1d1d1f]/[0.08] bg-white/75 p-5 text-[13.5px] backdrop-blur-md">
            <div className="flex items-start justify-between gap-4 border-b border-[#1d1d1f]/[0.08] pb-3.5">
              <div>
                <div className="text-[12px] text-[#6e6e73]">
                  Estimated delivery window
                </div>
                <div className="font-mono-nums mt-0.5 font-semibold text-[#1d1d1f]">
                  {receipt.estimatedDelivery}
                </div>
              </div>
              <PackageCheck className="h-5 w-5 text-[#9c7838]" aria-hidden="true" />
            </div>

            <div className="mt-3.5 space-y-2 text-[12.5px] text-[#424245]">
              <div>
                <span className="text-[#6e6e73]">Recipient:</span>{' '}
                {receipt.customerName}
              </div>
              <div>
                <span className="text-[#6e6e73]">Destination:</span>{' '}
                {receipt.addressSummary}
              </div>
              <div>
                <span className="text-[#6e6e73]">Method:</span>{' '}
                {receipt.deliverySpeedLabel}
              </div>
              {(receipt.giftWrap || receipt.handwrittenCard || receipt.ecoIcePack) && (
                <div>
                  <span className="text-[#6e6e73]">Extras:</span>{' '}
                  {[
                    receipt.giftWrap ? 'Gift wrapped' : null,
                    receipt.handwrittenCard ? 'Handwritten card' : null,
                    receipt.ecoIcePack ? 'Eco ice pack' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
              {receipt.giftNote && (
                <div>
                  <span className="text-[#6e6e73]">Card note:</span> “
                  {receipt.giftNote}”
                </div>
              )}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#1d1d1f]/[0.08] pt-3.5">
              {receipt.items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex justify-between gap-3 text-[12.5px]"
                >
                  <span className="text-[#424245]">
                    {item.name} ({item.variantLabel}) × {item.quantity}
                  </span>
                  <span className="font-mono-nums font-medium text-[#1d1d1f]">
                    {formatMoney(item.lineTotal)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#1d1d1f]/[0.08] pt-2.5 text-[15px] font-semibold text-[#1d1d1f]">
                <span>Total (Simulated)</span>
                <span className="font-mono-nums">{formatMoney(receipt.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <UiButton
              size="md"
              material="clear"
              onClick={handleCopyOrderId}
              className="h-10 gap-1.5 px-4 text-[12.5px] font-medium text-[#1d1d1f]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Order ID</span>
            </UiButton>
            <UiButton
              size="md"
              material="clear"
              onClick={() => window.print()}
              className="h-10 gap-1.5 px-4 text-[12.5px] font-medium text-[#1d1d1f]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Receipt</span>
            </UiButton>
            <UiButton
              size="md"
              material="tinted"
              onClick={onReturnToShop}
              className="h-10 bg-[#1d1d1f] px-5 text-[13px] font-medium text-white"
            >
              Continue Exploring
            </UiButton>
          </div>
        </div>
      </div>
    </section>
  );
}
