import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrIncrementCartItem,
  computeCartSummary,
  filterProducts,
  formatBRL,
  getCategories,
  getCategoryCounts,
  groupProductsByCategory,
  updateCartItemQuantity,
  validateProductDraft,
} from './catalogEngine';
import type { ProductItem } from '../types/catalog';

const SAMPLE_PRODUCTS: ProductItem[] = [
  {
    id: 'p1',
    name: 'Conjunto Infantil Menino Camiseta & Bermuda Sarja',
    category: 'Infantil Masculino',
    price: 49.9,
    originalPrice: 69.9,
    imageUrl: '/img/m1.jpg',
    description: 'Conjunto infantil masculino em algodão confortável.',
    sizes: ['2', '4', '6', '8'],
  },
  {
    id: 'p2',
    name: 'Vestido Infantil Menina Floral Manga Babado',
    category: 'Infantil Feminino',
    price: 44.9,
    imageUrl: '/img/f1.jpg',
    description: 'Vestido infantil feminino em algodão leve.',
    sizes: ['2', '4', '6', '8'],
  },
];

test('formatBRL formats currency in pt-BR style', () => {
  assert.equal(formatBRL(49.9).replace(/\s/g, ' '), 'R$ 49,90');
  assert.equal(formatBRL(30).replace(/\s/g, ' '), 'R$ 30,00');
});

test('filterProducts and groupProductsByCategory work accurately', () => {
  assert.equal(getCategories(SAMPLE_PRODUCTS).length, 2);
  assert.deepEqual(getCategoryCounts(SAMPLE_PRODUCTS), [
    { category: 'Infantil Masculino', count: 1 },
    { category: 'Infantil Feminino', count: 1 },
  ]);
  assert.equal(filterProducts(SAMPLE_PRODUCTS, 'sarja', 'Todos').length, 1);
  assert.equal(filterProducts(SAMPLE_PRODUCTS, '', 'Infantil Feminino').length, 1);

  const grouped = groupProductsByCategory(SAMPLE_PRODUCTS);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].category, 'Infantil Masculino');
  assert.equal(grouped[1].category, 'Infantil Feminino');
});

test('validateProductDraft catches missing fields and invalid pricing', () => {
  assert.equal(
    validateProductDraft({
      name: '',
      category: 'Infantil Feminino',
      price: 20,
      imageUrl: '',
      description: '',
    }).valid,
    false
  );
  assert.equal(
    validateProductDraft({
      name: 'Vestido Floral Infantil',
      category: 'Infantil Feminino',
      price: 50,
      originalPrice: 30,
      imageUrl: '',
      description: '',
    }).valid,
    false
  );
  assert.equal(
    validateProductDraft({
      name: 'Vestido Floral Infantil',
      category: 'Infantil Feminino',
      price: 50,
      originalPrice: 69.9,
      imageUrl: '',
      description: 'Modelo infantil exclusivo',
    }).valid,
    true
  );
});

test('cart helpers increment, update quantities, and check minimum order', () => {
  let cart = addOrIncrementCartItem([], SAMPLE_PRODUCTS[0], '4', 1);
  cart = addOrIncrementCartItem(cart, SAMPLE_PRODUCTS[0], '4', 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  const summary = computeCartSummary(cart, 30);
  assert.equal(summary.itemCount, 2);
  assert.equal(summary.meetsMinimum, true);

  cart = updateCartItemQuantity(cart, 'p1', '4', -2);
  assert.equal(cart.length, 0);
});
