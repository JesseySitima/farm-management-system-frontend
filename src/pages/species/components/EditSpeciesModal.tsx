
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import {
  updateSpecies,
  type Species,
} from '../../../services/species'

interface EditSpeciesModalProps {
  species: Species
  onClose: () => void
  onSuccess: () => void
}

function EditSpeciesModal({
  species,
  onClose,
  onSuccess,
}: EditSpeciesModalProps) {
  const [formData, setFormData] = useState({
    name: species.name,
    code: species.code,
    management_type: species.management_type,
    description: species.description || '',
    is_active: species.is_active,
  })

  const [submitting, setSubmitting] = useState(false)

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formData.name.trim() || !formData.code.trim()) {
      toast.error('Please enter the species name and code.')
      return
    }

    try {
      setSubmitting(true)

      await updateSpecies(species.id, {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        management_type: formData.management_type,
        description: formData.description.trim() || undefined,
        is_active: formData.is_active,
      })

      toast.success('Species updated successfully.')
      await onSuccess()
      onClose()
    } catch (err) {
      const error = err as {
        response?: {
          data?: {
            message?: string
          }
        }
      }

      toast.error(
        error.response?.data?.message ||
          'Failed to update species. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Edit Species
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update species information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          <div>
            <label className={labelClass}>Species Name *</label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Goat, Chicken, Cattle"
              required
              disabled={submitting}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Species Code *</label>

            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g. GOT, CHK, CAT"
              required
              disabled={submitting}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Management Type *</label>

            <select
              name="management_type"
              value={formData.management_type}
              onChange={handleChange}
              required
              disabled={submitting}
              className={inputClass}
            >
              <option value="individual">Individual</option>
              <option value="flock">Flock</option>
            </select>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Individual: animals are tracked separately. Flock: animals are managed as a group.
            </p>
          </div>

          <div>
            <label className={labelClass}>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter a short description..."
              rows={3}
              disabled={submitting}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Active Status */}
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Species Status
                </p>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {formData.is_active
                    ? 'This species is currently active.'
                    : 'This species is currently inactive.'}
                </p>
              </div>

              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    is_active: event.target.checked,
                  }))
                }
                disabled={submitting}
                className="h-5 w-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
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
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditSpeciesModal
