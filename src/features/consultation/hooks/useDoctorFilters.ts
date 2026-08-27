import {useCallback, useMemo, useReducer} from 'react';
import {
  DEFAULT_DOCTOR_FILTERS,
  type ConsultationMode,
  type DoctorFilters,
  type Specialization,
} from '../types';

type Action =
  | {type: 'set-query'; query: string}
  | {type: 'toggle-specialization'; value: Specialization}
  | {type: 'toggle-mode'; value: ConsultationMode}
  | {type: 'set-min-rating'; value: number}
  | {type: 'set-max-fee'; value: number | null}
  | {type: 'set-sort'; value: DoctorFilters['sortBy']}
  | {type: 'reset'};

const toggle = <T>(list: readonly T[], value: T): readonly T[] =>
  list.includes(value) ? list.filter(item => item !== value) : [...list, value];

const reducer = (state: DoctorFilters, action: Action): DoctorFilters => {
  switch (action.type) {
    case 'set-query':
      return {...state, query: action.query};
    case 'toggle-specialization':
      return {...state, specializations: toggle(state.specializations, action.value)};
    case 'toggle-mode':
      return {...state, modes: toggle(state.modes, action.value)};
    case 'set-min-rating':
      return {...state, minRating: action.value};
    case 'set-max-fee':
      return {...state, maxFee: action.value};
    case 'set-sort':
      return {...state, sortBy: action.value};
    case 'reset':
      // Keep the query: resetting filters should not wipe what the user typed.
      return {...DEFAULT_DOCTOR_FILTERS, query: state.query};
  }
};

/**
 * Filter state as a reducer rather than six `useState`s: every transition is
 * one dispatch, so the object identity changes exactly once per user action —
 * which matters because this object is a React Query cache key.
 */
export const useDoctorFilters = () => {
  const [filters, dispatch] = useReducer(reducer, DEFAULT_DOCTOR_FILTERS);

  const actions = useMemo(
    () => ({
      setQuery: (query: string) => dispatch({type: 'set-query', query}),
      toggleSpecialization: (value: Specialization) =>
        dispatch({type: 'toggle-specialization', value}),
      toggleMode: (value: ConsultationMode) => dispatch({type: 'toggle-mode', value}),
      setMinRating: (value: number) => dispatch({type: 'set-min-rating', value}),
      setMaxFee: (value: number | null) => dispatch({type: 'set-max-fee', value}),
      setSort: (value: DoctorFilters['sortBy']) => dispatch({type: 'set-sort', value}),
      reset: () => dispatch({type: 'reset'}),
    }),
    [],
  );

  /** Drives the "Filters (2)" badge without recomputing on every render. */
  const activeCount = useMemo(
    () =>
      filters.specializations.length +
      filters.modes.length +
      (filters.minRating > 0 ? 1 : 0) +
      (filters.maxFee != null ? 1 : 0),
    [filters.specializations, filters.modes, filters.minRating, filters.maxFee],
  );

  const isDefault = useCallback(() => activeCount === 0, [activeCount]);

  return {filters, actions, activeCount, isDefault};
};
