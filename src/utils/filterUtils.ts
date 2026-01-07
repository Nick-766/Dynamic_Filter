import {
    FilterCondition,
    Employee,
    DateRangeValue,
    AmountRangeValue,
    FieldConfig
} from '@/types';

/**
 * Get a nested value from an object using dot notation
 * @param obj - The object to get value from
 * @param path - The path in dot notation (e.g., 'address.city')
 */
export const getNestedValue = (obj: Record<string, unknown>, path: string): unknown => {
    return path.split('.').reduce((current, key) => {
        return current && typeof current === 'object' ? (current as Record<string, unknown>)[key] : undefined;
    }, obj as unknown);
};

/**
 * Check if a text value matches the filter condition
 */
const matchesTextFilter = (value: string | null | undefined, operator: string, filterValue: string): boolean => {
    if (value === null || value === undefined) return false;

    const lowerValue = value.toLowerCase();
    const lowerFilterValue = filterValue.toLowerCase();

    switch (operator) {
        case 'equals':
            return lowerValue === lowerFilterValue;
        case 'contains':
            return lowerValue.includes(lowerFilterValue);
        case 'startsWith':
            return lowerValue.startsWith(lowerFilterValue);
        case 'endsWith':
            return lowerValue.endsWith(lowerFilterValue);
        case 'doesNotContain':
            return !lowerValue.includes(lowerFilterValue);
        default:
            return true;
    }
};

/**
 * Check if a number value matches the filter condition
 */
const matchesNumberFilter = (value: number | null | undefined, operator: string, filterValue: number): boolean => {
    if (value === null || value === undefined || isNaN(filterValue)) return false;

    switch (operator) {
        case 'equals':
            return value === filterValue;
        case 'greaterThan':
            return value > filterValue;
        case 'lessThan':
            return value < filterValue;
        case 'greaterThanOrEqual':
            return value >= filterValue;
        case 'lessThanOrEqual':
            return value <= filterValue;
        default:
            return true;
    }
};

/**
 * Check if a date value matches the filter condition
 */
const matchesDateFilter = (value: string | null | undefined, operator: string, filterValue: DateRangeValue): boolean => {
    if (!value) return false;

    const dateValue = new Date(value);
    if (isNaN(dateValue.getTime())) return false;

    switch (operator) {
        case 'between':
            if (!filterValue.startDate || !filterValue.endDate) return true;
            return dateValue >= filterValue.startDate && dateValue <= filterValue.endDate;
        case 'before':
            if (!filterValue.endDate) return true;
            return dateValue < filterValue.endDate;
        case 'after':
            if (!filterValue.startDate) return true;
            return dateValue > filterValue.startDate;
        case 'last30Days':
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            return dateValue >= thirtyDaysAgo;
        default:
            return true;
    }
};

/**
 * Check if an amount value matches the range filter
 */
const matchesAmountFilter = (value: number | null | undefined, filterValue: AmountRangeValue): boolean => {
    if (value === null || value === undefined) return false;

    const { min, max } = filterValue;

    if (min !== null && max !== null) {
        return value >= min && value <= max;
    }
    if (min !== null) {
        return value >= min;
    }
    if (max !== null) {
        return value <= max;
    }

    return true;
};

/**
 * Check if a single select value matches the filter condition
 */
const matchesSingleSelectFilter = (value: string | null | undefined, operator: string, filterValue: string): boolean => {
    if (!value) return false;

    switch (operator) {
        case 'is':
            return value === filterValue;
        case 'isNot':
            return value !== filterValue;
        default:
            return true;
    }
};

/**
 * Check if a multi-select value matches the filter condition
 */
const matchesMultiSelectFilter = (value: string[] | null | undefined, operator: string, filterValue: string[]): boolean => {
    if (!value || !Array.isArray(value)) return false;
    if (!filterValue || filterValue.length === 0) return true;

    switch (operator) {
        case 'in':
            // Check if any of the filter values exist in the array
            return filterValue.some(fv => value.includes(fv));
        case 'notIn':
            // Check if none of the filter values exist in the array
            return !filterValue.some(fv => value.includes(fv));
        default:
            return true;
    }
};

/**
 * Check if a boolean value matches the filter condition
 */
const matchesBooleanFilter = (value: boolean | null | undefined, filterValue: boolean): boolean => {
    if (value === null || value === undefined) return false;
    return value === filterValue;
};

/**
 * Apply a single filter condition to an employee record
 */
