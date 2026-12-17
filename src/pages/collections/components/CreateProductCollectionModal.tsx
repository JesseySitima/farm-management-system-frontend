
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  X,
  Egg,
  Package,
  Info,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Plus,
} from 'lucide-react'

import { useFarms } from '../../../hooks/useFarms'
import { useProducts } from '../../../hooks/useProducts'
import { useSpecies } from '../../../hooks/useSpecies'
import { useInventoryItems } from '../../../hooks/useInventoryItems'

import {
  createProductCollection,
  type CreateProductCollectionData,
} from '../../../services/productCollections'

import {
  checkStockAvailability,
  type StockAvailability,
} from '../../../services/stockMovements'

interface CreateProductCollectionModalProps {
  onClose: () => void
  onSuccess: () => void
}

const EGGS_PER_TRAY = 30

const CreateProductCollectionModal = ({
  onClose,
  onSuccess,
}: CreateProductCollectionModalProps) => {
  const { farms } = useFarms()
  const { products } = useProducts()
  const { species, loading: speciesLoading } = useSpecies()

  const {
    items: inventoryItems,
    loading: inventoryLoading,
  } = useInventoryItems()

  // ======================================================
  // FORM STATE
  // ======================================================

  const [farmId, setFarmId] = useState('')
  const [productId, setProductId] = useState('')
  const [speciesId, setSpeciesId] = useState('')

  const [collectionDate, setCollectionDate] = useState(
    new Date().toISOString().split('T')[0]
  )

  const [quantity, setQuantity] = useState('')
  const [rejectedQuantity, setRejectedQuantity] = useState('0')
  const [notes, setNotes] = useState('')

  // Optional sections
  const [showNotes, setShowNotes] = useState(false)
  const [autoDeductTrays, setAutoDeductTrays] = useState(false)

  // Packaging inventory
  const [trayInventoryItemId, setTrayInventoryItemId] = useState('')

  // Stock availability
  const [stockAvailability, setStockAvailability] =
    useState<StockAvailability | null>(null)

  const [checkingStock, setCheckingStock] = useState(false)
  const [stockCheckError, setStockCheckError] = useState('')

  const [submitting, setSubmitting] = useState(false)

  // ======================================================
  // ACTIVE RECORDS
  // ======================================================

  const activeFarms = farms.filter((farm) => farm.is_active)

  const activeProducts = products.filter(
    (product) => product.is_active
  )

  const activeSpecies = species.filter(
    (item) => item.is_active
  )

  const activeInventoryItems = inventoryItems.filter(
    (item) => item.is_active
  )

  // Identify likely packaging tray inventory items
  const likelyTrayItems = activeInventoryItems.filter((item) => {
    const name = item.name.toLowerCase()
    const unit = item.unit_of_measure.toLowerCase()

    return (
      name.includes('tray') ||
      unit === 'tray' ||
      unit === 'trays'
    )
  })

  const availableTrayItems =
    likelyTrayItems.length > 0
      ? likelyTrayItems
      : activeInventoryItems

  // ======================================================
  // SELECTED PRODUCT
  // ======================================================

  const selectedProduct = activeProducts.find(
    (product) => product.id === productId
  )

  const isEggProduct = Boolean(
    selectedProduct &&
      (
        selectedProduct.name.toLowerCase().includes('egg') ||
        ['egg', 'eggs'].includes(
          selectedProduct.unit_of_measure.toLowerCase()
        )
      )
  )

  // ======================================================
  // QUANTITY CALCULATIONS
  // ======================================================

  const collectedQuantity = Number(quantity) || 0
  const rejected = Number(rejectedQuantity) || 0

  const acceptedQuantity = Math.max(
    0,
    collectedQuantity - rejected
  )

  const equivalentTrays = isEggProduct
    ? acceptedQuantity / EGGS_PER_TRAY
    : 0

  const fullTrays = Math.floor(equivalentTrays)

  const looseEggs = isEggProduct
    ? acceptedQuantity % EGGS_PER_TRAY
    : 0

  // Round up to a full packaging tray
  const traysToDeduct = Math.ceil(equivalentTrays)

  // ======================================================
  // AUTO SELECT TRAY INVENTORY ITEM
  // ======================================================

  useEffect(() => {
    if (
      autoDeductTrays &&
      !trayInventoryItemId &&
      !inventoryLoading &&
      likelyTrayItems.length === 1
    ) {
      setTrayInventoryItemId(likelyTrayItems[0].id)
    }
  }, [
    autoDeductTrays,
    trayInventoryItemId,
    inventoryLoading,
    likelyTrayItems,
  ])

  // ======================================================
  // CLEAR PACKAGING WHEN PRODUCT IS NOT EGGS
  // ======================================================

  useEffect(() => {
    if (!isEggProduct) {
      setAutoDeductTrays(false)
      setTrayInventoryItemId('')
      setStockAvailability(null)
      setStockCheckError('')
    }
  }, [isEggProduct])

  // ======================================================
  // CHECK PACKAGING STOCK AVAILABILITY
  // ======================================================

  useEffect(() => {
    let cancelled = false

    const checkAvailability = async () => {
      setStockAvailability(null)
      setStockCheckError('')

      if (
        !autoDeductTrays ||
        !farmId ||
        !trayInventoryItemId ||
        traysToDeduct <= 0
      ) {
        setCheckingStock(false)
        return
      }

      try {
        setCheckingStock(true)

        const availability = await checkStockAvailability(
          farmId,
          trayInventoryItemId,
          traysToDeduct
        )

        if (!cancelled) {
          setStockAvailability(availability)
        }
      } catch {
        if (!cancelled) {
          setStockCheckError(
            'Unable to check tray inventory. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setCheckingStock(false)
        }
      }
    }

    checkAvailability()

    return () => {
      cancelled = true
    }
  }, [
    autoDeductTrays,
    farmId,
    trayInventoryItemId,
    traysToDeduct,
  ])

  // ======================================================
  // SUBMIT COLLECTION
  // ======================================================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    const collected = Number(quantity)
    const rejected = Number(rejectedQuantity)

    if (!farmId || !productId || !speciesId || !collectionDate) {
      toast.error('Please complete all required fields.')
      return
    }

    if (!Number.isFinite(collected) || collected <= 0) {
      toast.error('Collected quantity must be greater than zero.')
      return
    }

    if (isEggProduct && !Number.isInteger(collected)) {
      toast.error('Egg quantity must be a whole number.')
      return
    }

    if (!Number.isFinite(rejected) || rejected < 0) {
      toast.error('Rejected quantity cannot be negative.')
      return
    }

    if (isEggProduct && !Number.isInteger(rejected)) {
      toast.error('Rejected egg quantity must be a whole number.')
      return
    }

    if (rejected > collected) {
      toast.error(
        'Rejected quantity cannot exceed collected quantity.'
      )
      return
    }

    // Validate packaging selection
    if (autoDeductTrays) {
      if (!isEggProduct) {
        toast.error('Packaging tray deduction is only available for eggs.')
        return
      }

      if (!trayInventoryItemId) {
        toast.error('Please select a tray inventory item.')
        return
      }

      if (traysToDeduct > 0) {
        try {
          setSubmitting(true)

          const availability = await checkStockAvailability(
            farmId,
            trayInventoryItemId,
            traysToDeduct
          )

          setStockAvailability(availability)

          if (!availability.sufficient_stock) {
            toast.error(
              `Insufficient tray stock. You need ${availability.shortage} more trays.`
            )
            return
          }
        } catch {
          toast.error(
            'Could not verify tray stock. Please try again.'
          )
          return
        } finally {
          setSubmitting(false)
        }
      }
    }

    // ====================================================
    // BUILD COLLECTION PAYLOAD
    // ====================================================

    const collectionData: CreateProductCollectionData = {
      farm_id: farmId,
      product_id: productId,
      species_id: speciesId,
      collection_date: collectionDate,
      quantity: collected,
      rejected_quantity: rejected,

      ...(notes.trim()
        ? { notes: notes.trim() }
        : {}),

      // Only send packaging fields when automatic deduction
      // has been enabled by the user.
      ...(autoDeductTrays
        ? {
            tray_inventory_item_id: trayInventoryItemId,
            trays_to_deduct: traysToDeduct,
          }
        : {}),
    }

    // ====================================================
    // SAVE COLLECTION
    // ====================================================

    try {
      setSubmitting(true)

      await createProductCollection(collectionData)

      if (autoDeductTrays && traysToDeduct > 0) {
        toast.success(
          `Collection recorded and ${traysToDeduct} packaging trays deducted successfully.`
        )
      } else {
        toast.success('Product collection recorded successfully.')
      }

      onSuccess()
      onClose()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to record product collection.'

      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  // ======================================================
  // STYLING
  // ======================================================

  const inputClass =
    'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-green-500 dark:focus:ring-green-900/30'

  const labelClass =
    'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400'

  const stockCheckBlocked =
    autoDeductTrays &&
    (
      !trayInventoryItemId ||
      inventoryLoading ||
      checkingStock ||
      Boolean(stockCheckError) ||
      (
        traysToDeduct > 0 &&
        stockAvailability?.sufficient_stock !== true
      )
    )

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-4">

      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800 sm:px-6">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">
              <Egg size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Record collection
              </h2>

              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                Add a new farm product collection.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">

            {/* Collection information */}
            <section>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Collection information
                </h3>

                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  Choose where and what you are collecting.
                </p>
              </div>

              <div className="space-y-3">

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div>
                    <label className={labelClass}>
                      Farm *
                    </label>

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

                  <div>
                    <label className={labelClass}>
                      Collection date *
                    </label>

                    <div className="relative">
                      <CalendarDays
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="date"
                        required
                        value={collectionDate}
                        onChange={(e) =>
                          setCollectionDate(e.target.value)
                        }
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div>
                    <label className={labelClass}>
                      Species *
                    </label>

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

                  <div>
                    <label className={labelClass}>
                      Product *
                    </label>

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
                </div>

                {selectedProduct && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Recording in{' '}
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      {selectedProduct.unit_of_measure}
                    </span>
                    {' '}for {selectedProduct.name}.
                  </p>
                )}
              </div>
            </section>

            <div className="border-t border-gray-100 dark:border-gray-800" />

            {/* Quantity details */}
            <section>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Collection quantities
                </h3>

                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  Enter the total collected and any rejected quantity.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className={labelClass}>
                    Collected *
                    {selectedProduct?.unit_of_measure
                      ? ` (${selectedProduct.unit_of_measure})`
                      : ''}
                  </label>

                  <input
                    type="number"
                    required
                    min="1"
                    step={isEggProduct ? '1' : 'any'}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Rejected
                  </label>

                  <input
                    type="number"
                    min="0"
                    max={quantity || undefined}
                    step={isEggProduct ? '1' : 'any'}
                    value={rejectedQuantity}
                    onChange={(e) =>
                      setRejectedQuantity(e.target.value)
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Rejected items are excluded from the accepted quantity.
              </p>
            </section>

            {/* Egg summary */}
            {isEggProduct && (
              <>
                <div className="border-t border-gray-100 dark:border-gray-800" />

                <section className="space-y-3">

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        Egg collection summary
                      </h3>

                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        Based on {EGGS_PER_TRAY} eggs per tray.
                      </p>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                      <Egg size={19} />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">

                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/70">
                      <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                        Accepted eggs
                      </p>

                      <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                        {acceptedQuantity.toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/70">
                      <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                        Full trays
                      </p>

                      <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                        {fullTrays}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/70">
                      <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                        Loose eggs
                      </p>

                      <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                        {looseEggs}
                      </p>
                    </div>
                  </div>

                  {acceptedQuantity > 0 && (
                    <div className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50/70 px-3 py-2.5 dark:border-amber-900/40 dark:bg-amber-900/10">
                      <span className="text-xs text-amber-800 dark:text-amber-300">
                        Tray equivalent
                      </span>

                      <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                        {equivalentTrays.toFixed(2)} trays
                      </span>
                    </div>
                  )}

                  {/* Automatic packaging deduction */}
                  <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-700">

                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={autoDeductTrays}
                        onChange={(e) => {
                          const enabled = e.target.checked

                          setAutoDeductTrays(enabled)

                          if (!enabled) {
                            setTrayInventoryItemId('')
                            setStockAvailability(null)
                            setStockCheckError('')
                          }
                        }}
                        className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Package
                            size={16}
                            className="text-gray-500 dark:text-gray-400"
                          />

                          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            Automatically deduct packaging trays
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Deduct the required trays from this farm's inventory when the collection is saved.
                        </p>
                      </div>
                    </label>

                    {autoDeductTrays && (
                      <div className="mt-3 space-y-3 border-t border-gray-100 pt-3 dark:border-gray-700">

                        <div>
                          <label className={labelClass}>
                            Tray inventory item *
                          </label>

                          <select
                            required
                            value={trayInventoryItemId}
                            onChange={(e) => {
                              setTrayInventoryItemId(e.target.value)
                              setStockAvailability(null)
                            }}
                            disabled={inventoryLoading}
                            className={inputClass}
                          >
                            <option value="">
                              {inventoryLoading
                                ? 'Loading inventory...'
                                : 'Select packaging item'}
                            </option>

                            {availableTrayItems.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name} ({item.unit_of_measure})
                              </option>
                            ))}
                          </select>

                          {likelyTrayItems.length === 0 && (
                            <p className="mt-1 text-xs text-gray-400">
                              No obvious tray item was found. Select the correct packaging item manually.
                            </p>
                          )}
                        </div>

                        <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/70">

                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500 dark:text-gray-400">
                              Trays to deduct
                            </span>

                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                              {traysToDeduct}
                            </span>
                          </div>

                          <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                            Rounded up to the next full tray where necessary.
                          </p>

                          <div className="mt-3 border-t border-gray-200 pt-3 dark:border-gray-700">

                            {!farmId ? (
                              <p className="text-xs text-amber-600 dark:text-amber-400">
                                Select a farm to check tray availability.
                              </p>
                            ) : !trayInventoryItemId ? (
                              <p className="text-xs text-amber-600 dark:text-amber-400">
                                Select a tray inventory item.
                              </p>
                            ) : traysToDeduct <= 0 ? (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                No trays are required yet.
                              </p>
                            ) : checkingStock ? (
                              <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <Loader2 size={14} className="animate-spin" />
                                Checking available stock...
                              </p>
                            ) : stockCheckError ? (
                              <p className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                                <AlertTriangle size={14} />
                                {stockCheckError}
                              </p>
                            ) : stockAvailability ? (
                              <div className="space-y-2">

                                <div className="flex justify-between text-xs">
                                  <span className="text-gray-500 dark:text-gray-400">
                                    Available
                                  </span>

                                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                                    {stockAvailability.available_stock} trays
                                  </span>
                                </div>

                                <div className="flex justify-between text-xs">
                                  <span className="text-gray-500 dark:text-gray-400">
                                    Required
                                  </span>

                                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                                    {traysToDeduct} trays
                                  </span>
                                </div>

                                {stockAvailability.sufficient_stock ? (
                                  <p className="flex items-center gap-1.5 text-xs font-medium text-green-600 dark:text-green-400">
                                    <CheckCircle size={14} />
                                    Sufficient stock available.
                                  </p>
                                ) : (
                                  <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                    <AlertTriangle size={14} />
                                    Short by {stockAvailability.shortage} trays.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Enter a collection quantity to check availability.
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="flex items-start gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                          <Info size={14} className="mt-0.5 shrink-0" />
                          Tray deduction and collection recording happen together. If there is insufficient stock, neither operation is saved.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {/* Optional notes */}
            <div className="border-t border-gray-100 pt-4 dark:border-gray-800">

              <button
                type="button"
                onClick={() => setShowNotes(!showNotes)}
                className="flex w-full items-center justify-between text-sm font-medium text-gray-700 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
              >
                <span className="flex items-center gap-2">
                  <Plus size={16} />
                  Add notes
                  <span className="text-xs font-normal text-gray-400">
                    (Optional)
                  </span>
                </span>

                {showNotes ? (
                  <ChevronUp size={17} />
                ) : (
                  <ChevronDown size={17} />
                )}
              </button>

              {showNotes && (
                <div className="mt-3">
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any additional collection details..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 dark:border-gray-800 dark:bg-gray-900 sm:px-6">

            <p className="hidden text-xs text-gray-400 sm:block">
              Fields marked * are required.
            </p>

            <div className="ml-auto flex items-center gap-2">

              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  speciesLoading ||
                  (autoDeductTrays && stockCheckBlocked)
                }
                className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Recording...
                  </>
                ) : (
                  'Record collection'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateProductCollectionModal
