
import type { StockReceipt } from '../../../../services/stockReceipts'
import {
  formatReceiptCurrency,
  formatReceiptDate,
  getReceiptTotals,
  getReceiptItemTotal,
} from '../../../../utils/stock-receipts/formatStockReceipt'

interface StockReceiptTemplateProps {
  receipt: StockReceipt
}

function StockReceiptTemplate({
  receipt,
}: StockReceiptTemplateProps) {
  const totals = getReceiptTotals(receipt)

  return (
    <div className="receipt-document bg-white p-8 text-gray-900">
      {/* Document Header */}
      <div className="flex items-start justify-between border-b-2 border-gray-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-wide">
            Stock Receipt
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Farm Management System
          </p>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold text-gray-500">
            RECEIPT NUMBER
          </p>

          <p className="mt-1 text-xl font-bold">
            {receipt.receipt_number}
          </p>
        </div>
      </div>

      {/* Receipt Information */}
      <div className="mt-8 grid grid-cols-2 gap-8">
        <div>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
            Receiving Farm
          </h2>

          <p className="font-semibold">
            {receipt.farms?.name || '—'}
          </p>

          <p className="mt-1 text-sm text-gray-600">
            Farm Code: {receipt.farms?.farm_code || '—'}
          </p>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
            Supplier
          </h2>

          <p className="font-semibold">
            {receipt.suppliers?.name || '—'}
          </p>

          <p className="mt-1 text-sm text-gray-600">
            Supplier Code: {receipt.suppliers?.supplier_code || '—'}
          </p>
        </div>
      </div>

      {/* Dates and References */}
      <div className="mt-8 grid grid-cols-2 gap-8 border-y border-gray-200 py-5">
        <div>
          <p className="text-xs font-bold uppercase text-gray-500">
            Received Date
          </p>

          <p className="mt-1 text-sm font-medium">
            {formatReceiptDate(receipt.received_date)}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase text-gray-500">
            Supplier Reference
          </p>

          <p className="mt-1 text-sm font-medium">
            {receipt.supplier_reference || '—'}
          </p>
        </div>
      </div>

      {/* Items Table */}
      <div className="mt-8">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wide">
          Received Items
        </h2>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-gray-300 bg-gray-50 text-left">
              <th className="px-3 py-3 font-semibold">Item</th>
              <th className="px-3 py-3 text-right font-semibold">
                Quantity
              </th>
              <th className="px-3 py-3 text-right font-semibold">
                Unit Cost
              </th>
              <th className="px-3 py-3 text-right font-semibold">
                Line Total
              </th>
            </tr>
          </thead>

          <tbody>
            {receipt.stock_receipt_items.map((item) => (
              <tr key={item.id} className="border-b border-gray-200">
                <td className="px-3 py-3">
                  <p className="font-medium">
                    {item.inventory_items?.name || 'Unknown item'}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {item.inventory_items?.item_code || '—'}
                  </p>
                </td>

                <td className="px-3 py-3 text-right">
                  {Number(item.quantity).toLocaleString()} {' '}
                  {item.inventory_items?.unit_of_measure || ''}
                </td>

                <td className="px-3 py-3 text-right">
                  {formatReceiptCurrency(Number(item.unit_cost))}
                </td>

                <td className="px-3 py-3 text-right font-medium">
                  {formatReceiptCurrency(
                    getReceiptItemTotal(item.quantity, item.unit_cost),
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-8 flex justify-end">
        <div className="w-72 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Items</span>
            <span className="font-medium">{totals.totalItems}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Quantity</span>
            <span className="font-medium">
              {totals.totalQuantity.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between border-t-2 border-gray-800 pt-3">
            <span className="font-bold">Total Value</span>

            <span className="text-lg font-bold">
              {formatReceiptCurrency(totals.totalValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {receipt.notes && (
        <div className="mt-8 border-t border-gray-200 pt-5">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
            Additional Notes
          </h2>

          <p className="whitespace-pre-wrap text-sm text-gray-700">
            {receipt.notes}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-12 border-t border-gray-200 pt-5 text-center">
        <p className="text-xs text-gray-500">
          Generated by Farm Management System
        </p>

        <p className="mt-1 text-xs text-gray-400">
          This document confirms the receipt of the items listed above.
        </p>
      </div>
    </div>
  )
}

export default StockReceiptTemplate
