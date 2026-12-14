
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

import type { StockReceipt } from '../../services/stockReceipts'

import {
  formatReceiptCurrency,
  formatReceiptDate,
  getReceiptTotals,
  getReceiptItemTotal,
} from './formatStockReceipt'

export const downloadStockReceipt = (receipt: StockReceipt): void => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 15

  const totals = getReceiptTotals(receipt)

  // Document heading
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('STOCK RECEIPT', margin, 22)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(110, 110, 110)
  doc.text('Farm Management System', margin, 29)

  // Receipt number
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text('RECEIPT NUMBER', pageWidth - margin, 17, {
    align: 'right',
  })

  doc.setFontSize(14)
  doc.setTextColor(20, 20, 20)
  doc.text(receipt.receipt_number, pageWidth - margin, 24, {
    align: 'right',
  })

  doc.setDrawColor(60, 60, 60)
  doc.setLineWidth(0.6)
  doc.line(margin, 35, pageWidth - margin, 35)

  // Farm and supplier information
  let y = 45

  doc.setFontSize(9)
  doc.setTextColor(110, 110, 110)
  doc.setFont('helvetica', 'bold')
  doc.text('RECEIVING FARM', margin, y)
  doc.text('SUPPLIER', pageWidth / 2 + 5, y)

  y += 7

  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.setFont('helvetica', 'bold')

  doc.text(receipt.farms?.name || '—', margin, y)
  doc.text(receipt.suppliers?.name || '—', pageWidth / 2 + 5, y)

  y += 6

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)

  doc.text(
    `Farm Code: ${receipt.farms?.farm_code || '—'}`,
    margin,
    y,
  )

  doc.text(
    `Supplier Code: ${receipt.suppliers?.supplier_code || '—'}`,
    pageWidth / 2 + 5,
    y,
  )

  // Receipt dates and reference
  y += 12

  doc.setDrawColor(220, 220, 220)
  doc.line(margin, y, pageWidth - margin, y)

  y += 8

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(110, 110, 110)

  doc.text('RECEIVED DATE', margin, y)
  doc.text('SUPPLIER REFERENCE', pageWidth / 2 + 5, y)

  y += 6

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(10)

  doc.text(formatReceiptDate(receipt.received_date), margin, y)

  doc.text(
    receipt.supplier_reference || '—',
    pageWidth / 2 + 5,
    y,
  )

  // Items table
  const tableRows = receipt.stock_receipt_items.map((item, index) => {
    const quantity = Number(item.quantity) || 0
    const unitCost = Number(item.unit_cost) || 0

    return [
      String(index + 1),
      item.inventory_items?.name || 'Unknown item',
      `${quantity.toLocaleString()} ${item.inventory_items?.unit_of_measure || ''}`,
      formatReceiptCurrency(unitCost),
      formatReceiptCurrency(getReceiptItemTotal(quantity, unitCost)),
    ]
  })

  autoTable(doc, {
    startY: y + 12,
    head: [[
      '#',
      'Item Description',
      'Quantity',
      'Unit Cost',
      'Line Total',
    ]],
    body: tableRows,
    theme: 'grid',
    margin: {
      left: margin,
      right: margin,
    },
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 3,
      textColor: [50, 50, 50],
      lineColor: [225, 225, 225],
    },
    headStyles: {
      fillColor: [35, 75, 55],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 'auto' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
  })

  const finalY = (
    doc as jsPDF & { lastAutoTable?: { finalY: number } }
  ).lastAutoTable?.finalY ?? y + 20

  // Summary
  let summaryY = finalY + 12

  if (summaryY + 35 > pageHeight - 25) {
    doc.addPage()
    summaryY = 25
  }

  const summaryWidth = 75
  const summaryX = pageWidth - margin - summaryWidth

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)

  doc.text('Total Items', summaryX, summaryY)
  doc.text(String(totals.totalItems), pageWidth - margin, summaryY, {
    align: 'right',
  })

  summaryY += 7

  doc.text('Total Quantity', summaryX, summaryY)
  doc.text(
    totals.totalQuantity.toLocaleString(),
    pageWidth - margin,
    summaryY,
    { align: 'right' },
  )

  summaryY += 5

  doc.setDrawColor(60, 60, 60)
  doc.setLineWidth(0.5)
  doc.line(summaryX, summaryY, pageWidth - margin, summaryY)

  summaryY += 9

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(35, 75, 55)

  doc.text('TOTAL VALUE', summaryX, summaryY)

  doc.text(
    formatReceiptCurrency(totals.totalValue),
    pageWidth - margin,
    summaryY,
    { align: 'right' },
  )

  // Additional notes
  if (receipt.notes) {
    summaryY += 15

    if (summaryY > pageHeight - 35) {
      doc.addPage()
      summaryY = 25
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(80, 80, 80)
    doc.text('ADDITIONAL NOTES', margin, summaryY)

    summaryY += 6

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(60, 60, 60)

    const noteLines = doc.splitTextToSize(
      receipt.notes,
      pageWidth - margin * 2,
    )

    doc.text(noteLines, margin, summaryY)
  }

  // Footer on every page
  const pageCount = doc.getNumberOfPages()

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page)

    doc.setDrawColor(220, 220, 220)
    doc.line(
      margin,
      pageHeight - 15,
      pageWidth - margin,
      pageHeight - 15,
    )

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(130, 130, 130)

    doc.text(
      'Generated by Farm Management System',
      margin,
      pageHeight - 9,
    )

    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 9,
      { align: 'right' },
    )
  }

  // Download
  doc.save(`${receipt.receipt_number}.pdf`)
}
