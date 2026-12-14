
import type { StockReceipt } from '../../services/stockReceipts'

export const formatReceiptCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-MW', {
    style: 'currency',
    currency: 'MWK',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)
}

export const formatReceiptDate = (date: string): string => {
  if (!date) return '—'

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export const getReceiptItemTotal = (
  quantity: number,
  unitCost: number,
): number => {
  return (Number(quantity) || 0) * (Number(unitCost) || 0)
}

export const getReceiptTotals = (receipt: StockReceipt) => {
  const items = receipt.stock_receipt_items || []

  return {
    totalItems: items.length,

    totalQuantity: items.reduce(
      (total, item) => total + (Number(item.quantity) || 0),
      0,
    ),

    totalValue: items.reduce(
      (total, item) =>
        total +
        getReceiptItemTotal(item.quantity, item.unit_cost),
      0,
    ),
  }
}
