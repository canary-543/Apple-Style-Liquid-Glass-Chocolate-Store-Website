export type ProductCategory = 'all' | 'dark' | 'milk' | 'vegan' | 'swirl';

export type VariantOption = {
  id: string;
  label: string;
  grams: number;
  multiplier: number;
  note: string;
};

export type NutritionFacts = {
  servingSize: string;
  calories: number;
  totalFat: string;
  sugar: string;
  protein: string;
  cacaoButter: string;
};

export type ChocolateProduct = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  price: number;
  cacaoPercent: number;
  origin: string;
  roastProfile: string;
  badge?: 'NEW' | 'BEST' | 'SALE' | 'VEGAN';
  isVegan: boolean;
  isNew?: boolean;
  description: string;
  story: string;
  flavours: string[];
  ingredients: string[];
  allergens: string;
  nutrition: NutritionFacts;
  backdropTone: string;
  accentHex: string;
  foilHex: string;
  rating: number;
  reviewCount: number;
  featuredRank: number;
};

export const VARIANT_OPTIONS: VariantOption[] = [
  { id: 'single-85', label: 'Single Pack', grams: 100, multiplier: 1, note: 'Individually sealed bar' },
  { id: 'double-170', label: 'Duo Pack', grams: 200, multiplier: 1.85, note: 'Two full-size bars' },
  { id: 'tin-3pack', label: 'Gift Box (3×)', grams: 300, multiplier: 2.65, note: 'Curated tasting trio' },
];

