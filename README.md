# Dynamic Filter Component System

A powerful, type-safe dynamic filter component system built with React, TypeScript, and Material UI. This project allows users to build complex filter queries with multiple conditions for data tables.

![Dynamic Filter System](https://via.placeholder.com/800x400?text=Dynamic+Filter+System)

## 🎯 Features

### Core Functionality
- **Dynamic Filter Builder**: Add, edit, and remove multiple filter conditions
- **Multi-Type Filter Support**: Handle various data types with appropriate operators
- **Real-Time Filtering**: Table updates immediately as filters are applied
- **Type-Safe Architecture**: Full TypeScript support throughout the application

### Supported Field Types

| Field Type | Operators | Input Type |
|------------|-----------|------------|
| **Text** | Equals, Contains, Starts With, Ends With, Does Not Contain | Text Input |
| **Number** | Equals, Greater Than, Less Than, ≥, ≤ | Number Input |
| **Date** | Between, Before, After, Last 30 Days | Date Picker |
| **Amount/Currency** | Between (min/max range) | Range Input with $ |
| **Single Select** | Is, Is Not | Dropdown |
| **Multi-Select** | In, Not In | Multi-select with checkboxes |
| **Boolean** | Is | Toggle Switch |

### Additional Features
- ✅ Sortable table columns
- ✅ Pagination support
- ✅ Export to CSV and JSON
- ✅ Nested object filtering (e.g., address.city)
- ✅ Array field filtering (e.g., skills)
- ✅ Case-insensitive text search
- ✅ Responsive design
- ✅ Beautiful dark theme with animations

## 🛠️ Technology Stack

- **React 18** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool & Dev Server
- **Material UI** - Component Library
- **Lucide React** - Icon Library
- **date-fns** - Date Utilities

## 📦 Project Structure

```
src/
├── components/
│   ├── filter/
│   │   ├── FilterBuilder.tsx    # Main filter builder component
│   │   ├── FilterRow.tsx        # Individual filter condition row
│   │   └── index.ts
│   ├── inputs/
│   │   ├── TextInput.tsx        # Text field input
│   │   ├── NumberInput.tsx      # Number field input
│   │   ├── DateRangeInput.tsx   # Date range picker
│   │   ├── AmountRangeInput.tsx # Currency range input
│   │   ├── SingleSelectInput.tsx # Dropdown select
│   │   ├── MultiSelectInput.tsx # Multi-select with checkboxes
│   │   ├── BooleanInput.tsx     # Toggle switch
│   │   └── index.ts
│   ├── table/
│   │   ├── DataTable.tsx        # Data table with sorting & pagination
│   │   └── index.ts
│   └── layout/
│       ├── Layout.tsx           # Main layout wrapper
│       └── index.ts
├── context/
│   └── FilterContext.tsx        # Filter state management
├── data/
│   └── employees.ts             # Sample data (60 records)
├── types/
│   └── index.ts                 # TypeScript type definitions
├── utils/
│   └── filterUtils.ts           # Filtering logic & utilities
├── theme/
│   └── theme.ts                 # Material UI theme configuration
├── App.tsx                      # Main application component
├── main.tsx                     # Application entry point
├── index.css                    # Global styles
└── App.css                      # Component-specific styles
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository or navigate to the project folder:
```bash
cd dynamic-filter-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit:
```
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

The production build will be in the `dist/` folder.

## 📖 Usage Guide

### Adding Filters

1. Click the **"Add Filter"** button to add a new filter condition
2. Select a **Field** from the dropdown (e.g., Name, Department, Salary)
3. Select an **Operator** based on the field type
4. Enter the **Value** to filter by
5. Click **"Apply Filters"** to see results

### Filter Logic

- **AND Logic**: Between different fields (all conditions must match)
- **OR Logic**: Within the same field (any condition can match)

### Examples

**Find engineers with salary > $90,000:**
1. Add filter: `Department` → `Is` → `Engineering`
2. Add filter: `Salary` → `Greater Than` → `90000`
3. Apply Filters

**Find active employees in CA or NY:**
1. Add filter: `Is Active` → `Is` → `True`
2. Add filter: `State` → `Is` → `CA`
3. Add filter: `State` → `Is` → `NY`
4. Apply Filters

### Exporting Data

Click the **"Export"** button and choose:
- **CSV**: Downloads filtered data as spreadsheet
- **JSON**: Downloads filtered data as JSON file

## 🎨 Design Decisions

### Component Architecture
- **Separation of Concerns**: UI components, state logic, and filtering algorithms are separated
- **Reusable Inputs**: Each input type is a standalone, reusable component
- **Type Safety**: All components have strict TypeScript interfaces

### State Management
- **React Context + useReducer**: Centralized filter state management
- **Memoization**: Performance optimization with useMemo and useCallback

### Filtering Algorithm
- **Case-insensitive**: All text matching is case-insensitive
- **Nested Objects**: Supports dot notation for nested fields (e.g., address.city)
- **Array Fields**: Proper IN/NOT IN operations for array data

## 🧪 Sample Data

The application includes 60 employee records with the following fields:
- `id`, `name`, `email`
- `department`, `role`
- `salary` (currency)
- `joinDate`, `lastReview` (dates)
- `isActive` (boolean)
- `skills` (array)
- `address` (nested object: city, state, country)
- `projects` (number)
- `performanceRating` (decimal)

## 🔧 Extending the System

### Adding a New Field Type

1. Add the type to `src/types/index.ts`:
```typescript
export type FieldType = '...' | 'newType';
```

2. Add operators in `OPERATORS_BY_TYPE`:
```typescript
newType: [
  { value: 'operator1', label: 'Operator 1' },
],
```

3. Create an input component in `src/components/inputs/`

4. Add the filter logic in `src/utils/filterUtils.ts`

5. Update `FilterRow.tsx` to render the new input

### Adding New Fields to Data

1. Update the `Employee` interface in `src/types/index.ts`
2. Add the field to records in `src/data/employees.ts`
3. Add a field config in the `fieldConfigs` array
4. Optional: Add column in `DataTable.tsx`

## 📝 License

This project is created for the Frontend Developer Assessment.

## 🤝 Support

For questions or issues, please review the requirements document or documentation.

---

**Built with ❤️ using React, TypeScript, and Material UI**
