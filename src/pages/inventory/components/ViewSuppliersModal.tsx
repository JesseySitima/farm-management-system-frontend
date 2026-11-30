
import {
  X,
  Truck,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Calendar,
  Hash,
  CheckCircle,
  XCircle,
} from 'lucide-react'

import type { Supplier } from '../../../services/suppliers'

interface ViewSupplierModalProps {
  supplier: Supplier
  onClose: () => void
}

function ViewSupplierModal({
  supplier,
  onClose,
}: ViewSupplierModalProps) {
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
    value: string | null | undefined
    icon: typeof Truck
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <Truck size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Supplier Details
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View supplier information
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
          {/* Supplier Identity */}
          <div className="flex flex-col gap-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {supplier.name}
              </h3>

              <div className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Hash size={14} />
                {supplier.supplier_code}
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                supplier.is_active
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}
            >
              {supplier.is_active ? (
                <CheckCircle size={14} />
              ) : (
                <XCircle size={14} />
              )}

              {supplier.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Contact Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Contact Person"
                value={supplier.contact_person}
                icon={User}
              />

              <DetailItem
                label="Phone Number"
                value={supplier.phone}
                icon={Phone}
              />

              <DetailItem
                label="Email Address"
                value={supplier.email}
                icon={Mail}
              />

              <DetailItem
                label="Address"
                value={supplier.address}
                icon={MapPin}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
              Additional Information
            </h3>

            <DetailItem
              label="Description"
              value={supplier.description}
              icon={FileText}
            />
          </div>

          {/* Record Information */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Record Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Date Created"
                value={formatDate(supplier.created_at)}
                icon={Calendar}
              />

              <DetailItem
                label="Last Updated"
                value={formatDate(supplier.updated_at)}
                icon={Calendar}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-700">
          <button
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

export default ViewSupplierModal
