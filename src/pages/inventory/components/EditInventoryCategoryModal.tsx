
import { useState, type FormEvent } from 'react'
import { X, Tags, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import {
  updateInventoryCategory,
  type InventoryCategory,
} from '../../../services/inventoryCategories'

interface EditInventoryCategoryModalProps {
  category: InventoryCategory
  onClose: () => void
  onSuccess: () => void | Promise<void>
}

const EditInventoryCategoryModal = ({
  category,
  onClose,
  onSuccess,
}: EditInventoryCategoryModalProps) => {
  const [name, setName] = useState(category.name)
  const [description, setDescription] = useState(category.description || '')
  const [isActive, setIsActive] = useState(category.is_active)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim()) {
      toast.error('Please enter a category name.')
      return
    }

    try {
      setSaving(true)

      await updateInventoryCategory(category.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        is_active: isActive,
      })

      toast.success('Inventory category updated successfully.')

      await onSuccess()
      onClose()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update inventory category.'

      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={saving ? undefined : onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
              <Tags size={21} className="text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Edit Inventory Category
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Update category information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 dark:hover:text-gray-200"
          >
            <X size={21} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Category Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Feeds, Medicines, Equipment"
                maxLength={100}
                required
                disabled={saving}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40 dark:disabled:bg-gray-800"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Briefly describe this inventory category..."
                rows={4}
                maxLength={500}
                disabled={saving}
                className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40 dark:disabled:bg-gray-800"
              />

              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Maximum 500 characters.
              </p>
            </div>

            {/* Active status */}
            <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-800">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Category Status
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Determine whether this category is available for use.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                disabled={saving}
                onClick={() => setIsActive((previous) => !previous)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  isActive ? 'bg-green-700' : 'bg-gray-300 dark:bg-gray-600'
                } disabled:opacity-50`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                    isActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Current status: {isActive ? 'Active' : 'Inactive'}
            </p>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 rounded-b-xl border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-800/50">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditInventoryCategoryModal
