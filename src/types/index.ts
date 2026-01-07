// ============================================
// Type Definitions for Dynamic Filter System
// ============================================

// Field types supported by the filter system
export type FieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'amount'
  | 'singleSelect'
  | 'multiSelect'
  | 'boolean';

// Operators for each field type
export type TextOperator = 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'doesNotContain';
export type NumberOperator = 'equals' | 'greaterThan' | 'lessThan' | 'greaterThanOrEqual' | 'lessThanOrEqual';
export type DateOperator = 'between' | 'before' | 'after' | 'last30Days';
export type AmountOperator = 'between';
export type SingleSelectOperator = 'is' | 'isNot';
export type MultiSelectOperator = 'in' | 'notIn';
export type BooleanOperator = 'is';

export type FilterOperator =
  | TextOperator
  | NumberOperator
  | DateOperator
  | AmountOperator
  | SingleSelectOperator
  | MultiSelectOperator
  | BooleanOperator;

// Operator definition with label for UI
export interface OperatorDefinition {
  value: FilterOperator;
  label: string;
}

// Mapping of operators by field type
export const OPERATORS_BY_TYPE: Record<FieldType, OperatorDefinition[]> = {
  text: [
    { value: 'equals', label: 'Equals' },
    { value: 'contains', label: 'Contains' },
    { value: 'startsWith', label: 'Starts With' },
    { value: 'endsWith', label: 'Ends With' },
    { value: 'doesNotContain', label: 'Does Not Contain' },
  ],
  number: [
    { value: 'equals', label: 'Equals' },
    { value: 'greaterThan', label: 'Greater Than' },
    { value: 'lessThan', label: 'Less Than' },
    { value: 'greaterThanOrEqual', label: 'Greater Than or Equal' },
    { value: 'lessThanOrEqual', label: 'Less Than or Equal' },
  ],
  date: [
    { value: 'between', label: 'Between' },
    { value: 'before', label: 'Before' },
    { value: 'after', label: 'After' },
    { value: 'last30Days', label: 'Last 30 Days' },
  ],
  amount: [
    { value: 'between', label: 'Between' },
  ],
  singleSelect: [
    { value: 'is', label: 'Is' },
    { value: 'isNot', label: 'Is Not' },
  ],
  multiSelect: [
    { value: 'in', label: 'In' },
    { value: 'notIn', label: 'Not In' },
  ],
  boolean: [
    { value: 'is', label: 'Is' },
  ],
};

// Field configuration interface
export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  options?: string[]; // For select fields
  nestedKey?: string; // For nested object fields (e.g., 'address.city')
}

// Filter condition value types
export interface DateRangeValue {
  startDate: Date | null;
  endDate: Date | null;
}

export interface AmountRangeValue {
  min: number | null;
  max: number | null;
}

// Filter condition interface
export interface FilterCondition {
  id: string;
  field: string;
  operator: FilterOperator | '';
  value: string | number | boolean | string[] | DateRangeValue | AmountRangeValue | null;
  fieldType: FieldType;
}

// Employee data interface (sample data structure)
export interface Address {
  city: string;
  state: string;
  country: string;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  salary: number;
  joinDate: string;
  isActive: boolean;
  skills: string[];
  address: Address;
  projects: number;
  lastReview: string;
  performanceRating: number;
}

// Filter state interface
export interface FilterState {
  conditions: FilterCondition[];
  isApplied: boolean;
}

// Export/Save filter interface
export interface SavedFilter {
  id: string;
  name: string;
  conditions: FilterCondition[];
  createdAt: string;
}
