import {httpClient} from '@core/api/httpClient';
import {parseResponse} from '@core/api/schema';
import {env} from '@core/config/env';
import {mockDoctorApi} from '@mocks/mockServer';
import {type Doctor, type DoctorFilters, type Slot, doctorSchema, slotSchema} from '../types';
import {z} from 'zod';

export interface Page<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly total: number;
}

const doctorPageSchema = z.object({
  items: z.array(doctorSchema),
  nextCursor: z.string().nullable(),
  total: z.number(),
});

/**
 * Feature-level API module. Screens depend on this, never on `httpClient`
 * directly — which is what lets the mock server stand in without touching a
 * single call site.
 */
export const doctorApi = {
  async list(filters: DoctorFilters, cursor: string | null): Promise<Page<Doctor>> {
    if (env.enableMockServer) {
      return mockDoctorApi.list(filters, cursor);
    }
    const data = await httpClient.get<unknown>('/doctors', {
      query: {cursor: cursor ?? undefined, q: filters.query, sort: filters.sortBy},
    });
    return parseResponse(doctorPageSchema, data, 'doctors.list');
  },

  async detail(id: string): Promise<Doctor> {
    if (env.enableMockServer) {
      return mockDoctorApi.detail(id);
    }
    const data = await httpClient.get<unknown>(`/doctors/${id}`);
    return parseResponse(doctorSchema, data, 'doctors.detail');
  },

  async slots(doctorId: string, date: string): Promise<readonly Slot[]> {
    if (env.enableMockServer) {
      return mockDoctorApi.slots(doctorId, date);
    }
    const data = await httpClient.get<unknown>(`/doctors/${doctorId}/slots`, {query: {date}});
    return parseResponse(z.array(slotSchema), data, 'doctors.slots');
  },

  async confirmBooking(input: {
    readonly slotId: string;
    readonly doctorId: string;
    readonly idempotencyKey: string;
  }): Promise<void> {
    if (env.enableMockServer) {
      return mockDoctorApi.confirmBooking(input);
    }
    await httpClient.post('/bookings', input, {
      headers: {'Idempotency-Key': input.idempotencyKey},
    });
  },
};
