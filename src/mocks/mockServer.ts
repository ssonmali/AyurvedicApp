import {AppError} from '@core/errors/AppError';
import {createLogger} from '@core/logging/logger';
import type {Doctor, DoctorFilters, Slot} from '@features/consultation/types';
import type {Product, ProductFilters} from '@features/shop/types';
import type {HealthRecord, RecordFilters} from '@features/records/types';
import {
  generateDoctors,
  generateHealthRecords,
  generateProducts,
  generateSlots,
} from './generators';
import {createRandom} from './random';

const log = createLogger('mock-server');

const PAGE_SIZE = 30;

/** Fault-injection knobs — flipped from the dev menu to exercise error paths. */
export const chaos = {
  latencyMs: [80, 320] as readonly [number, number],
  failureRate: 0.05,
  timeoutRate: 0.02,
  emptyResponseRate: 0.01,
  enabled: true,
};

const random = createRandom(42);

const delay = (): Promise<void> => {
  const [min, max] = chaos.latencyMs;
  return new Promise(resolve => setTimeout(resolve, min + random() * (max - min)));
};

/**
 * Injects the failure modes the brief calls out — slow network, timeouts,
 * random failures, empty responses — so reliability handling is exercised in
 * development rather than discovered in production.
 */
const maybeFail = (endpoint: string): void => {
  if (!chaos.enabled) {
    return;
  }
  const roll = random();
  if (roll < chaos.timeoutRate) {
    throw new AppError({kind: 'timeout', message: `${endpoint} timed out`, context: {endpoint}});
  }
  if (roll < chaos.timeoutRate + chaos.failureRate) {
    throw new AppError({
      kind: 'server',
      message: `${endpoint} failed`,
      status: 503,
      context: {endpoint},
    });
  }
};

const shouldReturnEmpty = (): boolean => chaos.enabled && random() < chaos.emptyResponseRate;

// Datasets are generated once, on first access, and shared by every query.
let doctors: Doctor[] | null = null;
let products: Product[] | null = null;
let records: HealthRecord[] | null = null;

const getDoctors = (): Doctor[] => (doctors ??= generateDoctors());
const getProducts = (): Product[] => (products ??= generateProducts());
const getRecords = (): HealthRecord[] => (records ??= generateHealthRecords());

interface Page<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly total: number;
}

/** Cursor is the offset — cheap and stable for a static in-memory dataset. */
const paginate = <T>(items: readonly T[], cursor: string | null): Page<T> => {
  const offset = cursor ? Number.parseInt(cursor, 10) : 0;
  const slice = items.slice(offset, offset + PAGE_SIZE);
  const next = offset + PAGE_SIZE;
  return {
    items: slice,
    nextCursor: next < items.length ? String(next) : null,
    total: items.length,
  };
};

export const mockDoctorApi = {
  async list(filters: DoctorFilters, cursor: string | null): Promise<Page<Doctor>> {
    await delay();
    maybeFail('doctors.list');
    if (shouldReturnEmpty()) {
      log.warn('Injected empty response', {endpoint: 'doctors.list'});
      return {items: [], nextCursor: null, total: 0};
    }

    const needle = filters.query.trim().toLowerCase();
    let result = getDoctors();

    if (needle) {
      result = result.filter(doctor => doctor.searchIndex.includes(needle));
    }
    if (filters.specializations.length > 0) {
      result = result.filter(doctor =>
        doctor.specializations.some(s => filters.specializations.includes(s)),
      );
    }
    if (filters.modes.length > 0) {
      result = result.filter(doctor => doctor.modes.some(m => filters.modes.includes(m)));
    }
    if (filters.minRating > 0) {
      result = result.filter(doctor => doctor.rating >= filters.minRating);
    }
    if (filters.maxFee != null) {
      const cap = filters.maxFee;
      result = result.filter(doctor => doctor.consultationFee <= cap);
    }

    const sorters: Record<DoctorFilters['sortBy'], (a: Doctor, b: Doctor) => number> = {
      rating: (a, b) => b.rating - a.rating,
      experience: (a, b) => b.experienceYears - a.experienceYears,
      'fee-asc': (a, b) => a.consultationFee - b.consultationFee,
    };
    result = result.slice().sort(sorters[filters.sortBy]);

    return paginate(result, cursor);
  },

  async detail(id: string): Promise<Doctor> {
    await delay();
    maybeFail('doctors.detail');
    const doctor = getDoctors().find(d => d.id === id);
    if (!doctor) {
      throw new AppError({kind: 'client', message: 'Doctor not found', status: 404});
    }
    return doctor;
  },

  async slots(doctorId: string, date: string): Promise<readonly Slot[]> {
    await delay();
    maybeFail('doctors.slots');
    return generateSlots(doctorId, date);
  },

  async confirmBooking(input: {readonly slotId: string; readonly idempotencyKey: string}) {
    await delay();
    maybeFail('bookings.create');
    log.info('Mock booking confirmed', {slotId: input.slotId});
  },
};

export const mockProductApi = {
  async list(filters: ProductFilters, cursor: string | null): Promise<Page<Product>> {
    await delay();
    maybeFail('products.list');

    const needle = filters.query.trim().toLowerCase();
    let result = getProducts();

    if (needle) {
      result = result.filter(product => product.searchIndex.includes(needle));
    }
    if (filters.categories.length > 0) {
      result = result.filter(product => filters.categories.includes(product.category));
    }
    if (filters.brands.length > 0) {
      result = result.filter(product => filters.brands.includes(product.brand));
    }
    if (filters.concerns.length > 0) {
      result = result.filter(product =>
        product.concerns.some(c => filters.concerns.includes(c)),
      );
    }
    if (filters.priceRange) {
      const [min, max] = filters.priceRange;
      result = result.filter(product => product.price >= min && product.price <= max);
    }
    if (filters.inStockOnly) {
      result = result.filter(product => product.inStock);
    }
    if (filters.minRating > 0) {
      result = result.filter(product => product.rating >= filters.minRating);
    }

    const sorters: Record<ProductFilters['sortBy'], ((a: Product, b: Product) => number) | null> = {
      relevance: null,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      discount: (a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp,
    };
    const sorter = sorters[filters.sortBy];
    if (sorter) {
      result = result.slice().sort(sorter);
    }

    return paginate(result, cursor);
  },

  async detail(id: string): Promise<Product> {
    await delay();
    maybeFail('products.detail');
    const product = getProducts().find(p => p.id === id);
    if (!product) {
      throw new AppError({kind: 'client', message: 'Product not found', status: 404});
    }
    return product;
  },
};

export const mockRecordApi = {
  async list(filters: RecordFilters, cursor: string | null): Promise<Page<HealthRecord>> {
    await delay();
    maybeFail('records.list');

    const needle = filters.query.trim().toLowerCase();
    let result = getRecords();

    if (needle) {
      result = result.filter(record => record.searchIndex.includes(needle));
    }
    if (filters.types.length > 0) {
      result = result.filter(record => filters.types.includes(record.type));
    }
    if (filters.tags.length > 0) {
      result = result.filter(record => record.tags.some(tag => filters.tags.includes(tag)));
    }
    if (filters.from) {
      result = result.filter(record => record.occurredAt >= filters.from!);
    }
    if (filters.to) {
      result = result.filter(record => record.occurredAt <= filters.to!);
    }

    result = result
      .slice()
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

    return paginate(result, cursor);
  },

  async detail(id: string): Promise<HealthRecord> {
    await delay();
    maybeFail('records.detail');
    const record = getRecords().find(r => r.id === id);
    if (!record) {
      throw new AppError({kind: 'client', message: 'Record not found', status: 404});
    }
    return record;
  },
};
