import { useState, useMemo, ReactNode } from 'react';
import { Download, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useFilter } from '@/context/FilterContext';
import { Employee } from '@/types';
import { exportToCSV, exportToJSON } from '@/utils/filterUtils';
import { cn } from '@/lib/utils';

type SortDir = 'asc' | 'desc';
type SortCol = keyof Employee | 'address.city';

// Layout Component
interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-blue-50">
      <header className="border-b border-blue-100 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center">
          <h1 className="text-lg font-semibold text-gray-900">
            Filter Dashboard
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  );
}

// Data Table Component
export function DataTable() {
  const { filteredEmployees, allEmployees, state } = useFilter();
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [sortCol, setSortCol] = useState<SortCol>('id');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const sorted = useMemo(() => {
    return [...filteredEmployees].sort((a, b) => {
      let aVal: unknown, bVal: unknown;
      
      if (sortCol === 'address.city') {
        aVal = a.address.city;
        bVal = b.address.city;
      } else {
        aVal = a[sortCol];
        bVal = b[sortCol];
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [filteredEmployees, sortCol, sortDir]);

  const rows = useMemo(() => sorted.slice(page * perPage, (page + 1) * perPage), [sorted, page, perPage]);
  const totalPages = Math.ceil(sorted.length / perPage);

  const handleSort = (col: SortCol) => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ col }: { col: SortCol }) => {
    if (sortCol !== col) return null;
    return sortDir === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />;
  };

  const TH = ({ col, children, className }: { col: SortCol; children: React.ReactNode; className?: string }) => (
    <TableHead 
      className={cn("cursor-pointer select-none hover:bg-muted/50", className)}
      onClick={() => handleSort(col)}
    >
      <div className="flex items-center gap-1">
        {children}
        <SortIcon col={col} />
      </div>
    </TableHead>
  );

  const isFiltered = state.isApplied && filteredEmployees.length !== allEmployees.length;

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-medium text-foreground">Employees</h2>
          <p className="text-sm text-muted-foreground">
            {isFiltered ? (
              <>{filteredEmployees.length} of {allEmployees.length} records</>
            ) : (
              <>{allEmployees.length} records</>
            )}
          </p>
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-36 p-1" align="end">
            <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => exportToCSV(filteredEmployees)}>
              CSV
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => exportToJSON(filteredEmployees)}>
              JSON
            </Button>
          </PopoverContent>
        </Popover>
      </div>

      <div className="overflow-auto max-h-[480px]">
        <Table>
          <TableHeader className="sticky top-0 bg-card">
            <TableRow>
              <TH col="id" className="w-16">ID</TH>
              <TH col="name">Name</TH>
              <TH col="department">Dept</TH>
              <TH col="role">Role</TH>
              <TH col="salary" className="text-right">Salary</TH>
              <TH col="isActive" className="w-20">Status</TH>
              <TH col="address.city">City</TH>
              <TH col="performanceRating" className="w-20">Rating</TH>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No matching records
                </TableCell>
              </TableRow>
            ) : (
              rows.map(emp => (
                <TableRow key={emp.id}>
                  <TableCell className="font-mono text-muted-foreground">{emp.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{emp.name}</div>
                      <div className="text-xs text-muted-foreground">{emp.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>{emp.department}</TableCell>
                  <TableCell className="max-w-[150px] truncate">{emp.role}</TableCell>
                  <TableCell className="text-right font-mono">${emp.salary.toLocaleString()}</TableCell>
                  <TableCell>
                    {emp.isActive ? (
                      <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                        <Check className="h-3 w-3 mr-0.5" />
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
                        <X className="h-3 w-3 mr-0.5" />
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{emp.address.city}</TableCell>
                  <TableCell>
                    <span className={cn(
                      "font-mono",
                      emp.performanceRating >= 4.5 && "text-green-600",
                      emp.performanceRating >= 3.5 && emp.performanceRating < 4.5 && "text-amber-600",
                      emp.performanceRating < 3.5 && "text-red-600"
                    )}>
                      {emp.performanceRating.toFixed(1)}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="px-4 py-3 border-t border-border flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>Show</span>
          <Select value={String(perPage)} onValueChange={v => { setPerPage(Number(v)); setPage(0); }}>
            <SelectTrigger className="h-8 w-16">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[5, 10, 25, 50].map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {page * perPage + 1}-{Math.min((page + 1) * perPage, sorted.length)} of {sorted.length}
          </span>
          <div className="flex gap-1">
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8" 
              onClick={() => setPage(p => p - 1)} 
              disabled={page === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8" 
              onClick={() => setPage(p => p + 1)} 
              disabled={page >= totalPages - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Layout };
