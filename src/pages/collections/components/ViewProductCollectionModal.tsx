
import {
  X,
  Package,
  Building2,
  Calendar,
  Hash,
  Layers,
  ClipboardList,
  CheckCircle,
  XCircle,
  FileText,
  UserRound,
  Bird
} from 'lucide-react'

import type { useProductCollections } from '../../../hooks/useProductCollections'

type ProductCollection = ReturnType<
  typeof useProductCollections
>['collections'][number]

interface ViewProductCollectionModalProps {
  collection: ProductCollection
  onClose: () => void
}

function ViewProductCollectionModal({
  collection,
  onClose,
}: ViewProductCollectionModalProps) {
  const collected = Number(collection.quantity || 0)
  const rejected = Number(collection.rejected_quantity || 0)
  const accepted = collected - rejected

  const recorderName = collection.recorder
    ? `${collection.recorder.first_name} ${collection.recorder.last_name}`.trim()
    : 'Not available'

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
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
    icon: typeof Package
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <Package size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Product Collection Details
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                View collected product information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="max-h-[calc(90vh-145px)] space-y-6 overflow-y-auto p-6">
          {/* COLLECTION IDENTITY */}
          <div className="flex flex-col gap-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {collection.products?.name || 'Product Collection'}
              </h3>

              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Calendar size={14} />
                Collected on {formatDate(collection.collection_date)}
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <CheckCircle size={14} />
              Recorded
            </span>
          </div>

          {/* PRODUCT INFORMATION */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Product Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Product"
                value={collection.products?.name}
                icon={Package}
              />

              <DetailItem
                label="Product Code"
                value={collection.products?.product_code}
                icon={Hash}
              />

              <DetailItem
                label="Species"
                value={collection.species?.name}
                icon={Bird}
              />

              <DetailItem
                label="Unit of Measurement"
                value={collection.products?.unit_of_measure}
                icon={ClipboardList}
              />
            </div>
          </div>

          {/* FARM AND SOURCE INFORMATION */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Collection Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Farm"
                value={collection.farms?.name}
                icon={Building2}
              />

              <DetailItem
                label="Farm Code"
                value={collection.farms?.farm_code}
                icon={Hash}
              />

              <DetailItem
                label="Collection Date"
                value={formatDate(collection.collection_date)}
                icon={Calendar}
              />

              <DetailItem
                label="Source"
                value={
                  collection.livestock_flocks
                    ? `Flock: ${collection.livestock_flocks.flock_code}`
                    : collection.livestock
                      ? `Animal: ${collection.livestock.animal_code}`
                      : 'Not specified'
                }
                icon={Layers}
              />
            </div>
          </div>

          {/* RECORDING INFORMATION */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Recording Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Recorded By"
                value={recorderName}
                icon={UserRound}
              />
            </div>
          </div>

          {/* QUANTITY SUMMARY */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Collection Summary
              </h3>

              <span className="text-xs text-gray-500 dark:text-gray-400">
                {collection.products?.unit_of_measure || 'Units'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <QuantityCard
                label="Total Collected"
                value={collected}
                icon={<Package size={19} />}
                color="blue"
              />

              <QuantityCard
                label="Accepted"
                value={accepted}
                icon={<CheckCircle size={19} />}
                color="green"
              />

              <QuantityCard
                label="Rejected"
                value={rejected}
                icon={<XCircle size={19} />}
                color="red"
              />
            </div>
          </div>

         

          {/* NOTES */}
          {collection.notes && (
            <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                Additional Notes
              </h3>

              <DetailItem
                label="Collection Notes"
                value={collection.notes}
                icon={FileText}
              />
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-700">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

// QUANTITY CARD
interface QuantityCardProps {
  label: string
  value: number
  icon: React.ReactNode
  color: 'blue' | 'green' | 'red'
}

const QuantityCard = ({
  label,
  value,
  icon,
  color,
}: QuantityCardProps) => {
  const styles = {
    blue: {
      container: 'bg-blue-50 dark:bg-blue-900/20',
      icon: 'text-blue-600 dark:text-blue-400',
      value: 'text-gray-900 dark:text-white',
    },
    green: {
      container: 'bg-green-50 dark:bg-green-900/20',
      icon: 'text-green-600 dark:text-green-400',
      value: 'text-green-700 dark:text-green-400',
    },
    red: {
      container: 'bg-red-50 dark:bg-red-900/20',
      icon: 'text-red-600 dark:text-red-400',
      value: 'text-red-600 dark:text-red-400',
    },
  }

  return (
    <div className={`rounded-lg p-4 ${styles[color].container}`}>
      <div className={`mb-3 ${styles[color].icon}`}>
        {icon}
      </div>

      <p className={`text-xl font-bold ${styles[color].value}`}>
        {value.toLocaleString()}
      </p>

      <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </p>
    </div>
  )
}

export default ViewProductCollectionModal
