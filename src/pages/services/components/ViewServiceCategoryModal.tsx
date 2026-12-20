
import {
  X,
  Tags,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react'

import type { ServiceCategory } from '../../../services/serviceCategories'

interface ViewServiceCategoryModalProps {
  category: ServiceCategory
  onClose: () => void
}

const ViewServiceCategoryModal = ({
  category,
  onClose,
}: ViewServiceCategoryModalProps) => {
  const formatDate = (date: string) =>
    new Date(date).toLocaleString()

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
                Service Category Details
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                View category information.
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
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Category Name
            </p>

            <p className="mt-1 text-base font-semibold text-gray-900 dark:text-gray-100">
              {category.name}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Description
            </p>

            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">
              {category.description || 'No description provided.'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Status
            </p>

            <span
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                category.is_active
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {category.is_active
                ? <CheckCircle size={14} />
                : <XCircle size={14} />}

              {category.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-gray-200 pt-5 dark:border-gray-800 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
                <CalendarDays size={17} className="text-gray-500" />
              </div>

              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Date Created
                </p>

                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                  {formatDate(category.created_at)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
                <Clock size={17} className="text-gray-500" />
              </div>

              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Last Updated
                </p>

                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                  {formatDate(category.updated_at)}
                </p>
              </div>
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

export default ViewServiceCategoryModal
