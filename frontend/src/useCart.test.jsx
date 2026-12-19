import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import useCart from './useCart';

const product = {
  id: 1, name: 'Testtröja', image: '/images/stickat.webp', price: 100,
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

it('adds items, updates quantities and subtotals, and never decreases below one', () => {
  const { result } = renderHook(useCart);
  act(() => result.current.add(product));
  act(() => result.current.add(product));
  expect(result.current.count).toBe(2);
  expect(result.current.subtotal).toBe(200);
  expect(result.current.items).toHaveLength(1);
  act(() => result.current.decrease(product.id));
  act(() => result.current.decrease(product.id));
  expect(result.current.count).toBe(1);
  expect(result.current.subtotal).toBe(100);
});

it('persists between mounts and removes empty carts from storage', () => {
  const first = renderHook(useCart);
  act(() => first.result.current.add(product));
  first.unmount();
  const second = renderHook(useCart);
  expect(second.result.current.items).toEqual([{ ...product, quantity: 1 }]);
  act(() => second.result.current.remove(product.id));
  expect(second.result.current.count).toBe(0);
  expect(localStorage.getItem('wearhaus.cart.v1')).toBeNull();
});

it('ignores malformed stored carts', () => {
  localStorage.setItem('wearhaus.cart.v1', '{invalid');
  const { result } = renderHook(useCart);
  expect(result.current.items).toEqual([]);
});
