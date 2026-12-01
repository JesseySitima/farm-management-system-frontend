
import { X, Syringe, CalendarDays, Package, HeartPulse } from 'lucide-react'
import type { VaccinationRecord } from '../../../services/vaccinationRecords'

interface ViewVaccinationModalProps {
  record: VaccinationRecord
  onClose: () => void
}

function ViewVaccinationModal({
  record,
  onClose,
}: ViewVaccinationModalProps) {
  const animalName = record.livestock
    ? `Animal: ${record.livestock.animal_code}`
    : record.livestock_flocks
      ? `Flock: ${record.livestock_flocks.flock_code}`
      : 'Not specified'

  const formatDate = (date?: string | null) => {
    if (!date) return 'Not specified'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const formatValue = (value?: string | number | null) =>
    value === null || value === undefined || value === ''
      ? 'Not specified'
      : value

  const labelClass =
    'text-xs text-gray-500 dark:text-gray-400'

  const valueClass =
    'text-sm font-medium text-gray-900 dark:text-gray-100 mt-1'

  const Detail = ({
    label,
    value,
  }: {
    label: string
    value: string | number
  }) => (
    <div>
      <p className={labelClass}>{label}</p>
      <p className={valueClass}>{value}</p>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-gray-900 shadow-xl">

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 dark:bg-green-900/30 p-2 text-green-700 dark:text-green-400">
              <Syringe size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Vaccination Details
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Complete vaccination record information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-7">

          {/* General Information */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <HeartPulse size={18} className="text-green-600" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                General Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Detail
                label="Farm"
                value={formatValue(record.farms?.name)}
              />
              <Detail
                label="Farm Code"
                value={formatValue(record.farms?.farm_code)}
              />
              <Detail
                label="Vaccination Date"
                value={formatDate(record.vaccination_date)}
              />
              <Detail
                label="Vaccination Target"
                value={animalName}
              />
              <Detail
                label="Animals Vaccinated"
                value={record.animals_vaccinated}
              />
              <Detail
                label="Administered By"
                value={formatValue(record.administered_by)}
              />
            </div>
          </section>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Vaccine Information */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Package size={18} className="text-blue-600" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                Vaccine Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Detail
                label="Vaccine / Inventory Item"
                value={formatValue(record.inventory_items?.name)}
              />
              <Detail
                label="Item Code"
                value={formatValue(record.inventory_items?.item_code)}
              />
              <Detail
                label="Quantity Used"
                value={`${record.quantity_used} ${record.inventory_items?.unit_of_measure || ''}`}
              />
              <Detail
                label="Dosage"
                value={formatValue(record.dosage)}
              />
              <Detail
                label="Administration Method"
                value={formatValue(record.administration_method)}
              />
              <Detail
                label="Batch Number"
                value={formatValue(record.batch_number)}
              />
              <Detail
                label="Expiry Date"
                value={formatDate(record.expiry_date)}
              />
            </div>
          </section>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Follow-up */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays size={18} className="text-amber-600" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                Follow-up Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Detail
                label="Next Vaccination Due"
                value={formatDate(record.next_due_date)}
              />
              <Detail
                label="Record Created"
                value={formatDate(record.created_at)}
              />
            </div>
          </section>

          {/* Notes */}
          {record.notes && (
            <section>
              <p className={labelClass}>Additional Notes</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-wrap">
                {record.notes}
              </p>
            </section>
          )}

        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 dark:border-gray-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 dark:bg-gray-800 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  )
}

export default ViewVaccinationModal
