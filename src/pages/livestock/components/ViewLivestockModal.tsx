
import { X, CalendarDays, MapPin, PawPrint, Tag } from 'lucide-react'
import type { Livestock } from '../../../services/livestock'

interface ViewLivestockModalProps {
  animal: Livestock
  onClose: () => void
}

function ViewLivestockModal({
  animal,
  onClose,
}: ViewLivestockModalProps) {
  const formatDate = (date: string | null) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString()
  }

  const detailClass =
    'text-sm font-medium text-gray-900 dark:text-gray-100'

  const labelClass =
    'text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400'

  const Detail = ({
    label,
    value,
  }: {
    label: string
    value: string
  }) => (
    <div className="space-y-1">
      <p className={labelClass}>{label}</p>
      <p className={detailClass}>{value || '—'}</p>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Animal Details
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Complete information about {animal.animal_code}.
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Animal overview */}
          <div className="flex items-center gap-4 rounded-xl bg-green-50 p-4 dark:bg-green-900/10">
            <div className="rounded-xl bg-green-100 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <PawPrint size={26} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {animal.animal_code}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {animal.species?.name || 'Unknown species'}
                {animal.breed ? ` • ${animal.breed}` : ''}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                animal.status?.toLowerCase() === 'active'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {animal.status || 'Unknown'}
            </span>
          </div>

          {/* Basic information */}
          <section>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
              <Tag size={17} className="text-green-700" />
              Basic Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Detail label="Animal Code" value={animal.animal_code} />
              <Detail label="Species" value={animal.species?.name || '—'} />
              <Detail label="Species Code" value={animal.species?.code || '—'} />
              <Detail label="Breed" value={animal.breed || '—'} />
              <Detail label="Sex" value={animal.sex || 'Unknown'} />
              <Detail label="Farm ID" value={animal.farm_id} />
            </div>
          </section>

          {/* Dates and acquisition */}
          <section className="border-t border-gray-100 pt-5 dark:border-gray-800">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
              <CalendarDays size={17} className="text-green-700" />
              Birth and Acquisition
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Detail
                label="Date of Birth"
                value={formatDate(animal.date_of_birth)}
              />
              <Detail
                label="Acquisition Date"
                value={formatDate(animal.acquisition_date)}
              />
              <Detail
                label="Acquisition Type"
                value={animal.acquisition_type || '—'}
              />
            </div>
          </section>

          {/* Notes */}
          <section className="border-t border-gray-100 pt-5 dark:border-gray-800">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
              <MapPin size={17} className="text-green-700" />
              Additional Information
            </h3>

            <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-400">
              {animal.notes || 'No additional notes recorded.'}
            </p>
          </section>

          {/* Record information */}
          <section className="border-t border-gray-100 pt-5 dark:border-gray-800">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Detail
                label="Date Registered"
                value={formatDate(animal.created_at)}
              />
              <Detail
                label="Last Updated"
                value={formatDate(animal.updated_at)}
              />
            </div>
          </section>
        </div>

        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <button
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

export default ViewLivestockModal
