import {z} from 'zod';

export const recordTypeSchema = z.enum([
  'lab-report',
  'prescription',
  'consultation',
  'vaccination',
  'allergy',
]);
export type RecordType = z.infer<typeof recordTypeSchema>;

export const attachmentSchema = z.object({
  id: z.string(),
  kind: z.enum(['image', 'pdf']),
  uri: z.string(),
  thumbnailUri: z.string().nullable(),
  sizeBytes: z.number().int().nonnegative(),
  name: z.string(),
});
export type Attachment = z.infer<typeof attachmentSchema>;

export const healthRecordSchema = z.object({
  id: z.string(),
  type: recordTypeSchema,
  title: z.string(),
  summary: z.string(),
  /** ISO 8601 — the timeline's sort and grouping key. */
  occurredAt: z.string(),
  practitioner: z.string().nullable(),
  tags: z.array(z.string()),
  attachments: z.array(attachmentSchema),
  searchIndex: z.string(),
});
export type HealthRecord = z.infer<typeof healthRecordSchema>;

export interface RecordFilters {
  readonly query: string;
  readonly types: readonly RecordType[];
  readonly tags: readonly string[];
  readonly from: string | null;
  readonly to: string | null;
  readonly groupBy: 'month' | 'year';
}

export const DEFAULT_RECORD_FILTERS: RecordFilters = {
  query: '',
  types: [],
  tags: [],
  from: null,
  to: null,
  groupBy: 'month',
};

/** Flattened timeline row — headers and records share one virtualized list. */
export type TimelineRow =
  | {readonly kind: 'header'; readonly id: string; readonly label: string; readonly count: number}
  | {readonly kind: 'record'; readonly id: string; readonly record: HealthRecord};
