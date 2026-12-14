
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { X, Loader2, Search, Package, Check } from 'lucide-react'
import { toast } from 'sonner'

import {
  updateSpecies,
  type Species,
} from '../../../services/species'
import { useProducts } from '../../../hooks/useProducts'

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
  const { products, loading: productsLoading, error: productsError } = useProducts()

  const [formData, setFormData] = useState({
    name: species.name,
    code: species.code,
    management_type: species.management_type,
    description: species.description || '',
    is_active: species.is_active,
  })

  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(
    species.products?.map((product) => product.id) || []
  )

  const [productSearch, setProductSearch] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const activeProducts = useMemo(
    () => products.filter((product) => product.is_active),
    [products]
  )

  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase()

    if (!search) return activeProducts

    return activeProducts.filter((product) =>
      [
        product.name,
        product.product_code,
        product.unit_of_measure,
      ].some((value) => value?.toLowerCase().includes(search))
    )
  }, [activeProducts, productSearch])

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const toggleProduct = (productId: string) => {
    setSelectedProductIds((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    )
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
        product_ids: selectedProductIds,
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
      <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Edit Species
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update species information and associated products.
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
        <form onSubmit={handleSubmit} className="max-h-[calc(90vh-80px)] space-y-5 overflow-y-auto p-6">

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

          {/* Associated Products */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className={labelClass}>Associated Products</label>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {selectedProductIds.length} selected
              </span>
            </div>

            <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
              Select the products that can be produced or collected from this species.
            </p>

            <div className="relative mb-3">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
                placeholder="Search products..."
                disabled={submitting || productsLoading}
                className={`${inputClass} pl-9`}
              />
            </div>

            <div className="max-h-56 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700">
              {productsLoading ? (
                <div className="flex items-center justify-center gap-2 p-6 text-sm text-gray-500 dark:text-gray-400">
                  <Loader2 size={17} className="animate-spin" />
                  Loading products...
                </div>
              ) : productsError ? (
                <p className="p-4 text-sm text-red-600 dark:text-red-400">
                  {productsError}
                </p>
              ) : filteredProducts.length === 0 ? (
                <p className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
                  {activeProducts.length === 0
                    ? 'No active products available.'
                    : 'No products match your search.'}
                </p>
              ) : (
                filteredProducts.map((product) => {
                  const selected = selectedProductIds.includes(product.id)

                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => toggleProduct(product.id)}
                      disabled={submitting}
                      className={`flex w-full items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60 ${
                        selected ? 'bg-green-50 dark:bg-green-900/10' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Package
                          size={18}
                          className="shrink-0 text-gray-400"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {product.product_code}
                            {product.unit_of_measure
                              ? ` • ${product.unit_of_measure}`
                              : ''}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? 'border-green-600 bg-green-600 text-white'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {selected && <Check size={13} />}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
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
              disabled={submitting || productsLoading || !!productsError}
              className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditSpeciesModal
