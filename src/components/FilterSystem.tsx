import { useState, useMemo } from 'react';
import { Plus, X, Play, RotateCcw, Trash2, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { FilterCondition, FieldConfig, OPERATORS_BY_TYPE, DateRangeValue, AmountRangeValue } from '@/types';
import { useFilter } from '@/context/FilterContext';

// Filter Row Component
interface FilterRowProps {
  condition: FilterCondition;
  fieldConfigs: FieldConfig[];
  onUpdate: (updates: Partial<FilterCondition>) => void;
  onRemove: () => void;
  index: number;
}

function FilterRow({ condition, fieldConfigs, onUpdate, onRemove, index }: FilterRowProps) {
  const fieldConfig = useMemo(
    () => fieldConfigs.find(f => f.key === condition.field),
    [fieldConfigs, condition.field]
  );

  const operators = useMemo(() => {
    if (!fieldConfig) return [];
    return OPERATORS_BY_TYPE[fieldConfig.type] || [];
  }, [fieldConfig]);

  const handleFieldChange = (key: string) => {
    const config = fieldConfigs.find(f => f.key === key);
    if (!config) return;

    const op = OPERATORS_BY_TYPE[config.type]?.[0]?.value || '';
    
    let val: FilterCondition['value'] = null;
    if (config.type === 'text' || config.type === 'singleSelect') val = '';
    else if (config.type === 'date') val = { startDate: null, endDate: null };
    else if (config.type === 'amount') val = { min: null, max: null };
    else if (config.type === 'multiSelect') val = [];
    else if (config.type === 'boolean') val = true;

    onUpdate({
      field: key,
      fieldType: config.type,
      operator: op as FilterCondition['operator'],
      value: val,
    });
  };

  const renderInput = () => {
    if (!fieldConfig || !condition.operator) {
      return <span className="text-sm text-muted-foreground">Select field first</span>;
    }

    switch (fieldConfig.type) {
      case 'text':
        return (
          <Input
            value={(condition.value as string) || ''}
            onChange={e => onUpdate({ value: e.target.value })}
            placeholder="Value..."
            className="h-9"
          />
        );

      case 'number':
        return (
          <Input
            type="number"
            value={condition.value != null ? String(condition.value) : ''}
            onChange={e => onUpdate({ value: e.target.value ? Number(e.target.value) : null })}
            placeholder="0"
            className="h-9 w-32"
          />
        );

      case 'date':
        return <DatePicker value={condition.value as DateRangeValue} onChange={v => onUpdate({ value: v })} operator={condition.operator} />;

      case 'amount':
        return <AmountRange value={condition.value as AmountRangeValue} onChange={v => onUpdate({ value: v })} />;

      case 'singleSelect':
        return (
          <Select value={(condition.value as string) || ''} onValueChange={v => onUpdate({ value: v })}>
            <SelectTrigger className="h-9 w-40">
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {fieldConfig.options?.map(opt => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'multiSelect':
        return <MultiSelect value={(condition.value as string[]) || []} onChange={v => onUpdate({ value: v })} options={fieldConfig.options || []} />;

      case 'boolean':
        return (
          <div className="flex items-center gap-2">
            <Switch checked={(condition.value as boolean) ?? true} onCheckedChange={v => onUpdate({ value: v })} />
            <Label className="text-sm">{condition.value ? 'Yes' : 'No'}</Label>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50 border border-border/50">
      <span className="text-xs text-muted-foreground w-5">{index + 1}</span>

      <Select value={condition.field} onValueChange={handleFieldChange}>
        <SelectTrigger className="h-9 w-36">
          <SelectValue placeholder="Field" />
        </SelectTrigger>
        <SelectContent>
          {fieldConfigs.map(f => (
            <SelectItem key={f.key} value={f.key}>{f.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={condition.operator}
        onValueChange={v => onUpdate({ operator: v as FilterCondition['operator'] })}
        disabled={!condition.field}
      >
        <SelectTrigger className="h-9 w-40">
          <SelectValue placeholder="Operator" />
        </SelectTrigger>
        <SelectContent>
          {operators.map(op => (
            <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex-1 min-w-0">
        {renderInput()}
      </div>

      <Button variant="ghost" size="icon" onClick={onRemove} className="h-8 w-8 text-muted-foreground hover:text-destructive">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

// Date picker component
function DatePicker({ value, onChange, operator }: { value: DateRangeValue; onChange: (v: DateRangeValue) => void; operator: string }) {
  if (operator === 'last30Days') {
    return <span className="text-sm text-muted-foreground">Last 30 days</span>;
  }

  return (
    <div className="flex items-center gap-2">
      {(operator === 'between' || operator === 'after') && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={cn("h-9 w-28 justify-start text-left font-normal", !value?.startDate && "text-muted-foreground")}>
              <CalendarIcon className="mr-1 h-3 w-3" />
              {value?.startDate ? format(value.startDate, 'MMM d') : 'From'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={value?.startDate || undefined} onSelect={d => onChange({ ...value, startDate: d || null })} />
          </PopoverContent>
        </Popover>
      )}
      {operator === 'between' && <span className="text-muted-foreground">-</span>}
      {(operator === 'between' || operator === 'before') && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={cn("h-9 w-28 justify-start text-left font-normal", !value?.endDate && "text-muted-foreground")}>
              <CalendarIcon className="mr-1 h-3 w-3" />
              {value?.endDate ? format(value.endDate, 'MMM d') : 'To'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={value?.endDate || undefined} onSelect={d => onChange({ ...value, endDate: d || null })} />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

// Amount range component
function AmountRange({ value, onChange }: { value: AmountRangeValue; onChange: (v: AmountRangeValue) => void }) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
        <Input
          type="number"
          value={value?.min ?? ''}
          onChange={e => onChange({ ...value, min: e.target.value ? Number(e.target.value) : null })}
          placeholder="Min"
          className="h-9 w-24 pl-5"
        />
      </div>
      <span className="text-muted-foreground">-</span>
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
        <Input
          type="number"
          value={value?.max ?? ''}
          onChange={e => onChange({ ...value, max: e.target.value ? Number(e.target.value) : null })}
          placeholder="Max"
          className="h-9 w-24 pl-5"
        />
      </div>
    </div>
  );
}

// Multi-select component
function MultiSelect({ value, onChange, options }: { value: string[]; onChange: (v: string[]) => void; options: string[] }) {
  const [open, setOpen] = useState(false);

  const toggle = (opt: string) => {
    if (value.includes(opt)) {
      onChange(value.filter(v => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 justify-start font-normal">
          {value.length > 0 ? `${value.length} selected` : 'Select...'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-2" align="start">
        <div className="space-y-1 max-h-48 overflow-auto">
          {options.map(opt => (
            <div
              key={opt}
              className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer"
              onClick={() => toggle(opt)}
            >
              <Checkbox checked={value.includes(opt)} />
              <span className="text-sm">{opt}</span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Main Filter Builder Component
export function FilterBuilder() {
  const {
    state,
    fieldConfigs,
    addCondition,
    updateCondition,
    removeCondition,
    clearAll,
    applyFilters,
    resetFilters,
  } = useFilter();

  const hasFilters = state.conditions.length > 0;
  const validCount = state.conditions.filter(
    c => c.field && c.operator && c.value !== null && c.value !== ''
  ).length;

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-medium text-foreground">Filters</h2>
          <p className="text-sm text-muted-foreground">
            {hasFilters ? `${validCount} active` : 'No filters applied'}
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={addCondition}
          className="h-8"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      <div className="p-4">
        {state.conditions.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground text-sm">
            Click "Add" to create a filter condition
          </div>
        ) : (
          <div className="space-y-2">
            {state.conditions.map((condition, idx) => (
              <FilterRow
                key={condition.id}
                condition={condition}
                fieldConfigs={fieldConfigs}
                onUpdate={(updates) => updateCondition(condition.id, updates)}
                onRemove={() => removeCondition(condition.id)}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>

      {hasFilters && (
        <div className="px-4 py-3 border-t border-border flex items-center justify-end gap-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={clearAll}
            className="text-muted-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={resetFilters}
            className="text-muted-foreground"
          >
            <RotateCcw className="h-4 w-4 mr-1" />
            Reset
          </Button>
          <Button 
            size="sm"
            onClick={applyFilters}
            disabled={validCount === 0}
          >
            <Play className="h-4 w-4 mr-1" />
            Apply
          </Button>
        </div>
      )}
    </div>
  );
}