const applyFilter = (employee: Employee, condition: FilterCondition, fieldConfigs: FieldConfig[]): boolean => {
    const fieldConfig = fieldConfigs.find(f => f.key === condition.field);
    if (!fieldConfig) return true;

    // Handle nested fields
    const fieldPath = fieldConfig.nestedKey || condition.field;
    const value = getNestedValue(employee as unknown as Record<string, unknown>, fieldPath);

    switch (condition.fieldType) {
        case 'text':
            return matchesTextFilter(
                value as string,
                condition.operator,
                condition.value as string
            );

        case 'number':
            return matchesNumberFilter(
                value as number,
                condition.operator,
                condition.value as number
            );

        case 'date':
            return matchesDateFilter(
                value as string,
                condition.operator,
                condition.value as DateRangeValue
            );

        case 'amount':
            return matchesAmountFilter(
                value as number,
                condition.value as AmountRangeValue
            );

        case 'singleSelect':
            return matchesSingleSelectFilter(
                value as string,
                condition.operator,
                condition.value as string
            );

        case 'multiSelect':
            return matchesMultiSelectFilter(
                value as string[],
                condition.operator,
                condition.value as string[]
            );

        case 'boolean':
            return matchesBooleanFilter(
                value as boolean,
                condition.value as boolean
            );

        default:
            return true;
    }
};

/**
 * Filter employees based on all conditions
 * Uses AND logic between different fields, OR within same field
 */
export const filterEmployees = (
    employees: Employee[],
    conditions: FilterCondition[],
    fieldConfigs: FieldConfig[]
): Employee[] => {
    if (conditions.length === 0) return employees;

    // Group conditions by field for OR logic within same field
    const conditionsByField = conditions.reduce((acc, condition) => {
        if (!acc[condition.field]) {
            acc[condition.field] = [];
        }
        acc[condition.field].push(condition);
        return acc;
    }, {} as Record<string, FilterCondition[]>);

    return employees.filter(employee => {
        // Apply AND logic between different fields
        return Object.values(conditionsByField).every(fieldConditions => {
            // Apply OR logic within same field
            return fieldConditions.some(condition =>
                applyFilter(employee, condition, fieldConfigs)
            );
        });
    });
};

/**
 * Generate a unique ID for filter conditions
 */
export const generateFilterId = (): string => {
    return `filter-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Validate a filter condition
 */
export const validateFilterCondition = (condition: FilterCondition): { isValid: boolean; error?: string } => {
    if (!condition.field) {
        return { isValid: false, error: 'Please select a field' };
    }

    if (!condition.operator) {
        return { isValid: false, error: 'Please select an operator' };
    }

    // Validate based on field type
    switch (condition.fieldType) {
        case 'text':
        case 'singleSelect':
            if (!condition.value || (typeof condition.value === 'string' && condition.value.trim() === '')) {
                return { isValid: false, error: 'Please enter a value' };
            }
            break;

        case 'number':
            if (condition.value === null || condition.value === undefined || condition.value === '') {
                return { isValid: false, error: 'Please enter a number' };
            }
            break;

        case 'date':
            const dateValue = condition.value as DateRangeValue;
            if (condition.operator !== 'last30Days') {
                if (condition.operator === 'between' && (!dateValue?.startDate || !dateValue?.endDate)) {
                    return { isValid: false, error: 'Please select both start and end dates' };
                }
                if (condition.operator === 'before' && !dateValue?.endDate) {
                    return { isValid: false, error: 'Please select a date' };
                }
                if (condition.operator === 'after' && !dateValue?.startDate) {
                    return { isValid: false, error: 'Please select a date' };
                }
            }
            break;

        case 'amount':
            const amountValue = condition.value as AmountRangeValue;
            if (amountValue?.min === null && amountValue?.max === null) {
                return { isValid: false, error: 'Please enter at least one amount value' };
            }
            break;

        case 'multiSelect':
            if (!condition.value || (Array.isArray(condition.value) && condition.value.length === 0)) {
                return { isValid: false, error: 'Please select at least one option' };
            }
            break;

        case 'boolean':
            // Boolean is always valid as it defaults to true/false
            break;
    }

    return { isValid: true };
};

/**
 * Export filtered data to CSV
 */
export const exportToCSV = (data: Employee[]): void => {
    const headers = [
        'ID', 'Name', 'Email', 'Department', 'Role', 'Salary',
        'Join Date', 'Is Active', 'Skills', 'City', 'State',
        'Country', 'Projects', 'Last Review', 'Performance Rating'
    ];

    const rows = data.map(emp => [
        emp.id,
        emp.name,
        emp.email,
        emp.department,
        emp.role,
        emp.salary,
        emp.joinDate,
        emp.isActive,
        emp.skills.join('; '),
        emp.address.city,
        emp.address.state,
        emp.address.country,
        emp.projects,
        emp.lastReview,
        emp.performanceRating
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `employees_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Export filtered data to JSON
 */
export const exportToJSON = (data: Employee[]): void => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `employees_export_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
