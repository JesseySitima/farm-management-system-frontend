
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
    flock_code: flock.flock_code,
    breed: flock.breed || '',
    total_quantity: String(flock.total_quantity),
    male_quantity: String(flock.male_quantity ?? 0),
    female_quantity: String(flock.female_quantity ?? 0),
    purpose: flock.purpose || '',
    date_established: flock.date_established?.split('T')[0] || '',
    notes: flock.notes || '',
  })

  const [submitting, setSubmitting] = useState(false)

  // Include the flock's current farm/species even if they are inactive.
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const total = Number(formData.total_quantity)
    const males = formData.male_quantity === ''
      ? 0
      : Number(formData.male_quantity)
    const females = formData.female_quantity === ''
      ? 0
      : Number(formData.female_quantity)

    if (!Number.isInteger(total) || total <= 0) {
      toast.error('Total quantity must be a positive whole number.')
      return
    }

    if (
      !Number.isInteger(males) ||
      !Number.isInteger(females) ||
      males < 0 ||
      females < 0
    ) {
      toast.error('Male and female quantities must be whole numbers.')
      return
    }

    if (males + females > total) {
      toast.error(
        'Male and female quantities cannot exceed the total quantity.'
      )
      return
    }

    const payload: UpdateLivestockFlockData = {
      farm_id: formData.farm_id,
      species_id: formData.species_id,
      flock_code: formData.flock_code.trim(),
      total_quantity: total,
      breed: formData.breed.trim() || undefined,
      male_quantity: males,
      female_quantity: females,
      purpose: formData.purpose.trim() || undefined,
      date_established: formData.date_established || undefined,
      notes: formData.notes.trim() || undefined,
    }

    try {
      setSubmitting(true)

      await updateLivestockFlock(flock.id, payload)

      toast.success('Flock updated successfully.')
      onSuccess()
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || 'Failed to update flock.'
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
              Edit Livestock Flock
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update the information for {flock.flock_code}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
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

              {/* Flock Code */}
              <div>
                <label className={labelClass}>Flock Code *</label>
                <input
                  name="flock_code"
                  value={formData.flock_code}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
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

              {/* Total */}
              <div>
                <label className={labelClass}>Total Quantity *</label>
                <input
                  type="number"
                  name="total_quantity"
                  value={formData.total_quantity}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  required
                  className={inputClass}
                />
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

              {/* Male quantity */}
              <div>
                <label className={labelClass}>Male Quantity</label>
                <input
                  type="number"
                  name="male_quantity"
                  value={formData.male_quantity}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  className={inputClass}
                />
              </div>

              {/* Female quantity */}
              <div>
                <label className={labelClass}>Female Quantity</label>
                <input
                  type="number"
                  name="female_quantity"
                  value={formData.female_quantity}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  className={inputClass}
                />
              </div>

              {/* Date established */}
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

            {/* Notes */}
            <div>
              <label className={labelClass}>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Additional information about this flock..."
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
                disabled={submitting || dataLoading}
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
