
import { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { useFarms } from '../../../hooks/useFarms'
import { useSpecies } from '../../../hooks/useSpecies'

import {
  updateLivestockFlock,
  type LivestockFlock,
  type UpdateLivestockFlockData,
} from '../../../services/livestockFlocks'

interface EditFlockModalProps {
  flock: LivestockFlock
  onClose: () => void
  onSuccess: () => void
}

const EditFlockModal = ({
  flock,
  onClose,
  onSuccess,
}: EditFlockModalProps) => {
  const { farms, loading: farmsLoading } = useFarms()
  const { species, loading: speciesLoading } = useSpecies()

  const [formData, setFormData] = useState({
    farm_id: flock.farm_id,
    species_id: flock.species_id,
    breed: flock.breed || '',
    male_quantity: String(flock.male_quantity ?? 0),
    female_quantity: String(flock.female_quantity ?? 0),
    purpose: flock.purpose || '',
    date_established: flock.date_established?.split('T')[0] || '',
    notes: flock.notes || '',
  })

  const [submitting, setSubmitting] = useState(false)

  // Calculate total automatically.
  const males =
    formData.male_quantity === '' ? 0 : Number(formData.male_quantity)

  const females =
    formData.female_quantity === '' ? 0 : Number(formData.female_quantity)

  const totalQuantity = males + females

  // Include the current farm/species even if inactive.
  const availableFarms = farms.filter(
    (farm) => farm.is_active || farm.id === flock.farm_id
  )

  const availableSpecies = species.filter(
    (item) =>
      (item.is_active && item.management_type === 'flock') ||
      item.id === flock.species_id
  )

  const dataLoading = farmsLoading || speciesLoading

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleQuantityChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target

    // Allow only non-negative whole numbers.
    if (value !== '' && !/^\d+$/.test(value)) {
      return
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const maleQuantity =
      formData.male_quantity === '' ? 0 : Number(formData.male_quantity)

    const femaleQuantity =
      formData.female_quantity === '' ? 0 : Number(formData.female_quantity)

    if (
      !Number.isInteger(maleQuantity) ||
      !Number.isInteger(femaleQuantity) ||
      maleQuantity < 0 ||
      femaleQuantity < 0
    ) {
      toast.error('Male and female quantities must be non-negative whole numbers.')
      return
    }

    const total = maleQuantity + femaleQuantity

    if (total <= 0) {
      toast.error('Please enter at least one animal.')
      return
    }

    if (!formData.farm_id || !formData.species_id) {
      toast.error('Please select a farm and species.')
      return
    }

    const payload: UpdateLivestockFlockData = {
      farm_id: formData.farm_id,
      species_id: formData.species_id,
      total_quantity: total,
      male_quantity: maleQuantity,
      female_quantity: femaleQuantity,
      breed: formData.breed.trim() || undefined,
      purpose: formData.purpose.trim() || undefined,
      date_established: formData.date_established || undefined,
      notes: formData.notes.trim() || undefined,
    }

    try {
      setSubmitting(true)

      await updateLivestockFlock(flock.id, payload)

      toast.success('Animal group updated successfully.')
      onSuccess()
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          'Failed to update animal group.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Edit Animal Group
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update the information for {flock.flock_code}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        {dataLoading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-gray-500 dark:text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            Loading farms and species...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Group Code */}
              <div>
                <label className={labelClass}>Group Code</label>
                <input
                  value={flock.flock_code}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-gray-100 dark:bg-gray-800`}
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Automatically generated by the system.
                </p>
              </div>

              {/* Farm */}
              <div>
                <label className={labelClass}>Farm *</label>
                <select
                  name="farm_id"
                  value={formData.farm_id}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select farm</option>
                  {availableFarms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Species */}
              <div>
                <label className={labelClass}>Species *</label>
                <select
                  name="species_id"
                  value={formData.species_id}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select species</option>
                  {availableSpecies.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Breed */}
              <div>
                <label className={labelClass}>Breed</label>
                <input
                  name="breed"
                  value={formData.breed}
                  onChange={handleChange}
                  placeholder="e.g. Sasso"
                  className={inputClass}
                />
              </div>

              {/* Male Quantity */}
              <div>
                <label className={labelClass}>Male Quantity</label>
                <input
                  type="number"
                  name="male_quantity"
                  value={formData.male_quantity}
                  onChange={handleQuantityChange}
                  min="0"
                  step="1"
                  placeholder="Enter male quantity"
                  className={inputClass}
                />
              </div>

              {/* Female Quantity */}
              <div>
                <label className={labelClass}>Female Quantity</label>
                <input
                  type="number"
                  name="female_quantity"
                  value={formData.female_quantity}
                  onChange={handleQuantityChange}
                  min="0"
                  step="1"
                  placeholder="Enter female quantity"
                  className={inputClass}
                />
              </div>

              {/* Total Quantity */}
              <div>
                <label className={labelClass}>Total Animals</label>
                <input
                  type="number"
                  value={totalQuantity}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-gray-100 font-semibold dark:bg-gray-800`}
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Automatically calculated from male and female quantities.
                </p>
              </div>

              {/* Purpose */}
              <div>
                <label className={labelClass}>Purpose</label>
                <select
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select purpose</option>
                  <option value="Layers">Layers</option>
                  <option value="Broilers">Broilers</option>
                  <option value="Breeding">Breeding</option>
                  <option value="Meat Production">Meat Production</option>
                  <option value="Egg Production">Egg Production</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Date Established */}
              <div>
                <label className={labelClass}>Date Established</label>
                <input
                  type="date"
                  name="date_established"
                  value={formData.date_established}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Population Summary */}
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-900/20">
              <p className="mb-3 text-sm font-semibold text-green-800 dark:text-green-300">
                Updated Group Population
              </p>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xs text-blue-700 dark:text-blue-400">
                    Male
                  </p>
                  <p className="mt-1 text-lg font-bold text-blue-800 dark:text-blue-300">
                    {males.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-pink-700 dark:text-pink-400">
                    Female
                  </p>
                  <p className="mt-1 text-lg font-bold text-pink-800 dark:text-pink-300">
                    {females.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    Total
                  </p>
                  <p className="mt-1 text-lg font-bold text-green-800 dark:text-green-300">
                    {totalQuantity.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className={labelClass}>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Additional information about this animal group..."
                className={inputClass}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || dataLoading || totalQuantity <= 0}
                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default EditFlockModal
