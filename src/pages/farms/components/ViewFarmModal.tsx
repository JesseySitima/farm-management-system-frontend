
import { X, MapPin, Building2, User, Phone, Mail, Calendar } from 'lucide-react'
import type { Farm } from '../../../services/farms'

interface ViewFarmModalProps {
  farm: Farm
  onClose: () => void
}

function ViewFarmModal({ farm, onClose }: ViewFarmModalProps) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString()
  }

  const DetailItem = ({
    label,
    value,
    icon: Icon,
  }: {
    label: string
    value?: string | number | null
    icon?: React.ElementType
  }) => (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>

      <div className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
        {Icon && <Icon size={16} className="text-gray-400 dark:text-gray-500" />}
        <span>{value || 'Not provided'}</span>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Farm Details
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Complete information about this farm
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

          {/* Farm Summary */}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <Building2 size={24} />
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  {farm.name}
                </h3>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {farm.farm_code}
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                farm.is_active
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}
            >
              {farm.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          {/* Location */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Location Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Location"
                value={farm.location}
                icon={MapPin}
              />

              <DetailItem
                label="District"
                value={farm.district}
              />

              <DetailItem
                label="Region"
                value={farm.region}
              />
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Farm Information */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Farm Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Farm Size"
                value={
                  farm.size
                    ? `${farm.size} ${farm.size_unit || ''}`
                    : null
                }
              />

              <DetailItem
                label="Contact Person"
                value={farm.contact_person}
                icon={User}
              />

              <DetailItem
                label="Phone Number"
                value={farm.phone}
                icon={Phone}
              />

              <DetailItem
                label="Email Address"
                value={farm.email}
                icon={Mail}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-2 font-semibold text-gray-900 dark:text-gray-100">
              Description
            </h3>

            <p className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {farm.description || 'No description provided.'}
            </p>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Dates */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailItem
              label="Date Created"
              value={formatDate(farm.created_at)}
              icon={Calendar}
            />

            <DetailItem
              label="Last Updated"
              value={formatDate(farm.updated_at)}
              icon={Calendar}
            />
          </div>

        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  )
}

export default ViewFarmModal
