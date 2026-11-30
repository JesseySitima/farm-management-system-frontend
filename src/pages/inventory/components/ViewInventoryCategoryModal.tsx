
import { X, Tags, Calendar, Clock, FileText } from 'lucide-react'
import type { InventoryCategory } from '../../../services/inventoryCategories'

interface ViewInventoryCategoryModalProps {
  category: InventoryCategory
  onClose: () => void
}

const ViewInventoryCategoryModal = ({
  category,
  onClose,
}: ViewInventoryCategoryModalProps) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
              <Tags size={21} className="text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Category Details
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View inventory category information.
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

        {/* Content */}
        <div className="space-y-5 p-5">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Category Name
                </p>
                <h3 className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                  {category.name}
                </h3>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  category.is_active
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                {category.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <FileText size={17} className="text-gray-400" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </p>
            </div>

            <p className="rounded-lg border border-gray-200 p-3 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
              {category.description || 'No description provided.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Calendar size={16} />
                <span className="text-xs font-medium">Date Created</span>
              </div>
              <p className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                {new Date(category.created_at).toLocaleString()}
              </p>
            </div>

            <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Clock size={16} />
                <span className="text-xs font-medium">Last Updated</span>
              </div>
              <p className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                {new Date(category.updated_at).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-800/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ViewInventoryCategoryModal
