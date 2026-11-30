
import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  X,
  Package,
  Loader2,
  CheckCircle,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  updateProduct,
  type Product,
} from '../../../services/product'

interface EditProductModalProps {
  product: Product
  onClose: () => void
  onSuccess: () => void
}

const EditProductModal = ({
  product,
  onClose,
  onSuccess,
}: EditProductModalProps) => {
  const [name, setName] = useState(product.name)
  const [unitOfMeasure, setUnitOfMeasure] = useState(
    product.unit_of_measure
  )
  const [description, setDescription] = useState(
    product.description || ''
  )
  const [isActive, setIsActive] = useState(product.is_active)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim() || !unitOfMeasure.trim()) {
      toast.error('Please enter the product name and unit of measure.')
      return
    }

    try {
      setSaving(true)

      await updateProduct(product.id, {
        name: name.trim(),
        unit_of_measure: unitOfMeasure.trim(),
        description: description.trim() || undefined,
        is_active: isActive,
      })

      toast.success('Product updated successfully.')

      await onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || 'Failed to update product.'
      )
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-1 focus:ring-green-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-500'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <Package size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Edit Product
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Update product information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-5">

            {/* Product Code */}
            <div>
              <label className={labelClass}>
                Product Code
              </label>

              <input
                type="text"
                value={product.product_code}
                disabled
                className={`${inputClass} bg-gray-50 dark:bg-gray-800/50`}
              />

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Product codes cannot be changed.
              </p>
            </div>

            {/* Product Name */}
            <div>
              <label className={labelClass}>
                Product Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={name}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setName(event.target.value)
                }
                placeholder="e.g. Eggs, Fresh Milk, Goat Meat"
                required
                disabled={saving}
                className={inputClass}
              />
            </div>

            {/* Unit of Measure */}
            <div>
              <label className={labelClass}>
                Unit of Measure <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={unitOfMeasure}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setUnitOfMeasure(event.target.value)
                }
                placeholder="e.g. pieces, litres, kg, trays"
                required
                disabled={saving}
                className={inputClass}
              />
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>
                Description
              </label>

              <textarea
                value={description}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                  setDescription(event.target.value)
                }
                rows={3}
                placeholder="Optional product description..."
                disabled={saving}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Status */}
            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    Product Status
                  </p>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {isActive
                      ? 'This product is currently active.'
                      : 'This product is currently inactive.'}
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  disabled={saving}
                  className="h-5 w-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
              </label>

              <div className="mt-2 flex items-center gap-2 text-xs">
                <CheckCircle
                  size={14}
                  className={
                    isActive ? 'text-green-600' : 'text-gray-400'
                  }
                />

                <span className="text-gray-600 dark:text-gray-400">
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-gray-200 p-5 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProductModal
