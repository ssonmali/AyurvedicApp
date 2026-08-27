import {useMemo, useReducer} from 'react';
import {DEFAULT_RECORD_FILTERS, type RecordFilters, type RecordType} from '../types';

type Action =
  | {type: 'set-query'; query: string}
  | {type: 'toggle-type'; value: RecordType}
  | {type: 'toggle-tag'; value: string}
  | {type: 'set-range'; from: string | null; to: string | null}
  | {type: 'set-group-by'; value: RecordFilters['groupBy']}
  | {type: 'reset'};

const toggle = <T>(list: readonly T[], value: T): readonly T[] =>
  list.includes(value) ? list.filter(item => item !== value) : [...list, value];

const reducer = (state: RecordFilters, action: Action): RecordFilters => {
  switch (action.type) {
    case 'set-query':
      return {...state, query: action.query};
    case 'toggle-type':
      return {...state, types: toggle(state.types, action.value)};
    case 'toggle-tag':
      return {...state, tags: toggle(state.tags, action.value)};
    case 'set-range':
      return {...state, from: action.from, to: action.to};
    case 'set-group-by':
      return {...state, groupBy: action.value};
    case 'reset':
      // Grouping is a view preference, not a filter — it survives a reset.
      return {...DEFAULT_RECORD_FILTERS, query: state.query, groupBy: state.groupBy};
  }
};

export const useRecordFilters = () => {
  const [filters, dispatch] = useReducer(reducer, DEFAULT_RECORD_FILTERS);

  const actions = useMemo(
    () => ({
      setQuery: (query: string) => dispatch({type: 'set-query', query}),
      toggleType: (value: RecordType) => dispatch({type: 'toggle-type', value}),
      toggleTag: (value: string) => dispatch({type: 'toggle-tag', value}),
      setRange: (from: string | null, to: string | null) =>
        dispatch({type: 'set-range', from, to}),
      setGroupBy: (value: RecordFilters['groupBy']) =>
        dispatch({type: 'set-group-by', value}),
      reset: () => dispatch({type: 'reset'}),
    }),
    [],
  );

  const activeCount = useMemo(
    () =>
      filters.types.length +
      filters.tags.length +
      (filters.from != null || filters.to != null ? 1 : 0),
    [filters.types, filters.tags, filters.from, filters.to],
  );

  return {filters, actions, activeCount};
};
