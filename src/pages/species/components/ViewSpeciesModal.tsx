
import {
  X,
  PawPrint,
  Hash,
  Users,
  FileText,
  Calendar,
  CheckCircle,
  XCircle,
} from 'lucide-react'

import type { Species } from '../../../services/species'

interface ViewSpeciesModalProps {
  species: Species
  onClose: () => void
}

const ViewSpeciesModal = ({
  species,
  onClose,
}: ViewSpeciesModalProps) => {
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  const DetailItem = ({
    label,
    value,
    icon: Icon,
  }: {
    label: string
    value: string | null | undefined
    icon: React.ElementType
  }) => (
    <div className="flex gap-3">
      <div className="mt-1 text-gray-400 dark:text-gray-500">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-gray-900 dark:text-white">
          {value || '—'}
        </p>
      </div>
    </div>
  )

  const managementLabel =
    species.management_type === 'individual'
      ? 'Individual Management'
      : 'Flock Management'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <PawPrint size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Species Details
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                View species information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6 p-5">

          {/* Species Identity */}
          <div className="flex flex-col gap-3 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-gray-800/60">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {species.name}
              </h3>

              <div className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Hash size={14} />
                {species.code}
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                species.is_active
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}
            >
              {species.is_active ? (
                <CheckCircle size={14} />
              ) : (
                <XCircle size={14} />
              )}

              {species.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          {/* Species Information */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Species Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Species Name"
                value={species.name}
                icon={PawPrint}
              />

              <DetailItem
                label="Species Code"
                value={species.code}
                icon={Hash}
              />

              <DetailItem
                label="Management Type"
                value={managementLabel}
                icon={Users}
              />
            </div>
          </div>

          {/* Management Explanation */}
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {species.management_type === 'individual'
                ? 'Individual Animal Tracking'
                : 'Flock-Based Tracking'}
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {species.management_type === 'individual'
                ? 'Animals of this species are registered and managed individually, with their own identification records.'
                : 'Animals of this species are registered and managed in groups or flocks, with group-level records.'}
            </p>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Description
            </h3>

            <DetailItem
              label="Species Description"
              value={species.description}
              icon={FileText}
            />
          </div>

          {/* Record Information */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Record Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Date Created"
                value={formatDate(species.created_at)}
                icon={Calendar}
              />

              <DetailItem
                label="Last Updated"
                value={formatDate(species.updated_at)}
                icon={Calendar}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 p-5 dark:border-gray-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ViewSpeciesModal
