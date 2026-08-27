import {useMemo} from 'react';
import {useShallow} from 'zustand/react/shallow';
import {computeCartTotals, useCartStore} from '../store/cartStore';
import type {CartLine, CartTotals} from '../types';

/**
 * Read-side hook for the cart. Totals are derived here rather than stored, and
 * `useShallow` keeps a component from re-rendering when an unrelated line moves.
 */
export const useCart = (): {
  lines: readonly CartLine[];
  totals: CartTotals;
  isEmpty: boolean;
} => {
  const lines = useCartStore(useShallow(state => state.lines));
  const totals = useMemo(() => computeCartTotals(lines), [lines]);
  return {lines, totals, isEmpty: lines.length === 0};
};
