
import type { StockReceipt } from '../../services/stockReceipts'

export const printStockReceipt = (
  receipt: StockReceipt,
  receiptElement: HTMLElement | null,
): void => {
  if (!receiptElement) {
    window.alert('Receipt document is not available for printing.')
    return
  }

  const printWindow = window.open('', '_blank', 'width=900,height=700')

  if (!printWindow) {
    window.alert(
      'Unable to open the print window. Please allow pop-ups and try again.',
    )
    return
  }

  const stylesheets = Array.from(
    document.querySelectorAll('link[rel="stylesheet"]'),
  )
    .map((stylesheet) => stylesheet.outerHTML)
    .join('\n')

  const styleTags = Array.from(document.querySelectorAll('style'))
    .map((style) => style.outerHTML)
    .join('\n')

  const receiptHTML = receiptElement.innerHTML

  printWindow.document.open()

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${receipt.receipt_number}</title>

        ${stylesheets}
        ${styleTags}

        <style>
          @page {
            size: A4;
            margin: 15mm;
          }

          body {
            margin: 0;
            padding: 20px;
            background: white;
            color: #111827;
            font-family: Arial, Helvetica, sans-serif;
          }

          .receipt-document {
            width: 100%;
            max-width: 100%;
            margin: 0 auto;
            padding: 0 !important;
            box-shadow: none !important;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          tr {
            page-break-inside: avoid;
          }

          @media print {
            body {
              padding: 0;
            }
          }
        </style>
      </head>

      <body>
        ${receiptHTML}
      </body>
    </html>
  `)

  printWindow.document.close()

  printWindow.onload = () => {
    printWindow.focus()
    printWindow.print()
  }
}
