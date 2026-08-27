import {z} from 'zod';
import {httpClient} from '@core/api/httpClient';
import {parseResponse} from '@core/api/schema';
import {env} from '@core/config/env';
import {mockRecordApi} from '@mocks/mockServer';
import {type HealthRecord, type RecordFilters, healthRecordSchema} from '../types';

export interface Page<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly total: number;
}

const recordPageSchema = z.object({
  items: z.array(healthRecordSchema),
  nextCursor: z.string().nullable(),
  total: z.number(),
});

export const recordApi = {
  async list(filters: RecordFilters, cursor: string | null): Promise<Page<HealthRecord>> {
    if (env.enableMockServer) {
      return mockRecordApi.list(filters, cursor);
    }
    const data = await httpClient.get<unknown>('/health-records', {
      query: {cursor: cursor ?? undefined, q: filters.query},
    });
    return parseResponse(recordPageSchema, data, 'records.list');
  },

  async detail(id: string): Promise<HealthRecord> {
    if (env.enableMockServer) {
      return mockRecordApi.detail(id);
    }
    const data = await httpClient.get<unknown>(`/health-records/${id}`);
    return parseResponse(healthRecordSchema, data, 'records.detail');
  },
};
