import test from 'node:test';
import assert from 'node:assert/strict';
import { CHOCOLATE_PRODUCTS } from '../data/products';
import {
  calculateCartTotals,
  filterAndSortProducts,
  getEstimatedDeliveryWindow,
  getUnitPrice,
  validateCheckoutForm,
} from './shopLogic';

test('filterAndSortProducts filters by category, cacao intensity, and query', () => {
  const vegan = filterAndSortProducts(CHOCOLATE_PRODUCTS, {
    category: 'vegan',
    sort: 'featured',
  });
  assert.equal(vegan.length, 1);
  assert.equal(vegan[0].id, 'lindt-excellence-70');

  const highCacao = filterAndSortProducts(CHOCOLATE_PRODUCTS, {
    category: 'all',
    minCacao: 50,
    sort: 'cacao-desc',
  });
  assert.equal(highCacao.length, 2);
  assert.deepEqual(
    highCacao.map((p) => p.id).sort(),
    ['kitkat-dark', 'lindt-excellence-70']
  );

  const byIngredient = filterAndSortProducts(CHOCOLATE_PRODUCTS, {
    category: 'all',
    query: 'honey',
    sort: 'featured',
  });
  assert.equal(byIngredient.length, 1);
  assert.equal(byIngredient[0].id, 'toblerone-swiss');
});

test('filterAndSortProducts sorts by price ascending and descending', () => {
  const asc = filterAndSortProducts(CHOCOLATE_PRODUCTS, {
    category: 'all',
    sort: 'price-asc',
  });
  assert.equal(asc[0].id, 'kitkat-dark');
  assert.ok(asc[0].price <= asc[asc.length - 1].price);

  const desc = filterAndSortProducts(CHOCOLATE_PRODUCTS, {
    category: 'all',
    sort: 'price-desc',
  });
  assert.equal(desc[0].id, 'ferrero-rocher');
  assert.ok(desc[0].price >= desc[desc.length - 1].price);
});

test('calculateCartTotals computes subtotal, gift fees, remaining shipping, and free shipping', () => {
  const singlePrice = getUnitPrice(CHOCOLATE_PRODUCTS[0], 'single-85');
  assert.equal(singlePrice, 2.99);

  const totals = calculateCartTotals(
    [{ key: 'ferrero-rocher:single-85', productId: 'ferrero-rocher', variantId: 'single-85', quantity: 2 }],
    CHOCOLATE_PRODUCTS,
    { giftWrap: true, handwrittenCard: true, ecoIcePack: false, deliverySpeed: 'chilled' }
  );

  assert.equal(totals.itemCount, 2);
  assert.equal(totals.subtotal, 25.98);
  assert.equal(totals.giftWrapFee, 4);
  assert.equal(totals.handwrittenCardFee, 2);
  assert.equal(totals.shippingFee, 7.5);
  assert.equal(totals.remainingForFreeShipping, 9.02);
  assert.equal(totals.total, 39.48);

  const underThreshold = calculateCartTotals(
    [{ key: 'kitkat-dark:single-85', productId: 'kitkat-dark', variantId: 'single-85', quantity: 2 }],
    CHOCOLATE_PRODUCTS,
    { giftWrap: false, handwrittenCard: false, ecoIcePack: false, deliverySpeed: 'standard' }
  );
  assert.equal(underThreshold.freeShippingEligible, false);
  assert.equal(underThreshold.shippingFee, 4.95);

  const overThreshold = calculateCartTotals(
    [{ key: 'ferrero-rocher:single-85', productId: 'ferrero-rocher', variantId: 'single-85', quantity: 3 }],
    CHOCOLATE_PRODUCTS,
    { giftWrap: false, handwrittenCard: false, ecoIcePack: false, deliverySpeed: 'standard' }
  );
  assert.equal(overThreshold.freeShippingEligible, true);
  assert.equal(overThreshold.remainingForFreeShipping, 0);
  assert.equal(overThreshold.shippingFee, 0);
});

test('getEstimatedDeliveryWindow formats business-day delivery windows', () => {
  const ref = new Date(2027, 0, 4); // Monday Jan 4, 2027
  const overnight = getEstimatedDeliveryWindow('overnight', ref);
  assert.equal(overnight, 'Tue, Jan 5');
  const standard = getEstimatedDeliveryWindow('standard', ref);
  assert.equal(standard, 'Thu, Jan 7 – Mon, Jan 11');
});

test('validateCheckoutForm validates required shipping fields without delivery date', () => {
  const errors = validateCheckoutForm({
    fullName: '',
    email: 'not-an-email',
    address: '12',
    city: '',
    postalCode: '',
    country: 'US',
    deliverySpeed: 'standard',
    giftNote: '',
    acknowledged: false,
  });

  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.address);
  assert.ok(errors.city);
  assert.ok(errors.postalCode);
  assert.ok(errors.acknowledged);

  const valid = validateCheckoutForm({
    fullName: 'Clara Bennett',
    email: 'clara@example.com',
    address: '42 Cocoa Lane',
    city: 'Portland',
    postalCode: '97205',
    country: 'US',
    deliverySpeed: 'standard',
    giftNote: 'Happy birthday!',
    acknowledged: true,
  });
  assert.equal(Object.keys(valid).length, 0);
});
