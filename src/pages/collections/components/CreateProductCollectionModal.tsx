
import { useState } from 'react'
import { toast } from 'sonner'
import { X } from 'lucide-react'
import { useFarms } from '../../../hooks/useFarms'
import { useProducts } from '../../../hooks/useProducts'
import { useSpecies } from '../../../hooks/useSpecies'
import {
  createProductCollection,
  type CreateProductCollectionData,
} from '../../../services/productCollections'

interface CreateProductCollectionModalProps {
  onClose: () => void
  onSuccess: () => void
}

const CreateProductCollectionModal = ({
  onClose,
  onSuccess,
}: CreateProductCollectionModalProps) => {
  const { farms } = useFarms()
  const { products } = useProducts()
  const { species, loading: speciesLoading } = useSpecies()

  const [farmId, setFarmId] = useState('')
  const [productId, setProductId] = useState('')
  const [speciesId, setSpeciesId] = useState('')
  const [collectionDate, setCollectionDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [quantity, setQuantity] = useState('')
  const [rejectedQuantity, setRejectedQuantity] = useState('0')
  const [qualityGrade, setQualityGrade] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const activeFarms = farms.filter((farm) => farm.is_active)

  const activeProducts = products.filter(
    (product) => product.is_active
  )

  const activeSpecies = species.filter(
    (item) => item.is_active
  )

  const selectedProduct = activeProducts.find(
    (product) => product.id === productId
  )

  const selectedSpecies = activeSpecies.find(
    (item) => item.id === speciesId
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const collectedQuantity = Number(quantity)
    const rejected = Number(rejectedQuantity)

    if (!farmId || !productId || !speciesId || !collectionDate) {
      toast.error('Please complete all required fields.')
      return
    }

    if (!Number.isFinite(collectedQuantity) || collectedQuantity <= 0) {
      toast.error('Collected quantity must be greater than zero.')
      return
    }

    if (!Number.isFinite(rejected) || rejected < 0) {
      toast.error('Rejected quantity cannot be negative.')
      return
    }

    if (rejected > collectedQuantity) {
      toast.error('Rejected quantity cannot exceed collected quantity.')
      return
    }

    const collectionData: CreateProductCollectionData = {
      farm_id: farmId,
      product_id: productId,
      species_id: speciesId,
      collection_date: collectionDate,
      quantity: collectedQuantity,
      rejected_quantity: rejected,
      ...(qualityGrade.trim()
        ? { quality_grade: qualityGrade.trim() }
        : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    }

    try {
      setSubmitting(true)

      await createProductCollection(collectionData)

      toast.success('Product collection recorded successfully.')
      onSuccess()
      onClose()
    } catch {
      toast.error('Failed to record product collection.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900/30'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Record Product Collection
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Record products collected from a particular species on your farm.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          {/* Farm, Product and Species */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* Farm */}
            <div>
              <label className={labelClass}>Farm *</label>
              <select
                required
                value={farmId}
                onChange={(e) => setFarmId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select farm</option>
                {activeFarms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    {farm.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Product */}
            <div>
              <label className={labelClass}>Product *</label>
              <select
                required
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select product</option>
                {activeProducts.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Species */}
            <div className="sm:col-span-2">
              <label className={labelClass}>Species *</label>
              <select
                required
                value={speciesId}
                onChange={(e) => setSpeciesId(e.target.value)}
                disabled={speciesLoading}
                className={inputClass}
              >
                <option value="">
                  {speciesLoading
                    ? 'Loading species...'
                    : 'Select species'}
                </option>

                {activeSpecies.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Product Information */}
          {selectedProduct && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-900/50 dark:bg-green-900/10">
              <p className="text-sm font-medium text-green-800 dark:text-green-300">
                Selected product: {selectedProduct.name}
              </p>
              <p className="mt-1 text-xs text-green-700 dark:text-green-400">
                Unit of measure: {selectedProduct.unit_of_measure}
              </p>
            </div>
          )}

          {/* Selected Species Information */}
          {selectedSpecies && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-900/10">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                Selected species: {selectedSpecies.name}
              </p>
              <p className="mt-1 text-xs text-blue-700 dark:text-blue-400">
                Code: {selectedSpecies.code} · Management type:{' '}
                {selectedSpecies.management_type === 'flock'
                  ? 'Flock managed'
                  : 'Individually managed'}
              </p>
            </div>
          )}

          {/* Collection Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* Collection Date */}
            <div>
              <label className={labelClass}>Collection Date *</label>
              <input
                type="date"
                required
                value={collectionDate}
                onChange={(e) => setCollectionDate(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Quantity */}
            <div>
              <label className={labelClass}>
                Quantity Collected *
                {selectedProduct?.unit_of_measure
                  ? ` (${selectedProduct.unit_of_measure})`
                  : ''}
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                className={inputClass}
              />
            </div>

            {/* Rejected Quantity */}
            <div>
              <label className={labelClass}>Rejected Quantity</label>
              <input
                type="number"
                min="0"
                step="any"
                value={rejectedQuantity}
                onChange={(e) => setRejectedQuantity(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Quality Grade */}
            <div>
              <label className={labelClass}>Quality Grade</label>
              <select
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                className={inputClass}
              >
                <option value="">Select quality grade</option>
                <option value="Grade A">Small</option>
                <option value="Grade B">Medium</option>
                <option value="Grade C">Large</option>
                <option value="Not Graded">Not Graded</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={labelClass}>Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional collection details..."
              className={inputClass}
            />
          </div>

          {/* Footer */}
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
              disabled={submitting || speciesLoading}
              className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Recording...' : 'Record Collection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateProductCollectionModal
