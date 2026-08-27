import {buildTimelineRows} from '@features/records/hooks/useTimeline';
import type {HealthRecord} from '@features/records/types';

const record = (id: string, occurredAt: string): HealthRecord => ({
  id,
  type: 'lab-report',
  title: `Report ${id}`,
  summary: '',
  occurredAt,
  practitioner: null,
  tags: [],
  attachments: [],
  searchIndex: '',
});

describe('buildTimelineRows', () => {
  it('returns nothing for an empty dataset', () => {
    expect(buildTimelineRows([], 'month').rows).toEqual([]);
  });

  it('groups by month, newest first, with one header per group', () => {
    const {rows, stickyIndices} = buildTimelineRows(
      [
        record('a', '2026-03-04T10:00:00.000Z'),
        record('b', '2026-01-20T10:00:00.000Z'),
        record('c', '2026-03-19T10:00:00.000Z'),
      ],
      'month',
    );

    expect(rows.map(row => row.kind)).toEqual([
      'header',
      'record',
      'record',
      'header',
      'record',
    ]);
    expect(stickyIndices).toEqual([0, 3]);
    // Newest record leads its group.
    expect(rows[1]).toMatchObject({kind: 'record', id: 'c'});
  });

  it('counts the records under each header', () => {
    const {rows} = buildTimelineRows(
      [record('a', '2026-03-04T10:00:00.000Z'), record('b', '2026-03-19T10:00:00.000Z')],
      'month',
    );
    expect(rows[0]).toMatchObject({kind: 'header', count: 2});
  });

  it('collapses months into a single group when grouping by year', () => {
    const {rows} = buildTimelineRows(
      [record('a', '2026-03-04T10:00:00.000Z'), record('b', '2026-11-19T10:00:00.000Z')],
      'year',
    );
    expect(rows.filter(row => row.kind === 'header')).toHaveLength(1);
    expect(rows[0]).toMatchObject({label: '2026', count: 2});
  });
});
