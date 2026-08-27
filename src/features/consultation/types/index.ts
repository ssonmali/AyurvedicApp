import {z} from 'zod';

export const specializationSchema = z.enum([
  'panchakarma',
  'general',
  'dermatology',
  'gynaecology',
  'paediatrics',
  'orthopaedics',
  'mental-health',
]);
export type Specialization = z.infer<typeof specializationSchema>;

export const consultationModeSchema = z.enum(['video', 'audio', 'in-clinic']);
export type ConsultationMode = z.infer<typeof consultationModeSchema>;

export const doctorSchema = z.object({
  id: z.string(),
  name: z.string(),
  specializations: z.array(specializationSchema).min(1),
  experienceYears: z.number().int().nonnegative(),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  consultationFee: z.number().nonnegative(),
  languages: z.array(z.string()),
  modes: z.array(consultationModeSchema),
  city: z.string(),
  avatarUrl: z.string().nullable(),
  /** Precomputed lowercase haystack — keeps client-side search allocation-free. */
  searchIndex: z.string(),
});
export type Doctor = z.infer<typeof doctorSchema>;

export const slotSchema = z.object({
  id: z.string(),
  doctorId: z.string(),
  startsAt: z.string(), // ISO 8601
  endsAt: z.string(),
  mode: consultationModeSchema,
  isBooked: z.boolean(),
});
export type Slot = z.infer<typeof slotSchema>;

export type BookingStatus = 'pending-sync' | 'confirmed' | 'cancelled' | 'failed';

export const bookingSchema = z.object({
  id: z.string(),
  doctorId: z.string(),
  doctorName: z.string(),
  slotId: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  mode: consultationModeSchema,
  status: z.custom<BookingStatus>(),
  createdAt: z.number(),
});
export type Booking = z.infer<typeof bookingSchema>;

export interface DoctorFilters {
  readonly query: string;
  readonly specializations: readonly Specialization[];
  readonly modes: readonly ConsultationMode[];
  readonly minRating: number;
  readonly maxFee: number | null;
  readonly sortBy: 'rating' | 'experience' | 'fee-asc';
}

export const DEFAULT_DOCTOR_FILTERS: DoctorFilters = {
  query: '',
  specializations: [],
  modes: [],
  minRating: 0,
  maxFee: null,
  sortBy: 'rating',
};
