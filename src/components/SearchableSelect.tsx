
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'

export interface SearchableSelectOption {
  value: string
  label: string
  description?: string
  searchText?: string
}

interface SearchableSelectProps {
  options: SearchableSelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  disabled?: boolean
  noResultsMessage?: string
  className?: string
}

const SearchableSelect = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  disabled = false,
  noResultsMessage = 'No matching results found.',
  className = '',
}: SearchableSelectProps) => {
  const containerRef = useRef<HTMLDivElement>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')

  const selectedOption = options.find(
    (option) => option.value === value,
  )

  const filteredOptions = options.filter((option) => {
    const query = search.toLowerCase().trim()

    if (!query) return true

    const searchableText = [
      option.label,
      option.description,
      option.searchText,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchableText.includes(query)
  })

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setSearch('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSelect = (option: SearchableSelectOption) => {
    onChange(option.value)
    setSearch('')
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Selected Value / Search Input */}
      <div className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={isOpen ? search : selectedOption?.label || ''}
          onChange={(event) => setSearch(event.target.value)}
          onFocus={() => {
            setSearch('')
            setIsOpen(true)
          }}
          onClick={() => {
            if (!disabled) setIsOpen(true)
          }}
          disabled={disabled}
          placeholder={isOpen ? searchPlaceholder : placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40 dark:disabled:bg-gray-900"
        />

        <ChevronDown
          size={17}
          className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </div>

      {/* Dropdown Results */}
      {isOpen && !disabled && (
        <div
          role="listbox"
          className="absolute z-40 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => {
              const isSelected = option.value === value

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                      {option.label}
                    </p>

                    {option.description && (
                      <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                        {option.description}
                      </p>
                    )}
                  </div>

                  {isSelected && (
                    <Check
                      size={17}
                      className="shrink-0 text-green-600 dark:text-green-400"
                    />
                  )}
                </button>
              )
            })
          ) : (
            <p className="px-4 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
              {noResultsMessage}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchableSelect
