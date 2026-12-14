
import { useState } from 'react'
import { toast } from 'sonner'
import axios from 'axios'
import { X, PackageMinus, Loader2 } from 'lucide-react'

import { useFarms } from '../../../hooks/useFarms'
import { useInventoryItems } from '../../../hooks/useInventoryItems'
import { useStockActions } from '../../../hooks/useStockActions'
import type { StockBalance } from '../../../services/stockMovements'
import SearchableSelect from '../../../components/SearchableSelect'

interface IssueStockModalProps {
  balances: StockBalance[]
  onClose: () => void
  onSuccess: () => void
}

const getLocalDate = () => {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split('T')[0]
}

const IssueStockModal = ({
  balances,
  onClose,
  onSuccess,
}: IssueStockModalProps) => {
  const { farms } = useFarms()
  const { items } = useInventoryItems()
  const { issuing, submitStockIssue } = useStockActions()

  const [farmId, setFarmId] = useState('')
  const [inventoryItemId, setInventoryItemId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [movementDate, setMovementDate] = useState(getLocalDate())
  const [referenceType, setReferenceType] = useState('')
  const [referenceId, setReferenceId] = useState('')
  const [notes, setNotes] = useState('')

  const selectedBalance = balances.find(
    (balance) =>
      balance.farm_id === farmId &&
      balance.inventory_item_id === inventoryItemId
  )

  const availableStock = selectedBalance?.current_stock ?? 0

  const selectedItem = items.find(
    (item) => item.id === inventoryItemId
  )

  const parsedQuantity = Number(quantity)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!farmId || !inventoryItemId || !movementDate) {
      toast.error('Please complete all required fields.')
      return
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      toast.error('Enter a valid quantity greater than zero.')
      return
    }

    if (parsedQuantity > availableStock) {
      toast.error(
        `Insufficient stock. Only ${availableStock} ${selectedItem?.unit_of_measure ?? ''} available.`
      )
      return
    }

    try {
      await submitStockIssue({
        farm_id: farmId,
        inventory_item_id: inventoryItemId,
        quantity: parsedQuantity,
        movement_date: movementDate,
        ...(referenceType.trim() && {
          reference_type: referenceType.trim(),
        }),
        ...(referenceId.trim() && {
          reference_id: referenceId.trim(),
        }),
        ...(notes.trim() && { notes: notes.trim() }),
      })

      toast.success('Stock issued successfully.')
      onSuccess()
      onClose()
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : null

      toast.error(
        message || 'Failed to issue stock. Please try again.'
      )
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-50 p-2 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
              <PackageMinus size={21} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Issue Stock
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Record stock issued from a farm's inventory.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={issuing}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Farm <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={farmId}
                  onChange={(event) => {
                    setFarmId(event.target.value)
                    setInventoryItemId('')
                  }}
                  className={inputClass}
                >
                  <option value="">Select farm</option>
                  {farms
                    .filter((farm) => farm.is_active)
                    .map((farm) => (
                      <option key={farm.id} value={farm.id}>
                        {farm.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Inventory Item <span className="text-red-500">*</span>
                </label>

                <SearchableSelect
                  value={inventoryItemId}
                  onChange={setInventoryItemId}
                  disabled={!farmId || issuing}
                  placeholder={
                    farmId
                      ? 'Select inventory item'
                      : 'Select a farm first'
                  }
                  searchPlaceholder="Search by item name or code..."
                  noResultsMessage="No matching inventory items found."
                  options={items
                    .filter((item) => item.is_active)
                    .map((item) => ({
                      value: item.id,
                      label: item.name,
                      description: item.unit_of_measure,
                      searchText: item.item_code || '',
                    }))}
                />
              </div>
            </div>

            {farmId && inventoryItemId && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                  Available Stock
                </p>
                <p className="mt-1 text-xl font-bold text-blue-900 dark:text-blue-200">
                  {availableStock.toLocaleString()} {selectedItem?.unit_of_measure}
                </p>
                {!selectedBalance && (
                  <p className="mt-1 text-xs text-blue-700 dark:text-blue-400">
                    No stock balance is recorded for this item at the selected farm.
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Quantity to Issue <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  placeholder="Enter quantity"
                  className={inputClass}
                />
                {quantity && parsedQuantity > availableStock && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    Quantity exceeds available stock.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Movement Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={movementDate}
                  onChange={(event) => setMovementDate(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Reference Type
                </label>
                <input
                  type="text"
                  value={referenceType}
                  onChange={(event) => setReferenceType(event.target.value)}
                  placeholder="e.g. feeding"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Reference ID
                </label>
                <input
                  type="text"
                  value={referenceId}
                  onChange={(event) => setReferenceId(event.target.value)}
                  placeholder="Optional reference UUID"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Describe why the stock is being issued..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-800/70">
            <button
              type="button"
              onClick={onClose}
              disabled={issuing}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                issuing ||
                !farmId ||
                !inventoryItemId ||
                !quantity ||
                parsedQuantity <= 0 ||
                parsedQuantity > availableStock
              }
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {issuing && <Loader2 size={16} className="animate-spin" />}
              {issuing ? 'Issuing...' : 'Issue Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default IssueStockModal
