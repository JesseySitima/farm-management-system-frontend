
import { X, Package, CalendarDays, Tag, Ruler, Boxes } from 'lucide-react'
import type { InventoryItem } from '../../../services/inventoryItems'

interface ViewInventoryItemModalProps {
  item: InventoryItem
  onClose: () => void
}

const ViewInventoryItemModal = ({
  item,
  onClose,
}: ViewInventoryItemModalProps) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const DetailItem = ({
    label,
    value,
    icon: Icon,
  }: {
    label: string
    value: string | number
    icon?: typeof Package
  }) => (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>

      <div className="flex items-center gap-2 text-sm text-gray-900 dark:text-gray-100">
        {Icon && <Icon size={16} className="text-gray-400" />}
        <span>{value}</span>
      </div>
    </div>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
              <Package size={21} className="text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Inventory Item Details
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View registered inventory item information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-6 p-5">
          {/* Item heading */}
          <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {item.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {item.item_code}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  item.is_active
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                {item.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          {/* General information */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
              General Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Item Name"
                value={item.name}
                icon={Package}
              />

              <DetailItem
                label="Item Code"
                value={item.item_code}
                icon={Tag}
              />

              <DetailItem
                label="Category"
                value={item.inventory_categories?.name || 'Uncategorized'}
                icon={Boxes}
              />

              <DetailItem
                label="Unit of Measure"
                value={item.unit_of_measure}
                icon={Ruler}
              />
            </div>
          </div>

          {/* Stock information */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Stock Configuration
            </h3>

            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-800">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Minimum Stock Level
              </p>

              <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {Number(item.minimum_stock_level ?? 0).toLocaleString()}
                <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                  {item.unit_of_measure}
                </span>
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Description
            </h3>

            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-800/60 dark:text-gray-300">
              {item.description || 'No description provided.'}
            </p>
          </div>

          {/* Dates */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Record Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Date Created"
                value={formatDate(item.created_at)}
                icon={CalendarDays}
              />

              <DetailItem
                label="Last Updated"
                value={formatDate(item.updated_at)}
                icon={CalendarDays}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-800/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ViewInventoryItemModal
