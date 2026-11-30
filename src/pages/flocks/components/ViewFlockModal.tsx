
import { X } from 'lucide-react'
import type { LivestockFlock } from '../../../services/livestockFlocks'

interface ViewFlockModalProps {
  flock: LivestockFlock
  onClose: () => void
}

const ViewFlockModal = ({ flock, onClose }: ViewFlockModalProps) => {
  const formatDate = (date: string | null) => {
    if (!date) return '—'
    return new Date(date).toLocaleDateString()
  }

  const details = [
    { label: 'Flock Code', value: flock.flock_code },
    { label: 'Species', value: flock.species?.name || '—' },
    { label: 'Species Code', value: flock.species?.code || '—' },
    { label: 'Farm', value: flock.farms?.name || '—' },
    { label: 'Farm Code', value: flock.farms?.farm_code || '—' },
    { label: 'Breed', value: flock.breed || '—' },
    { label: 'Purpose', value: flock.purpose || '—' },
    {
      label: 'Date Established',
      value: formatDate(flock.date_established),
    },
    {
      label: 'Date Registered',
      value: formatDate(flock.created_at),
    },
  ]

  const inputClass =
    'rounded-lg bg-gray-50 px-3 py-2.5 text-sm text-gray-900 dark:bg-gray-800 dark:text-gray-100'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Flock Details
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View registered flock information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5">
          {/* General Information */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              General Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {details.map((item) => (
                <div key={item.label}>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                    {item.label}
                  </p>
                  <div className={inputClass}>{item.value}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Quantity Information */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Flock Population
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                <p className="text-xs text-green-700 dark:text-green-400">
                  Total Animals
                </p>
                <p className="mt-2 text-2xl font-bold text-green-800 dark:text-green-300">
                  {flock.total_quantity.toLocaleString()}
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  Male Animals
                </p>
                <p className="mt-2 text-2xl font-bold text-blue-800 dark:text-blue-300">
                  {flock.male_quantity.toLocaleString()}
                </p>
              </div>

              <div className="rounded-lg bg-pink-50 p-4 dark:bg-pink-900/20">
                <p className="text-xs text-pink-700 dark:text-pink-400">
                  Female Animals
                </p>
                <p className="mt-2 text-2xl font-bold text-pink-800 dark:text-pink-300">
                  {flock.female_quantity.toLocaleString()}
                </p>
              </div>
            </div>
          </section>

          {/* Status */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Status
            </h3>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                flock.status === 'active'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {flock.status}
            </span>
          </section>

          {/* Notes */}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Notes
            </h3>

            <div className={inputClass}>
              {flock.notes || 'No additional notes.'}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 p-5 dark:border-gray-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ViewFlockModal
