import React, { createContext, useContext, useReducer, useCallback, useMemo, ReactNode } from 'react';
import { FilterCondition, FilterState, FieldConfig, Employee } from '@/types';
import { filterEmployees, generateFilterId } from '@/utils/filterUtils';
import { employees, fieldConfigs } from '@/data/employees';

// Action types
type FilterAction =
  | { type: 'ADD_CONDITION' }
  | { type: 'UPDATE_CONDITION'; payload: { id: string; updates: Partial<FilterCondition> } }
  | { type: 'REMOVE_CONDITION'; payload: string }
  | { type: 'CLEAR_ALL' }
  | { type: 'APPLY_FILTERS' }
  | { type: 'RESET_FILTERS' };

// Context value type
interface FilterContextValue {
  state: FilterState;
  fieldConfigs: FieldConfig[];
  allEmployees: Employee[];
  filteredEmployees: Employee[];
  addCondition: () => void;
  updateCondition: (id: string, updates: Partial<FilterCondition>) => void;
  removeCondition: (id: string) => void;
  clearAll: () => void;
  applyFilters: () => void;
  resetFilters: () => void;
}

// Initial state
const initialState: FilterState = {
  conditions: [],
  isApplied: false,
};

// Reducer function
const filterReducer = (state: FilterState, action: FilterAction): FilterState => {
  switch (action.type) {
    case 'ADD_CONDITION':
      const newCondition: FilterCondition = {
        id: generateFilterId(),
        field: '',
        operator: '',
        value: null,
        fieldType: 'text',
      };
      return {
        ...state,
        conditions: [...state.conditions, newCondition],
        isApplied: false,
      };

    case 'UPDATE_CONDITION':
      return {
        ...state,
        conditions: state.conditions.map(condition =>
          condition.id === action.payload.id
            ? { ...condition, ...action.payload.updates }
            : condition
        ),
        isApplied: false,
      };

    case 'REMOVE_CONDITION':
      return {
        ...state,
        conditions: state.conditions.filter(c => c.id !== action.payload),
        isApplied: false,
      };

    case 'CLEAR_ALL':
      return {
        ...state,
        conditions: [],
        isApplied: false,
      };

    case 'APPLY_FILTERS':
      return {
        ...state,
        isApplied: true,
      };

    case 'RESET_FILTERS':
      return initialState;

    default:
      return state;
  }
};

// Create context
const FilterContext = createContext<FilterContextValue | undefined>(undefined);

// Provider component
interface FilterProviderProps {
  children: ReactNode;
}

export const FilterProvider: React.FC<FilterProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(filterReducer, initialState);

  // Memoized actions
  const addCondition = useCallback(() => {
    dispatch({ type: 'ADD_CONDITION' });
  }, []);

  const updateCondition = useCallback((id: string, updates: Partial<FilterCondition>) => {
    dispatch({ type: 'UPDATE_CONDITION', payload: { id, updates } });
  }, []);

  const removeCondition = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_CONDITION', payload: id });
  }, []);

  const clearAll = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const applyFilters = useCallback(() => {
    dispatch({ type: 'APPLY_FILTERS' });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  // Memoized filtered employees
  const filteredEmployees = useMemo(() => {
    if (!state.isApplied || state.conditions.length === 0) {
      return employees;
    }
    
    // Only include valid conditions (those with field and operator selected)
    const validConditions = state.conditions.filter(
      c => c.field && c.operator && c.value !== null && c.value !== ''
    );
    
    if (validConditions.length === 0) {
      return employees;
    }
    
    return filterEmployees(employees, validConditions, fieldConfigs);
  }, [state.conditions, state.isApplied]);

  const value: FilterContextValue = useMemo(() => ({
    state,
    fieldConfigs,
    allEmployees: employees,
    filteredEmployees,
    addCondition,
    updateCondition,
    removeCondition,
    clearAll,
    applyFilters,
    resetFilters,
  }), [state, filteredEmployees, addCondition, updateCondition, removeCondition, clearAll, applyFilters, resetFilters]);

  return (
    <FilterContext.Provider value={value}>
      {children}
    </FilterContext.Provider>
  );
};

// Custom hook to use the filter context
export const useFilter = (): FilterContextValue => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilter must be used within a FilterProvider');
  }
  return context;
};
