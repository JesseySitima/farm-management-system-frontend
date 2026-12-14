
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { X, Loader2, Search, Package, Check, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { createSpecies } from '../../../../src/services/species'
import { useProducts } from '../../../hooks/useProducts'

interface CreateSpeciesModalProps {
  onClose: () => void
  onSuccess: () => void
}

function CreateSpeciesModal({
  onClose,
  onSuccess,
}: CreateSpeciesModalProps) {
  const { products, loading: productsLoading, error: productsError } = useProducts()

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    management_type: 'individual' as 'individual' | 'flock',
    description: '',
  })

  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [productSearch, setProductSearch] = useState('')
  const [showProducts, setShowProducts] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const activeProducts = useMemo(
    () => products.filter((product) => product.is_active),
    [products]
  )

  const filteredProducts = useMemo(() => {
    const search = productSearch.toLowerCase().trim()

    if (!search) return activeProducts

    return activeProducts.filter((product) =>
      [
        product.name,
        product.product_code,
        product.unit_of_measure,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(search))
    )
  }, [activeProducts, productSearch])

  const selectedProductDetails = useMemo(
    () =>
      activeProducts.filter((product) =>
        selectedProducts.includes(product.id)
      ),
    [activeProducts, selectedProducts]
  )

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
    setSelectedProducts((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    )
  }

  const removeProduct = (productId: string) => {
    setSelectedProducts((previous) =>
      previous.filter((id) => id !== productId)
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (productsLoading) {
      toast.error('Please wait while products are loading.')
      return
    }

    if (productsError) {
      toast.error('Unable to load products. Please try again.')
      return
    }

    try {
      setSubmitting(true)

      await createSpecies({
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        management_type: formData.management_type,
        product_ids: selectedProducts,
        ...(formData.description.trim() && {
          description: formData.description.trim(),
        }),
      })

      toast.success('Species registered successfully.')
      onSuccess()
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
          'Failed to register species. Please try again.'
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
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Register Species
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Add a livestock species and associate its products.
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
        <form
          onSubmit={handleSubmit}
          className="space-y-5 overflow-y-auto p-6"
        >
          {/* Species Name */}
          <div>
            <label className={labelClass}>
              Species Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Goat, Chicken, Cattle"
              required
              className={inputClass}
            />
          </div>

          {/* Species Code */}
          <div>
            <label className={labelClass}>
              Species Code <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g. GOT, CHK, CAT"
              required
              className={inputClass}
            />

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Use a short, unique code to identify this species.
            </p>
          </div>

          {/* Management Type */}
          <div>
            <label className={labelClass}>
              Management Type <span className="text-red-500">*</span>
            </label>

            <select
              name="management_type"
              value={formData.management_type}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="individual">Individual</option>
              <option value="flock">Flock</option>
            </select>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Individual: animals are registered and tracked separately.
              Flock: animals are managed as a group.
            </p>
          </div>

          {/* Associated Products */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-700">

            <button
              type="button"
              onClick={() => setShowProducts(!showProducts)}
              className="flex w-full items-center justify-between p-4 text-left"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-green-700 dark:text-green-400"
                  />

                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Associated Products
                  </span>

                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/40 dark:text-green-300">
                    {selectedProducts.length} selected
                  </span>
                </div>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Select the products that can be obtained from this species.
                </p>
              </div>

              <ChevronDown
                size={18}
                className={`text-gray-500 transition-transform ${
                  showProducts ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showProducts && (
              <div className="space-y-3 border-t border-gray-200 p-4 dark:border-gray-700">

                {/* Search */}
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    value={productSearch}
                    onChange={(event) => setProductSearch(event.target.value)}
                    placeholder="Search products..."
                    className={`${inputClass} pl-10`}
                  />
                </div>

                {/* Selected Products */}
                {selectedProductDetails.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                      Selected products
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {selectedProductDetails.map((product) => (
                        <span
                          key={product.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-medium text-green-800 dark:bg-green-900/40 dark:text-green-300"
                        >
                          {product.name}

                          <button
                            type="button"
                            onClick={() => removeProduct(product.id)}
                            className="rounded-full hover:text-red-600"
                            aria-label={`Remove ${product.name}`}
                          >
                            <X size={13} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Product List */}
                <div className="max-h-52 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700">

                  {productsLoading ? (
                    <div className="flex items-center justify-center gap-2 p-6 text-sm text-gray-500">
                      <Loader2 size={17} className="animate-spin" />
                      Loading products...
                    </div>
                  ) : productsError ? (
                    <div className="p-5 text-center text-sm text-red-600 dark:text-red-400">
                      {productsError}
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="p-6 text-center">
                      <Package
                        size={25}
                        className="mx-auto mb-2 text-gray-400"
                      />

                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {activeProducts.length === 0
                          ? 'No active products available'
                          : 'No matching products found'}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {activeProducts.length === 0
                          ? 'Register products first before associating them with species.'
                          : 'Try searching with a different product name or code.'}
                      </p>
                    </div>
                  ) : (
                    filteredProducts.map((product) => {
                      const selected = selectedProducts.includes(product.id)

                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => toggleProduct(product.id)}
                          className={`flex w-full items-center justify-between border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/70 ${
                            selected
                              ? 'bg-green-50 dark:bg-green-900/10'
                              : ''
                          }`}
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {product.name}
                            </p>

                            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                              {product.product_code}
                              {product.unit_of_measure &&
                                ` • ${product.unit_of_measure}`}
                            </p>
                          </div>

                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border ${
                              selected
                                ? 'border-green-700 bg-green-700 text-white'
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

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  You can select multiple products. These associations will
                  determine which products are available when recording
                  product collections.
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className={labelClass}>
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter a short description..."
              rows={3}
              className={inputClass}
            />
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
              {submitting && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {submitting ? 'Registering...' : 'Register Species'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateSpeciesModal
