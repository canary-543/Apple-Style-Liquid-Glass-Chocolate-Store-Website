import { ArrowUpDown, Eye, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ChocolateProduct, ProductCategory } from '../data/products';
import { filterAndSortProducts, formatMoney, type SortKey } from '../utils/shopLogic';
import { ChocolateArtwork } from './ChocolateArtwork';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { BlurText } from './reactbits/BlurText';
import { UiBadge, UiButton, UiCard, UiSearch, UiSlider } from './ui/AdaptiveGlass';
import {
  GlassPopover,
  GlassPopoverContent,
  GlassPopoverTrigger,
} from './liquid-glass/glass-popover';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from './liquid-glass/glass-dropdown-menu';

export type ShopSectionProps = {
  products: ChocolateProduct[];
  category: ProductCategory;
  minCacao: number;
  searchQuery: string;
  sortKey: SortKey;
  gentleMotion: boolean;
  onCategoryChange: (c: ProductCategory) => void;
  onMinCacaoChange: (n: number) => void;
  onSearchQueryChange: (q: string) => void;
  onSortChange: (s: SortKey) => void;
  onQuickView: (product: ChocolateProduct) => void;
  onAddToCart: (product: ChocolateProduct, variantId?: string) => void;
};

const CATEGORY_OPTIONS: { value: ProductCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'dark', label: 'Dark' },
  { value: 'milk', label: 'Milk' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'swirl', label: 'Swirl' },
];

const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Featured',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  'cacao-desc': 'Highest Cacao',
};