export const CHOCOLATE_PRODUCTS: ChocolateProduct[] = [
  {
    id: 'kitkat-dark',
    slug: 'kitkat-dark',
    name: 'KitKat Dark 70%',
    subtitle: '4-Finger Dark Wafer Bar',
    category: 'dark',
    price: 2.99,
    cacaoPercent: 70,
    origin: 'Nestlé · Classic Series',
    roastProfile: 'Baked crisp wafer · Dark shell',
    badge: 'BEST',
    isVegan: false,
    description:
      'Four crisp oven-baked wafer fingers coated in balanced bittersweet dark chocolate for a light, unmistakable snap.',
    story:
      'Layered wafer sheets are pressed with smooth cocoa cream before receiving a glossy dark couverture coat and foil inner wrap.',
    flavours: ['Dark cocoa', 'Toasted wafer', 'Light malt'],
    ingredients: [
      'Dark chocolate coating',
      'Wheat flour wafer',
      'Sugar',
      'Cocoa butter',
      'Cocoa mass',
      'Natural vanilla flavouring',
    ],
    allergens: 'Contains wheat and milk. May contain peanuts and tree nuts.',
    nutrition: {
      servingSize: '41.5g (4 fingers)',
      calories: 210,
      totalFat: '11g',
      sugar: '18g',
      protein: '3g',
      cacaoButter: '28%',
    },
    backdropTone: '#f4f3ef',
    accentHex: '#8d1d24',
    foilHex: '#d5a34a',
    rating: 4.8,
    reviewCount: 412,
    featuredRank: 1,
  },
  {
    id: 'dairy-milk-silk',
    slug: 'dairy-milk-silk',
    name: 'Dairy Milk Silk',
    subtitle: 'Smooth Creamy Milk Chocolate',
    category: 'milk',
    price: 4.49,
    cacaoPercent: 35,
    origin: 'Cadbury · Silk Reserve',
    roastProfile: 'Extra creamy milk · Silky temper',
    badge: 'BEST',
    isVegan: false,
    description:
      'Thick, softly rounded squares poured with extra whole-milk richness that melts smoothly right off the wrapper.',
    story:
      'Churned slowly for an ultra-velvety texture, each Silk block delivers familiar caramel-milk sweetness in generous pillows.',
    flavours: ['Fresh cream', 'Sweet milk', 'Soft cocoa'],
    ingredients: [
      'Sugar',
      'Whole milk powder',
      'Cocoa butter',
      'Cocoa solids',
      'Milk fat',
      'Natural flavouring',
    ],
    allergens: 'Contains milk and soy. May contain tree nuts.',
    nutrition: {
      servingSize: '50g (half bar)',
      calories: 268,
      totalFat: '16g',
      sugar: '28g',
      protein: '4g',
      cacaoButter: '31%',
    },
    backdropTone: '#f4f3ef',
    accentHex: '#4b237a',
    foilHex: '#d9b561',
    rating: 4.9,
    reviewCount: 528,
    featuredRank: 2,
  },
  {
    id: 'lindt-excellence-70',
    slug: 'lindt-extra-creamy-dark',
    name: 'Lindt Extra Creamy',
    subtitle: 'Dark Smooth Chocolate Bar',
    category: 'vegan',
    price: 5.99,
    cacaoPercent: 70,
    origin: 'Switzerland · Master Chocolatiers',
    roastProfile: 'Thin-poured tablet · Deep roast',
    badge: 'VEGAN',
    isVegan: true,
    description:
      'Refined ultra-thin 90% dark chocolate squares featuring deep roasted cocoa richness, subtle vanilla, and a remarkably smooth finish.',
    story:
      'Crafted from sustainably sourced cocoa beans and pressed into signature slender diamonds so aroma blooms immediately on the palate.',
    flavours: ['Dark cacao', 'Dried cherry', 'Subtle vanilla'],
    ingredients: [
      'Cocoa mass',
      'Sugar',
      'Cocoa butter',
      'Bourbon vanilla bean',
    ],
    allergens: 'Dairy-free & plant-based recipe. May contain traces of milk and nuts.',
    nutrition: {
      servingSize: '40g (4 squares)',
      calories: 224,
      totalFat: '16g',
      sugar: '12g',
      protein: '4g',
      cacaoButter: '41%',
    },
    backdropTone: '#f4f3ef',
    accentHex: '#1c1c1e',
    foilHex: '#c8a34b',
    rating: 4.9,
    reviewCount: 367,
    featuredRank: 3,
  },
  {
    id: 'ferrero-rocher',
    slug: 'ferrero-rocher',
    name: 'Ferrero Rocher',
    subtitle: 'Classic Hazelnut Chocolate Bar',
    category: 'milk',
    price: 12.99,
    cacaoPercent: 40,
    origin: 'Alba, Italy · Gift Collection',
    roastProfile: 'Whole roasted hazelnut · Crisp wafer',
    badge: 'NEW',
    isVegan: false,
    isNew: true,
    description:
      'A clear display box of gold-foil wrapped spheres uniting a whole roasted hazelnut, silky cream, crisp wafer, and crushed nut milk chocolate.',
    story:
      'Individually cradled in fluted cups for effortless gifting, each golden truffle contrasts airy wafer crunch with rich gianduja cream.',
    flavours: ['Roasted hazelnut', 'Milk chocolate', 'Crisp wafer'],
    ingredients: [
      'Milk chocolate',
      'Whole hazelnuts (28.5%)',
      'Sugar',
      'Wheat flour',
      'Whey powder',
      'Fat-reduced cocoa',
    ],
    allergens: 'Contains hazelnuts, milk, wheat, and soy.',
    nutrition: {
      servingSize: '38g (3 pieces)',
      calories: 220,
      totalFat: '15g',
      sugar: '15g',
      protein: '3g',
      cacaoButter: '30%',
    },
    backdropTone: '#f4f3ef',
    accentHex: '#7e5920',
    foilHex: '#e2b955',
    rating: 4.9,
    reviewCount: 684,
    featuredRank: 4,
  },
  {
    id: 'toblerone-swiss',
    slug: 'toblerone-swiss',
    name: 'Toblerone Swiss Milk',
    subtitle: 'Honey & Almond Nougat Prism',
    category: 'swirl',
    price: 5.49,
    cacaoPercent: 36,
    origin: 'Bern, Switzerland',
    roastProfile: 'Alpine milk · Chewy honey nougat',
    isVegan: false,
    description:
      'Iconic triangular Swiss milk chocolate peaks marbled with crisp caramelized almond shards and golden wildflower honey nougat.',
    story:
      'First shaped in Bern in 1908, every snap breaks along distinctive mountain ridges laced with sweet crunchy nougat.',
    flavours: ['Wildflower honey', 'Toasted almond', 'Swiss milk'],
    ingredients: [
      'Sugar',
      'Whole milk powder',
      'Cocoa butter',
      'Cocoa mass',
      'Honey (3%)',
      'Almonds (1.6%)',
    ],
    allergens: 'Contains milk, almonds, egg white, and soy.',
    nutrition: {
      servingSize: '35g (3 peaks)',
      calories: 185,
      totalFat: '10g',
      sugar: '21g',
      protein: '2g',
      cacaoButter: '29%',
    },
    backdropTone: '#f4f3ef',
    accentHex: '#c48f24',
    foilHex: '#e6c25b',
    rating: 4.8,
    reviewCount: 295,
    featuredRank: 5,
  },
  {
    id: 'oreo-cookies-cream',
    slug: 'dairy-milk-silk-oreo',
    name: 'Dairy Milk Silk Oreo',
    subtitle: 'Silk Milk & Cookie Bar',
    category: 'swirl',
    price: 3.99,
    cacaoPercent: 32,
    origin: 'Cadbury · Oreo Edition',
    roastProfile: 'Dark cocoa biscuit · Vanilla creme',
    badge: 'SALE',
    isVegan: false,
    description:
      'Smooth Cadbury milk chocolate wrapped around a whipped vanilla creme layer packed with crunchy dark Oreo cocoa biscuit pieces.',
    story:
      'Generous dark cookie chunks add contrast inside every square, balancing cool sweet cream with toasted cocoa crunch.',
    flavours: ['Dark cookie', 'Vanilla creme', 'Milk chocolate'],
    ingredients: [
      'Milk chocolate',
      'Vanilla flavoured creme',
      'Crushed cocoa biscuits',
      'Sugar',
      'Whole milk powder',
      'Cocoa butter',
    ],
    allergens: 'Contains wheat, milk, and soy.',
    nutrition: {
      servingSize: '42g (4 squares)',
      calories: 226,
      totalFat: '13g',
      sugar: '23g',
      protein: '2.5g',
      cacaoButter: '26%',
    },
    backdropTone: '#f4f3ef',
    accentHex: '#1b478e',
    foilHex: '#c2cedf',
    rating: 4.7,
    reviewCount: 342,
    featuredRank: 6,
  },
];

