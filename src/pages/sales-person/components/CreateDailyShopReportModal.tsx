
import { useMemo, useState } from "react";
import {
  X,
  Loader2,
  Package,
  Banknote,
  Wallet,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";

import { useShopDailyReports } from "../../../hooks/useShopDailyReports";

import type {
  PreviewShopDailyReport,
  ExpensePaymentMethod,
} from "../../../services/shopDailyReports";

import ConfirmDialog from "../../../components/ConfirmDialog";

interface Props {
  preview: PreviewShopDailyReport;
  onClose: () => void;
  onSuccess: () => void;
}

interface ExpenseFormData {
  expense_description: string;
  amount: string;
  recipient_name: string;
  payment_method: ExpensePaymentMethod;
  notes: string;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatQuantity = (quantity: number) =>
  new Intl.NumberFormat("en-MW", {
    maximumFractionDigits: 2,
  }).format(Number(quantity || 0));

const CreateDailyShopReportModal = ({
  preview,
  onClose,
  onSuccess,
}: Props) => {
  const { submitReport, submitting } = useShopDailyReports();

  const [closingStock, setClosingStock] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        preview.items.map((item) => [
          item.product_id,
          item.actual_closing_quantity?.toString() ?? "",
        ]),
      ),
  );

  const [stockNotes, setStockNotes] = useState<Record<string, string>>({});
  const [expenses, setExpenses] = useState<ExpenseFormData[]>([]);
  const [actualCashCounted, setActualCashCounted] = useState("");
  const [cashHandedOver, setCashHandedOver] = useState("");
  const [reportNotes, setReportNotes] = useState("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const [expenseForm, setExpenseForm] = useState<ExpenseFormData>({
    expense_description: "",
    amount: "",
    recipient_name: "",
    payment_method: "cash",
    notes: "",
  });

  // Calculate total expenses
  const totalExpenses = useMemo(
    () =>
      expenses.reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0,
      ),
    [expenses],
  );

  // Calculate cash expenses
  const cashExpenses = useMemo(
    () =>
      expenses
        .filter((expense) => expense.payment_method === "cash")
        .reduce(
          (total, expense) => total + Number(expense.amount || 0),
          0,
        ),
    [expenses],
  );

  // Expected cash after cash expenses
  const expectedCash = Number(preview.expected_cash || 0) - cashExpenses;

  // Cash difference
  const cashDifference =
    actualCashCounted.trim() === ""
      ? null
      : Number(actualCashCounted) - expectedCash;

  const updateClosingStock = (productId: string, value: string) => {
    setClosingStock((previous) => ({
      ...previous,
      [productId]: value,
    }));
  };

  // Add expense
  const addExpense = () => {
    const description = expenseForm.expense_description.trim();
    const amount = Number(expenseForm.amount);

    if (!description) {
      toast.error("Enter an expense description.");
      return;
    }

    if (
      !expenseForm.amount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      toast.error("Enter a valid expense amount.");
      return;
    }

    setExpenses((previous) => [...previous, { ...expenseForm }]);

    setExpenseForm({
      expense_description: "",
      amount: "",
      recipient_name: "",
      payment_method: "cash",
      notes: "",
    });
  };

  // Remove expense
  const removeExpense = (index: number) => {
    setExpenses((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  // Validate report before showing confirmation
  const handleSubmit = () => {
    const incompleteStock = preview.items.some((item) => {
      const value = closingStock[item.product_id];

      return (
        value === undefined ||
        value.trim() === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
      );
    });

    if (incompleteStock) {
      toast.error("Enter a valid closing quantity for every product.");
      return;
    }

    if (
      actualCashCounted.trim() === "" ||
      !Number.isFinite(Number(actualCashCounted)) ||
      Number(actualCashCounted) < 0
    ) {
      toast.error("Enter a valid actual cash count.");
      return;
    }

    if (
      cashHandedOver.trim() !== "" &&
      (!Number.isFinite(Number(cashHandedOver)) ||
        Number(cashHandedOver) < 0)
    ) {
      toast.error("Enter a valid cash handed over amount.");
      return;
    }

    setShowConfirmDialog(true);
  };

  // Submit confirmed report
  const confirmSubmit = async () => {
    try {
      await submitReport({
        shop_id: preview.shop_id,
        report_date: preview.report_date,

        items: preview.items.map((item) => ({
          product_id: item.product_id,
          actual_closing_quantity: Number(
            closingStock[item.product_id],
          ),
          notes: stockNotes[item.product_id]?.trim() || null,
        })),

        expenses: expenses.map((expense) => ({
          expense_description: expense.expense_description.trim(),
          amount: Number(expense.amount),
          recipient_name: expense.recipient_name.trim() || null,
          payment_method: expense.payment_method,
          notes: expense.notes.trim() || null,
        })),

        actual_cash_counted: Number(actualCashCounted),

        cash_handed_over:
          cashHandedOver.trim() === ""
            ? null
            : Number(cashHandedOver),

        notes: reportNotes.trim() || null,
      });

      setShowConfirmDialog(false);

      toast.success("Daily report submitted successfully.");

      onSuccess();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit daily report.",
      );
    }
  };

  const reportDate = new Date(`${preview.report_date}T00:00:00`);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
        <div className="flex max-h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl dark:bg-gray-900 sm:rounded-2xl">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-700 sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Daily Shop Report
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {reportDate.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close report form"
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800"
            >
              <X size={21} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-7 overflow-y-auto p-5 sm:p-6">

            {/* Sales */}
            <section>
              <SectionHeading
                icon={<Banknote size={19} />}
                title="Today's Sales"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <SummaryCard
                  label="Total Amount Sold"
                  value={formatCurrency(preview.total_sales)}
                  highlight
                />
              </div>
            </section>

            {/* Closing Stock */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <SectionHeading
                  icon={<Package size={19} />}
                  title="Closing Inventory"
                />

                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {preview.items.length} products
                </span>
              </div>

              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Count the physical stock remaining at the shop at the end
                of the day.
              </p>

              <div className="space-y-3">
                {preview.items.map((item) => {
                  const productName =
                    item.product?.name || "Unknown product";

                  const actualQuantity = Number(
                    closingStock[item.product_id] || 0,
                  );

                  const variance =
                    closingStock[item.product_id]?.trim() === ""
                      ? null
                      : actualQuantity -
                        Number(item.expected_closing_quantity || 0);

                  return (
                    <div
                      key={item.product_id}
                      className="rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {productName}
                          </p>

                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {item.product?.product_code || ""}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Expected remaining
                          </p>

                          <p className="font-semibold text-gray-900 dark:text-white">
                            {formatQuantity(item.expected_closing_quantity)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <QuantityInfo
                          label="Opening"
                          value={item.opening_quantity}
                        />

                        <QuantityInfo
                          label="Expected Closing"
                          value={item.expected_closing_quantity}
                        />
                      </div>

                      <div className="mt-4">
                        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Actual closing quantity *
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={closingStock[item.product_id] ?? ""}
                          onChange={(event) =>
                            updateClosingStock(
                              item.product_id,
                              event.target.value,
                            )
                          }
                          placeholder="Enter quantity remaining"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                        />

                        {variance !== null && (
                          <p
                            className={`mt-2 text-xs font-medium ${
                              variance < 0
                                ? "text-red-600"
                                : variance > 0
                                  ? "text-amber-600"
                                  : "text-green-600"
                            }`}
                          >
                            {variance === 0
                              ? "Stock matches expected quantity."
                              : variance < 0
                                ? `${formatQuantity(Math.abs(variance))} less than expected`
                                : `${formatQuantity(variance)} more than expected`}
                          </p>
                        )}
                      </div>

                      <div className="mt-3">
                        <input
                          type="text"
                          value={stockNotes[item.product_id] || ""}
                          onChange={(event) =>
                            setStockNotes((previous) => ({
                              ...previous,
                              [item.product_id]: event.target.value,
                            }))
                          }
                          placeholder="Explain any stock differences (optional)"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                    </div>
                  );
                })}

                {preview.items.length === 0 && (
                  <div className="rounded-xl border border-dashed border-gray-300 py-10 text-center dark:border-gray-700">
                    <Package
                      className="mx-auto mb-2 text-gray-400"
                      size={30}
                    />

                    <p className="text-sm text-gray-500">
                      No inventory items found for this report.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Expenses */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <SectionHeading
                  icon={<Receipt size={19} />}
                  title="Daily Expenses"
                />

                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(totalExpenses)}
                </span>
              </div>

              <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={expenseForm.expense_description}
                    onChange={(event) =>
                      setExpenseForm((previous) => ({
                        ...previous,
                        expense_description: event.target.value,
                      }))
                    }
                    placeholder="What was the money spent on?"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />

                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={expenseForm.amount}
                    onChange={(event) =>
                      setExpenseForm((previous) => ({
                        ...previous,
                        amount: event.target.value,
                      }))
                    }
                    placeholder="Amount (MWK)"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />

                  <input
                    type="text"
                    value={expenseForm.recipient_name}
                    onChange={(event) =>
                      setExpenseForm((previous) => ({
                        ...previous,
                        recipient_name: event.target.value,
                      }))
                    }
                    placeholder="Paid to (optional)"
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />

                  <select
                    value={expenseForm.payment_method}
                    onChange={(event) =>
                      setExpenseForm((previous) => ({
                        ...previous,
                        payment_method: event.target.value as ExpensePaymentMethod,
                      }))
                    }
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={expenseForm.notes}
                  onChange={(event) =>
                    setExpenseForm((previous) => ({
                      ...previous,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Additional expense details (optional)"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />

                <button
                  type="button"
                  onClick={addExpense}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-600 px-4 py-2.5 text-sm font-medium text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20"
                >
                  <Plus size={16} />
                  Add Expense
                </button>

                {expenses.length > 0 && (
                  <div className="space-y-2 border-t border-gray-200 pt-3 dark:border-gray-700">
                    {expenses.map((expense, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                            {expense.expense_description}
                          </p>

                          <p className="text-xs capitalize text-gray-500">
                            {expense.payment_method.replace("_", " ")}
                            {expense.recipient_name
                              ? ` · ${expense.recipient_name}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(Number(expense.amount))}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeExpense(index)}
                            aria-label="Remove expense"
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Cash Reconciliation */}
            <section>
              <SectionHeading
                icon={<Wallet size={19} />}
                title="Cash Reconciliation"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SummaryCard
                  label="Expected Cash Balance"
                  value={formatCurrency(expectedCash)}
                  highlight
                />

                <SummaryCard
                  label="All Expenses"
                  value={formatCurrency(totalExpenses)}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Actual Cash Counted (MWK) *
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={actualCashCounted}
                    onChange={(event) =>
                      setActualCashCounted(event.target.value)
                    }
                    placeholder="Enter actual cash counted"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Cash Handed Over (MWK)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={cashHandedOver}
                    onChange={(event) =>
                      setCashHandedOver(event.target.value)
                    }
                    placeholder="Enter amount handed over"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              {cashDifference !== null && (
                <div className="mt-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      Cash Difference
                    </span>

                    <span
                      className={`font-bold ${
                        cashDifference < 0
                          ? "text-red-600"
                          : cashDifference > 0
                            ? "text-amber-600"
                            : "text-green-600"
                      }`}
                    >
                      {formatCurrency(cashDifference)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Actual cash counted minus expected cash after cash expenses.
                  </p>
                </div>
              )}
            </section>

            {/* Notes */}
            <section>
              <label className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
                General Notes
              </label>

              <textarea
                rows={4}
                value={reportNotes}
                onChange={(event) => setReportNotes(event.target.value)}
                placeholder="Record anything important about today's operations, including prepaid collections, customer arrangements or unusual transactions..."
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </section>

            {/* Submission warning */}
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <p>
                Once submitted, this report is completed and cannot be edited.
                Closing this form without submitting discards your entries.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-2 border-t border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 size={17} />
                  Submit Daily Report
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <ConfirmDialog
          title="Submit Daily Report?"
          message="Are you sure you want to submit this daily shop report? Once submitted, the report will be marked as completed and you will not be able to edit it."
          confirmText="Submit Report"
          cancelText="Go Back"
          variant="success"
          loading={submitting}
          onConfirm={confirmSubmit}
          onCancel={() => setShowConfirmDialog(false)}
        />
      )}
    </>
  );
};

// Section heading
const SectionHeading = ({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) => (
  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
    <span className="text-green-600">{icon}</span>
    {title}
  </h3>
);

// Summary card
const SummaryCard = ({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) => (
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

// Quantity information
const QuantityInfo = ({
  label,
  value,
}: {
  label: string;
  value: number;
}) => (
  <div className="rounded-lg bg-gray-50 p-2.5 dark:bg-gray-800">
    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>

    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
      {formatQuantity(value)}
    </p>
  </div>
);

export default CreateDailyShopReportModal;
