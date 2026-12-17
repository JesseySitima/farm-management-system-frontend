
import { Search, X, CalendarDays } from 'lucide-react'

export interface FilterOption {
  label: string
  value: string
}

export interface FilterDefinition {
  key: string
  label: string
  options: FilterOption[]
  placeholder?: string
}

interface DataFiltersProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string

  filters?: FilterDefinition[]
  filterValues?: Record<string, string>
  onFilterChange?: (key: string, value: string) => void

  advancedFiltersOpen?: boolean

  showDateRange?: boolean
  dateFrom?: string
  dateTo?: string
  onDateFromChange?: (value: string) => void
  onDateToChange?: (value: string) => void

  onClear?: () => void
}

const DataFilters = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  filterValues = {},
  onFilterChange,
  advancedFiltersOpen = false,
  showDateRange = false,
  dateFrom = '',
  dateTo = '',
  onDateFromChange,
  onDateToChange,
  onClear,
}: DataFiltersProps) => {
  const hasActiveFilters =
    searchValue.trim() !== '' ||
    Object.values(filterValues).some((value) => value !== '') ||
    dateFrom !== '' ||
    dateTo !== ''

  const hasAdvancedFilters =
    Object.values(filterValues).some((value) => value !== '') ||
    dateFrom !== '' ||
    dateTo !== ''

  return (
    <div className="space-y-3">
      {/* Always-visible search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900/30"
        />

        {searchValue && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Expandable advanced filters */}
      {advancedFiltersOpen && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filters.map((filter) => (
              <div key={filter.key}>
                <label className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  {filter.label}
                </label>

                <select
                  value={filterValues[filter.key] || ''}
                  onChange={(e) =>
                    onFilterChange?.(filter.key, e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                >
                  <option value="">
                    {filter.placeholder || `All ${filter.label}`}
                  </option>

                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            {showDateRange && (
              <>
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <CalendarDays size={13} />
                    From date
                  </label>

                  <input
                    type="date"
                    value={dateFrom}
                    max={dateTo || undefined}
                    onChange={(e) =>
                      onDateFromChange?.(e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <CalendarDays size={13} />
                    To date
                  </label>

                  <input
                    type="date"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={(e) =>
                      onDateToChange?.(e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                  />
                </div>
              </>
            )}
          </div>

          {hasActiveFilters && onClear && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
              >
                <X size={14} />
                Clear all filters
              </button>
            </div>
          )}

          {!hasAdvancedFilters && !searchValue && (
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Select one or more filters to narrow down your records.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default DataFilters