export const ORIGIN_MARKERS = [
  {
    id: 'cacao-pods',
    label: 'Cacao Pods',
    origin: 'Piura Valley, Peru',
    detail: 'Sun-ripened heirloom pods harvested by hand twice a season and fermented in cedar crates for 6 days.',
    metric: '1,240m elevation',
    x: '14%',
    y: '46%',
  },
  {
    id: 'caramel-river',
    label: 'Copper Caramel',
    origin: 'Confection Kettle',
    detail: 'Cultured butter, raw cane sugar, and honey simmered gently until smooth amber ribbons form.',
    metric: '42 min simmer',
    x: '38%',
    y: '72%',
  },
  {
    id: 'hazelnuts',
    label: 'Toasted Nuts',
    origin: 'Piedmont & Bronte',
    detail: 'Dry-roasted hazelnuts and almonds cooled on marble slabs before folding into warm chocolate.',
    metric: '28% nut inclusion',
    x: '61%',
    y: '34%',
  },
  {
    id: 'stone-mill',
    label: 'Stone Milling',
    origin: 'Crumb & Foil Atelier',
    detail: 'Granite melangers grind nibs, butter, and sugar for up to 48 hours for silk-smooth snap.',
    metric: '48 hrs conching',
    x: '83%',
    y: '68%',
  },
];

export const DELIVERY_SPEEDS = [
  { value: 'standard', label: 'Standard (3–5 days) · $4.95', price: 4.95, days: 4 },
  { value: 'chilled', label: 'Chilled Express · $7.50', price: 7.5, days: 2 },
  { value: 'courier', label: 'Same-Day Courier · $14.00', price: 14, days: 1 },
];

export const COUNTRIES = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'FR', label: 'France' },
  { value: 'JP', label: 'Japan' },
];

export const CRAFT_FAQS = [
  {
    id: 'shipping',
    question: 'How do you keep chocolate from melting in transit?',
    answer:
      'Every order packs in biodegradable insulated liners with a chilled gel pack during warm weather. Chilled express orders ship without weekend warehouse holds so bars arrive crisp.',
  },
  {
    id: 'storage',
    question: 'How should I store chocolate bars at home?',
    answer:
      'Keep sealed or folded bars inside a cool, dry cupboard between 16°C and 20°C (60–68°F). Avoid direct sunlight and refrigeration to preserve the smooth gloss and snap.',
  },
  {
    id: 'gifts',
    question: 'Can I include gift wrapping or a card note?',
    answer:
      'Yes. Inside your bag or checkout, toggle optional gift wrapping and a handwritten card note before choosing your shipping speed.',
  },
  {
    id: 'vegan',
    question: 'Which options are plant-based?',
    answer:
      'Lindt Extra Creamy dark chocolate is crafted without dairy ingredients. Use the Vegan filter above to view plant-based bars quickly.',
  },
];

export const TASTING_MARQUEE_ITEMS = [
  'Crisp wafer',
  'Smooth milk chocolate',
  '70% dark cocoa',
  'Roasted hazelnuts',
  'Honey & almond nougat',
  'Cookies & cream',
];
