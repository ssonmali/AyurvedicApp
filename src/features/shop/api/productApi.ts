import {z} from 'zod';
import {httpClient} from '@core/api/httpClient';
import {parseResponse} from '@core/api/schema';
import {env} from '@core/config/env';
import {mockProductApi} from '@mocks/mockServer';
import {type Product, type ProductFilters, productSchema} from '../types';

export interface Page<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly total: number;
}

const productPageSchema = z.object({
  items: z.array(productSchema),
  nextCursor: z.string().nullable(),
  total: z.number(),
});

export const productApi = {
  async list(filters: ProductFilters, cursor: string | null): Promise<Page<Product>> {
    if (env.enableMockServer) {
      return mockProductApi.list(filters, cursor);
    }
    const data = await httpClient.get<unknown>('/products', {
      query: {cursor: cursor ?? undefined, q: filters.query, sort: filters.sortBy},
    });
    return parseResponse(productPageSchema, data, 'products.list');
  },

  async detail(id: string): Promise<Product> {
    if (env.enableMockServer) {
      return mockProductApi.detail(id);
    }
    const data = await httpClient.get<unknown>(`/products/${id}`);
    return parseResponse(productSchema, data, 'products.detail');
  },
};

/** Order submission. Idempotency-keyed so a replayed queue task cannot
 *  create a duplicate order. */
export const orderApi = {
  async create(input: {
    readonly orderId: string;
    readonly idempotencyKey: string;
  }): Promise<void> {
    if (env.enableMockServer) {
      await new Promise(resolve => setTimeout(resolve, 150));
      return;
    }
    await httpClient.post('/orders', input, {
      headers: {'Idempotency-Key': input.idempotencyKey},
    });
  },
};
