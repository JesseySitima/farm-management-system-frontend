
import { useEffect } from "react";
import {
  X,
  RefreshCw,
  AlertCircle,
  Package,
  Banknote,
  Wallet,
  Receipt,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

import { useShopDailyReports } from "../../../hooks/useShopDailyReports";

import type { ShopDailyReport } from "../../../services/shopDailyReports";

interface Props {
  report: ShopDailyReport;
  onClose: () => void;
}

const formatCurrency = (amount: number | null | undefined) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

const ViewDailyShopReportModal = ({
  report,
  onClose,
}: Props) => {
  const {
    selectedReport,
    loading,
    error,
    fetchReportById,
    clearSelectedReport,
  } = useShopDailyReports();

  const fullReport = selectedReport?.id === report.id
    ? selectedReport
    : report;

  useEffect(() => {
    let active = true;

    const loadReport = async () => {
      try {
        await fetchReportById(report.id);
      } catch {
        // The hook exposes the error for display below.
      }
    };

    if (active) {
      loadReport();
    }

    return () => {
      active = false;
      clearSelectedReport();
    };
  }, [report.id, fetchReportById, clearSelectedReport]);

  const expenses = fullReport.expenses || [];
  const items = fullReport.items || [];

  const totalCashExpenses = expenses
    .filter((expense) => expense.payment_method === "cash")
    .reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0,
    );

  const cashDifference =
    fullReport.cash_difference ??
    (fullReport.actual_cash_counted === null
      ? null
      : Number(fullReport.actual_cash_counted) -
        (Number(fullReport.expected_cash || 0) -
          totalCashExpenses));

  const differenceLabel =
    cashDifference === null
      ? "Not recorded"
      : cashDifference === 0
        ? "Balanced"
        : cashDifference > 0
          ? "Surplus"
          : "Shortage";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
      <div className="flex max-h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl dark:bg-gray-900 sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-700 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Daily Shop Report
              </h2>

              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <CheckCircle2 size={13} />
                Submitted
              </span>
            </div>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
              <CalendarDays size={14} />
              {formatDate(fullReport.report_date)}
            </p>

            {fullReport.shop?.name && (
              <p className="mt-1 text-sm font-medium text-green-700 dark:text-green-400">
                {fullReport.shop.name}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Close report"
          >
            <X size={21} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="flex min-h-60 flex-col items-center justify-center text-gray-500 dark:text-gray-400">
              <RefreshCw
                size={25}
                className="mb-3 animate-spin text-green-600"
              />
              <p className="text-sm">Loading report details...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center dark:border-red-900 dark:bg-red-900/20">
              <AlertCircle
                size={25}
                className="mx-auto mb-2 text-red-500"
              />
              <p className="text-sm text-red-700 dark:text-red-400">
                {error}
              </p>

              <button
                type="button"
                onClick={() => fetchReportById(report.id).catch(() => {})}
                className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Sales Summary */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                  <Banknote size={18} className="text-green-600" />
                  Sales Summary
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                

                  <SummaryCard
                    label="Total Sales"
                    value={formatCurrency(fullReport.total_sales)}
                    highlight
                  />
                </div>
              </section>

         

              {/* Stock Reconciliation */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                  <Package size={18} className="text-green-600" />
                  Stock Reconciliation
                </h3>

                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
                  <table className="w-full min-w-[700px] text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                      <tr>
                        <th className="px-4 py-3 text-left">Product</th>
                        <th className="px-4 py-3 text-right">Opening</th>
                  
                        <th className="px-4 py-3 text-right">Sold</th>
                        <th className="px-4 py-3 text-right">Expected</th>
                        <th className="px-4 py-3 text-right">Actual</th>
                        <th className="px-4 py-3 text-right">Variance</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {items.map((item) => {
                        const sold =
                          Number(item.pos_sold_quantity || 0) +
                          Number(item.manual_sold_quantity || 0) +
                          Number(item.prepaid_collected_quantity || 0);

                        const variance =
                          item.stock_variance ??
                          (item.actual_closing_quantity === null
                            ? null
                            : Number(item.actual_closing_quantity) -
                              Number(item.expected_closing_quantity));

                        return (
                          <tr key={item.id || item.product_id}>
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-900 dark:text-white">
                                {item.product?.name || "Unknown product"}
                              </p>
                             
                            </td>

                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">
                              {item.opening_quantity}
                            </td>

                           

                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">
                              {sold}
                            </td>

                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">
                              {item.expected_closing_quantity}
                            </td>

                            <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                              {item.actual_closing_quantity ?? "—"}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <span
                                className={`font-semibold ${
                                  variance === null || variance === 0
                                    ? "text-green-600"
                                    : variance < 0
                                      ? "text-red-600"
                                      : "text-amber-600"
                                }`}
                              >
                                {variance === null
                                  ? "—"
                                  : variance > 0
                                    ? `+${variance}`
                                    : variance}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {items.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-8 text-center text-gray-500"
                          >
                            No stock reconciliation records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {items.some((item) => item.notes) && (
                  <div className="mt-3 space-y-2">
                    {items
                      .filter((item) => item.notes)
                      .map((item) => (
                        <div
                          key={item.id || item.product_id}
                          className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
                        >
                          <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {item.product?.name || "Product"} — Notes
                          </p>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {item.notes}
                          </p>
                        </div>
                      ))}
                  </div>
                )}
              </section>

              {/* Expenses */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                    <Receipt size={18} className="text-amber-600" />
                    Recorded Expenses
                  </h3>

                  <span className="font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(fullReport.total_expenses)}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
                  <table className="w-full min-w-[550px] text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                      <tr>
                        <th className="px-4 py-3 text-left">Description</th>
                        <th className="px-4 py-3 text-left">Recipient</th>
                        <th className="px-4 py-3 text-left">Payment Method</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {expenses.map((expense) => (
                        <tr key={expense.id}>
                          <td className="px-4 py-3 text-gray-900 dark:text-white">
                            <p className="font-medium">
                              {expense.expense_description}
                            </p>
                            {expense.notes && (
                              <p className="mt-1 text-xs text-gray-500">
                                {expense.notes}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {expense.recipient_name || "—"}
                          </td>

                          <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-300">
                            {expense.payment_method.replace("_", " ")}
                          </td>

                          <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                            {formatCurrency(expense.amount)}
                          </td>
                        </tr>
                      ))}

                      {expenses.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-8 text-center text-gray-500"
                          >
                            No expenses recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Cash Reconciliation */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                  <Wallet size={18} className="text-green-600" />
                  Cash Reconciliation
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SummaryCard
                    label="Expected Cash"
                    value={formatCurrency(fullReport.expected_cash)}
                  />

                  <SummaryCard
                    label="Cash Expenses"
                    value={formatCurrency(totalCashExpenses)}
                  />

                  <SummaryCard
                    label="Actual Cash Counted"
                    value={formatCurrency(fullReport.actual_cash_counted)}
                  />

                  <SummaryCard
                    label="Cash Handed Over"
                    value={formatCurrency(fullReport.cash_handed_over)}
                  />
                </div>

                <div className="mt-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Cash Difference
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {differenceLabel}
                      </p>
                    </div>

                    <p
                      className={`text-xl font-bold ${
                        cashDifference === null || cashDifference === 0
                          ? "text-green-600"
                          : cashDifference < 0
                            ? "text-red-600"
                            : "text-amber-600"
                      }`}
                    >
                      {cashDifference === null
                        ? "—"
                        : formatCurrency(cashDifference)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Notes */}
              {fullReport.notes && (
                <section>
                  <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                    Report Notes
                  </h3>

                  <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {fullReport.notes}
                  </div>
                </section>
              )}

              {/* Submission Information */}
              <section className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-400">
                  <CheckCircle2 size={17} />
                  Report successfully submitted
                </div>

                {fullReport.submitted_at && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Submitted on{" "}
                    {new Date(fullReport.submitted_at).toLocaleString()}
                  </p>
                )}
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 p-4 dark:border-gray-700 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface SummaryCardProps {
  label: string;
  value: string;
  highlight?: boolean;
}

const SummaryCard = ({
  label,
  value,
  highlight = false,
}: SummaryCardProps) => (
  <div
    className={`rounded-xl border p-4 ${
      highlight
        ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-900/20"
        : "border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
    }`}
  >
    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
      {value}
    </p>
  </div>
);

export default ViewDailyShopReportModal;
