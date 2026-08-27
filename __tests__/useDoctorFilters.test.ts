import {act, renderHook} from '@testing-library/react-native';
import {useDoctorFilters} from '@features/consultation/hooks/useDoctorFilters';

describe('useDoctorFilters', () => {
  it('starts with no active filters', () => {
    const {result} = renderHook(() => useDoctorFilters());
    expect(result.current.activeCount).toBe(0);
    expect(result.current.filters.sortBy).toBe('rating');
  });

  it('toggles a speciality on and back off', () => {
    const {result} = renderHook(() => useDoctorFilters());

    act(() => result.current.actions.toggleSpecialization('panchakarma'));
    expect(result.current.filters.specializations).toEqual(['panchakarma']);
    expect(result.current.activeCount).toBe(1);

    act(() => result.current.actions.toggleSpecialization('panchakarma'));
    expect(result.current.filters.specializations).toEqual([]);
    expect(result.current.activeCount).toBe(0);
  });

  it('accumulates multiple independent filters in the count', () => {
    const {result} = renderHook(() => useDoctorFilters());

    act(() => {
      result.current.actions.toggleSpecialization('dermatology');
      result.current.actions.toggleMode('video');
      result.current.actions.setMinRating(4.5);
      result.current.actions.setMaxFee(1000);
    });

    expect(result.current.activeCount).toBe(4);
  });

  it('does not count sort or query as active filters', () => {
    const {result} = renderHook(() => useDoctorFilters());

    act(() => {
      result.current.actions.setSort('fee-asc');
      result.current.actions.setQuery('nair');
    });

    expect(result.current.activeCount).toBe(0);
    expect(result.current.filters.sortBy).toBe('fee-asc');
  });

  it('keeps the search query when filters are reset', () => {
    const {result} = renderHook(() => useDoctorFilters());

    act(() => {
      result.current.actions.setQuery('panchakarma');
      result.current.actions.toggleMode('in-clinic');
    });
    act(() => result.current.actions.reset());

    expect(result.current.filters.query).toBe('panchakarma');
    expect(result.current.filters.modes).toEqual([]);
  });

  it('keeps the action object identity stable across renders', () => {
    const {result, rerender} = renderHook(() => useDoctorFilters());
    const first = result.current.actions;
    rerender({});
    expect(result.current.actions).toBe(first);
  });
});
