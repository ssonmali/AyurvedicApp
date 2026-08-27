import {act, renderHook} from '@testing-library/react-native';
import {useRecordFilters} from '@features/records/hooks/useRecordFilters';

describe('useRecordFilters', () => {
  it('counts types, tags and a date range', () => {
    const {result} = renderHook(() => useRecordFilters());

    act(() => {
      result.current.actions.toggleType('lab-report');
      result.current.actions.toggleTag('sleep');
      result.current.actions.setRange('2025-01-01T00:00:00.000Z', null);
    });

    expect(result.current.activeCount).toBe(3);
  });

  it('does not count the grouping mode as a filter', () => {
    const {result} = renderHook(() => useRecordFilters());
    act(() => result.current.actions.setGroupBy('year'));
    expect(result.current.filters.groupBy).toBe('year');
    expect(result.current.activeCount).toBe(0);
  });

  it('keeps the grouping mode and query through a reset', () => {
    const {result} = renderHook(() => useRecordFilters());

    act(() => {
      result.current.actions.setGroupBy('year');
      result.current.actions.setQuery('vaccination');
      result.current.actions.toggleType('allergy');
    });
    act(() => result.current.actions.reset());

    // Grouping is a view preference, not a filter.
    expect(result.current.filters.groupBy).toBe('year');
    expect(result.current.filters.query).toBe('vaccination');
    expect(result.current.filters.types).toEqual([]);
  });

  it('toggles a tag off when applied twice', () => {
    const {result} = renderHook(() => useRecordFilters());
    act(() => result.current.actions.toggleTag('immunity'));
    act(() => result.current.actions.toggleTag('immunity'));
    expect(result.current.filters.tags).toEqual([]);
  });
});