export function ShopSection({
  products,
  category,
  minCacao,
  searchQuery,
  sortKey,
  gentleMotion,
  onCategoryChange,
  onMinCacaoChange,
  onSearchQueryChange,
  onSortChange,
  onQuickView,
  onAddToCart,
}: ShopSectionProps) {
  const filtered = filterAndSortProducts(products, {
    category,
    minCacao,
    query: searchQuery,
    sort: sortKey,
  });

  const hasActiveFilters =
    category !== 'all' || minCacao > 30 || searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    onCategoryChange('all');
    onMinCacaoChange(30);
    onSearchQueryChange('');
    onSortChange('featured');
  };

  return (
    <section id="shop" className="relative py-24 md:py-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 md:px-6">
        {/* Clean section header */}
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <BlurText
              text="The Collection"
              gentle={gentleMotion}
              className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-[#1d1d1f]"
            />
            <p className="mt-2 max-w-md text-[15px] leading-[1.6] text-[#6e6e73]">
              Authentic sealed wrappers and gift packs, chilled and shipped fast.
            </p>
          </div>
          <div className="font-mono-nums text-[12.5px] text-[#6e6e73]">
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
          </div>
        </div>

        {/* Clean Apple Liquid Glass filter toolbar */}
        <UiCard
          tint={0.55}
          blur={14}
          className="mb-9 flex flex-col gap-4 rounded-[24px] border border-white/80 bg-white/55 p-3.5 shadow-[0_14px_40px_-20px_rgba(29,29,31,0.16)] lg:flex-row lg:items-center lg:justify-between"
        >
          <div
            role="toolbar"
            aria-label="Filter chocolates by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-[18px] bg-black/[0.045] p-1"
          >
            {CATEGORY_OPTIONS.map((opt) => {
              const active = category === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onCategoryChange(opt.value)}
                  aria-pressed={active}
                  className={`rounded-[14px] px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
                    active
                      ? 'bg-white text-[#1d1d1f] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
            <div className="relative min-w-[200px] flex-1 lg:w-[240px] lg:flex-initial">
              <UiSearch
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                onClear={() => onSearchQueryChange('')}
                placeholder="Search bars..."
                className="w-full"
              />
            </div>

            <GlassPopover>
              <GlassPopoverTrigger className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#1d1d1f]/10 bg-white/80 px-3.5 text-[12.5px] font-medium text-[#1d1d1f] transition-colors duration-200 hover:bg-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#6e6e73]" aria-hidden="true" />
                <span>Cacao {minCacao}%+</span>
              </GlassPopoverTrigger>
              <GlassPopoverContent
                align="end"
                className="w-64 rounded-2xl border border-[#1d1d1f]/10 bg-white/95 p-4 shadow-xl backdrop-blur-2xl"
              >
                <div className="mb-3 flex items-center justify-between text-[12.5px] font-medium text-[#1d1d1f]">
                  <span>Minimum cacao</span>
                  <span className="font-mono-nums text-[#6e6e73]">{minCacao}%</span>
                </div>
                <UiSlider
                  value={minCacao}
                  min={30}
                  max={70}
                  step={5}
                  onValueChange={onMinCacaoChange}
                  aria-label="Minimum cacao percentage"
                />
                <div className="mt-2 flex justify-between font-mono-nums text-[10.5px] text-[#6e6e73]">
                  <span>30%</span>
                  <span>50%</span>
                  <span>70%</span>
                </div>
              </GlassPopoverContent>
            </GlassPopover>

            <GlassDropdownMenu>
              <GlassDropdownMenuTrigger className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#1d1d1f]/10 bg-white/80 px-3.5 text-[12.5px] font-medium text-[#1d1d1f] transition-colors duration-200 hover:bg-white">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#6e6e73]" aria-hidden="true" />
                <span className="hidden sm:inline">{SORT_LABELS[sortKey]}</span>
                <span className="sm:hidden">Sort</span>
              </GlassDropdownMenuTrigger>
              <GlassDropdownMenuContent
                align="end"
                className="w-48 rounded-2xl border border-[#1d1d1f]/10 bg-white/95 p-1.5 shadow-xl backdrop-blur-2xl"
              >
                <div className="px-3 py-1.5 text-[11px] font-medium text-[#6e6e73]">
                  Sort by
                </div>
                <GlassDropdownMenuSeparator />
                {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                  <GlassDropdownMenuItem
                    key={key}
                    onSelect={() => onSortChange(key)}
                    className={`rounded-xl px-3 py-2 text-[13px] ${
                      sortKey === key ? 'bg-black/[0.06] font-semibold text-[#1d1d1f]' : 'text-[#424245]'
                    }`}
                  >
                    {SORT_LABELS[key]}
                  </GlassDropdownMenuItem>
                ))}
              </GlassDropdownMenuContent>
            </GlassDropdownMenu>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                aria-label="Clear filters"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#1d1d1f]/10 bg-white/80 text-[#6e6e73] transition-colors duration-200 hover:bg-white hover:text-[#1d1d1f]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </UiCard>

        {/* Product Grid with ReactBits SpotlightCard + origin-based Add to Bag wave */}
        {filtered.length === 0 ? (
          <div className="apple-glass-panel flex flex-col items-center justify-center rounded-[26px] px-6 py-16 text-center">
            <Search className="mb-3 h-7 w-7 text-[#6e6e73]/70" aria-hidden="true" />
            <h3 className="text-[17px] font-semibold text-[#1d1d1f]">
              No matching chocolates
            </h3>
            <p className="mt-1.5 max-w-sm text-[14px] text-[#6e6e73]">
              Try lowering the minimum cacao percentage or clearing your search.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1d1d1f] px-4 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#333336]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <SpotlightCard
                key={product.id}
                spotlightColor="rgba(156, 120, 56, 0.14)"
                className="apple-glass-card rounded-[24px] p-3"
              >
                <article
                  data-testid={`product-card-${product.id}`}
                  className="flex h-full flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    aria-label={`View details for ${product.name}`}
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-white text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d1d1f]/25"
                  >
                    <ChocolateArtwork product={product} fit="contain" />

                    {product.isVegan && (
                      <span className="absolute top-3 left-3">
                        <UiBadge tone="green">Vegan</UiBadge>
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-[16px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 truncate text-[13px] text-[#6e6e73]">
                          {product.subtitle}
                        </p>
                      </div>
                      <span className="font-mono-nums shrink-0 text-[15px] font-semibold text-[#1d1d1f]">
                        {formatMoney(product.price)}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-2 pt-1">
                      <UiButton
                        size="sm"
                        material="tinted"
                        onClick={() => onAddToCart(product, 'single-85')}
                        data-testid={`add-to-cart-${product.id}`}
                        className="h-9 flex-1 bg-[#1d1d1f] text-[12.5px] font-medium text-white"
                      >
                        Add to Bag
                      </UiButton>
                      <UiButton
                        size="sm"
                        material="clear"
                        onClick={() => onQuickView(product)}
                        aria-label={`Quick view ${product.name}`}
                        data-testid={`quick-view-${product.id}`}
                        className="h-9 w-9 shrink-0 px-0 text-[#1d1d1f]"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </UiButton>
                    </div>
                  </div>
                </article>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
