import { FilterProvider } from '@/context/FilterContext';
import { Layout, DataTable } from '@/components/Dashboard';
import { FilterBuilder } from '@/components/FilterSystem';

function App() {
  return (
    <FilterProvider>
      <Layout>
        <div className="space-y-4">
          <FilterBuilder />
          <DataTable />
        </div>
      </Layout>
    </FilterProvider>
  );
}

export default App;
