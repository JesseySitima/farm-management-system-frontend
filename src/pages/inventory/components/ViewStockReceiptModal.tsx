
import { useRef } from 'react'
import {
  X,
  Receipt,
  Building2,
  Truck,
  Calendar,
  Hash,
  Package,
  FileText,
  MessageCircle,
  Printer,
  Download,
} from 'lucide-react'

import type { StockReceipt } from '../../../services/stockReceipts'

import StockReceiptTemplate from '../stock-receipts/templates/StockReceiptTemplate'

import {
  formatReceiptCurrency,
  formatReceiptDate,
  getReceiptTotals,
  getReceiptItemTotal,
} from '../../../utils/stock-receipts/formatStockReceipt'

import { shareStockReceipt } from '../../../utils/stock-receipts/shareStockReceipt'
import { printStockReceipt } from '../../../utils/stock-receipts/printStockReceipt'
import { downloadStockReceipt } from '../../../utils/stock-receipts/downloadStockReceipt'

interface ViewStockReceiptModalProps {
  receipt: StockReceipt
  onClose: () => void
}

function ViewStockReceiptModal({
  receipt,
  onClose,
}: ViewStockReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null)

  const totals = getReceiptTotals(receipt)

  const DetailItem = ({
    label,
    value,
    icon: Icon,
  }: {
    label: string
    value: string | null | undefined
    icon: typeof Receipt
  }) => (
    <div className="flex gap-3">
      <div className="mt-1 text-gray-400 dark:text-gray-500">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-gray-900 dark:text-white">
          {value || '—'}
        </p>
      </div>
    </div>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <Receipt size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Stock Receipt Details
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                View and share received stock information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[calc(90vh-150px)] space-y-6 overflow-y-auto p-6">
          {/* Receipt Identity */}
          <div className="flex flex-col gap-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {receipt.receipt_number}
              </h3>

              <div className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Calendar size={14} />
                Received on {formatReceiptDate(receipt.received_date)}
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <Package size={14} />
              Received
            </span>
          </div>

          {/* Receipt Information */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Receipt Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Receipt Number"
                value={receipt.receipt_number}
                icon={Hash}
              />

              <DetailItem
                label="Supplier Reference"
                value={receipt.supplier_reference}
                icon={FileText}
              />

              <DetailItem
                label="Received Date"
                value={formatReceiptDate(receipt.received_date)}
                icon={Calendar}
              />

              <DetailItem
                label="Date Recorded"
                value={new Date(receipt.created_at).toLocaleDateString()}
                icon={Calendar}
              />
            </div>
          </div>

          {/* Farm and Supplier */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
              Delivery Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Receiving Farm"
                value={receipt.farms?.name}
                icon={Building2}
              />

              <DetailItem
                label="Farm Code"
                value={receipt.farms?.farm_code}
                icon={Hash}
              />

              <DetailItem
                label="Supplier"
                value={receipt.suppliers?.name}
                icon={Truck}
              />

              <DetailItem
                label="Supplier Code"
                value={receipt.suppliers?.supplier_code}
                icon={Hash}
              />
            </div>
          </div>

          {/* Received Items */}
          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Received Items
              </h3>

              <span className="text-xs text-gray-500 dark:text-gray-400">
                {totals.totalItems} item(s)
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Item</th>
                    <th className="px-4 py-3 font-semibold">Quantity</th>
                    <th className="px-4 py-3 font-semibold">Unit Cost</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Line Total
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {receipt.stock_receipt_items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {item.inventory_items?.name || 'Unknown item'}
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {item.inventory_items?.item_code || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {Number(item.quantity).toLocaleString()}{' '}
                        <span className="text-xs text-gray-400">
                          {item.inventory_items?.unit_of_measure || ''}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {formatReceiptCurrency(Number(item.unit_cost))}
                      </td>

                      <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                        {formatReceiptCurrency(
                          getReceiptItemTotal(
                            item.quantity,
                            item.unit_cost,
                          ),
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="flex justify-end border-t border-gray-200 pt-5 dark:border-gray-700">
            <div className="w-full rounded-lg bg-gray-50 p-4 sm:w-80 dark:bg-gray-900/50">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Total Items</span>
                <span>{totals.totalItems}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Total Quantity</span>
                <span>{totals.totalQuantity.toLocaleString()}</span>
              </div>

              <div className="mt-3 flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Unit of Measurement</span>
                <span>As recorded per item</span>
              </div>

              <div className="mt-4 flex justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
                <span className="font-semibold text-gray-900 dark:text-white">
                  Total Value
                </span>

                <span className="text-lg font-bold text-green-700 dark:text-green-400">
                  {formatReceiptCurrency(totals.totalValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {receipt.notes && (
            <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                Additional Notes
              </h3>

              <DetailItem
                label="Notes"
                value={receipt.notes}
                icon={FileText}
              />
            </div>
          )}
        </div>

        {/* Hidden printable template */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-[-10000px] top-0 w-[794px]"
        >
          <div ref={receiptRef}>
            <StockReceiptTemplate receipt={receipt} />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => shareStockReceipt(receipt)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
            >
              <MessageCircle size={17} />
              WhatsApp
            </button>

            <button
              type="button"
              onClick={() =>
                printStockReceipt(receipt, receiptRef.current)
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500"
            >
              <Printer size={17} />
              Print
            </button>

            <button
              type="button"
              onClick={() => downloadStockReceipt(receipt)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              <Download size={17} />
              Download PDF
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ViewStockReceiptModal
