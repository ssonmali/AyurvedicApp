import type {Doctor, Slot, Specialization} from '@features/consultation/types';
import type {Product, ProductCategory} from '@features/shop/types';
import type {HealthRecord, RecordType} from '@features/records/types';
import {createRandom, floatBetween, intBetween, pick, pickMany, type Random} from './random';

export const DATASET_SIZE = {
  doctors: 5_000,
  products: 20_000,
  records: 10_000,
} as const;

const SPECIALIZATIONS: readonly Specialization[] = [
  'panchakarma',
  'general',
  'dermatology',
  'gynaecology',
  'paediatrics',
  'orthopaedics',
  'mental-health',
];
const CITIES = ['Pune', 'Mumbai', 'Bengaluru', 'Jaipur', 'Kochi', 'Indore', 'Delhi'] as const;
const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Malayalam', 'Gujarati'] as const;
const FIRST_NAMES = ['Aarav', 'Meera', 'Rohan', 'Kavya', 'Ishaan', 'Ananya', 'Vikram', 'Divya'] as const;
const LAST_NAMES = ['Sharma', 'Iyer', 'Nair', 'Patel', 'Reddy', 'Joshi', 'Desai', 'Rao'] as const;

const CATEGORIES: readonly ProductCategory[] = [
  'churna',
  'oils',
  'tablets',
  'juices',
  'skincare',
  'haircare',
  'supplements',
];
const BRANDS = ['Amrutam', 'Kerala Ayurveda', 'Vedic Roots', 'Himalaya', 'Baidyanath'] as const;
const HERBS = ['Ashwagandha', 'Triphala', 'Brahmi', 'Neem', 'Tulsi', 'Shatavari', 'Amla'] as const;
const CONCERNS = ['stress', 'digestion', 'immunity', 'sleep', 'skin', 'hair-fall', 'joints'] as const;

const RECORD_TYPES: readonly RecordType[] = [
  'lab-report',
  'prescription',
  'consultation',
  'vaccination',
  'allergy',
];

/**
 * Generation is lazy and chunked by the mock server, so the full dataset is
 * only ever materialised once and reused across queries.
 */
export const generateDoctors = (count = DATASET_SIZE.doctors, seed = 1): Doctor[] => {
  const random: Random = createRandom(seed);
  return Array.from({length: count}, (_, index) => {
    const name = `Dr. ${pick(random, FIRST_NAMES)} ${pick(random, LAST_NAMES)}`;
    const specializations = pickMany(random, SPECIALIZATIONS, intBetween(random, 1, 3));
    const city = pick(random, CITIES);
    return {
      id: `doc_${index}`,
      name,
      specializations,
      experienceYears: intBetween(random, 1, 35),
      rating: floatBetween(random, 3.2, 5, 1),
      reviewCount: intBetween(random, 0, 2_400),
      consultationFee: intBetween(random, 2, 30) * 50,
      languages: pickMany(random, LANGUAGES, intBetween(random, 1, 3)),
      modes: pickMany(random, ['video', 'audio', 'in-clinic'] as const, intBetween(random, 1, 3)),
      city,
      avatarUrl: null,
      searchIndex: `${name} ${specializations.join(' ')} ${city}`.toLowerCase(),
    };
  });
};

export const generateSlots = (doctorId: string, date: string, seed = 7): Slot[] => {
  const random = createRandom(seed + doctorId.length);
  const day = new Date(date);
  return Array.from({length: 16}, (_, index) => {
    const start = new Date(day);
    start.setHours(9 + Math.floor(index / 2), (index % 2) * 30, 0, 0);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    return {
      id: `${doctorId}_slot_${index}`,
      doctorId,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      mode: pick(random, ['video', 'audio', 'in-clinic'] as const),
      isBooked: random() < 0.3,
    };
  });
};

export const generateProducts = (count = DATASET_SIZE.products, seed = 2): Product[] => {
  const random: Random = createRandom(seed);
  return Array.from({length: count}, (_, index) => {
    const herb = pick(random, HERBS);
    const category = pick(random, CATEGORIES);
    const brand = pick(random, BRANDS);
    const name = `${brand} ${herb} ${category}`;
    const mrp = intBetween(random, 4, 60) * 25;
    const concerns = pickMany(random, CONCERNS, intBetween(random, 1, 3));
    return {
      id: `prd_${index}`,
      name,
      brand,
      category,
      price: Math.round(mrp * floatBetween(random, 0.6, 1, 2)),
      mrp,
      rating: floatBetween(random, 3, 5, 1),
      reviewCount: intBetween(random, 0, 5_000),
      inStock: random() > 0.08,
      concerns,
      imageUrl: null,
      searchIndex: `${name} ${concerns.join(' ')}`.toLowerCase(),
    };
  });
};

export const generateHealthRecords = (count = DATASET_SIZE.records, seed = 3): HealthRecord[] => {
  const random: Random = createRandom(seed);
  const now = Date.now();
  return Array.from({length: count}, (_, index) => {
    const type = pick(random, RECORD_TYPES);
    const occurredAt = new Date(now - intBetween(random, 0, 3_650) * 86_400_000).toISOString();
    const practitioner = `Dr. ${pick(random, LAST_NAMES)}`;
    const tags = pickMany(random, CONCERNS, intBetween(random, 1, 3));
    const title = `${type.replace('-', ' ')} — ${pick(random, HERBS)}`;
    const attachmentCount = intBetween(random, 0, 2);
    return {
      id: `rec_${index}`,
      type,
      title,
      summary: `Recorded on ${occurredAt.slice(0, 10)} by ${practitioner}.`,
      occurredAt,
      practitioner,
      tags,
      attachments: Array.from({length: attachmentCount}, (__, a) => ({
        id: `rec_${index}_att_${a}`,
        kind: random() > 0.5 ? ('image' as const) : ('pdf' as const),
        uri: `file://mock/rec_${index}_${a}`,
        thumbnailUri: null,
        sizeBytes: intBetween(random, 20_000, 4_000_000),
        name: `attachment-${a}`,
      })),
      searchIndex: `${title} ${practitioner} ${tags.join(' ')}`.toLowerCase(),
    };
  });
};
