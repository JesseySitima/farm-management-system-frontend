
import { useState } from "react";
import {
  X,
  HandCoins,
  CircleDollarSign,
  Wallet,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";

import {
  updateEmployeeCashAdvance,
  type EmployeeCashAdvance,
  type UpdateEmployeeCashAdvanceData,
} from "../../../services/employeeCashAdvances";

import { formatNumberWithCommas } from "../../../utils/formatters";

interface RecordEmployeeCashAdvancePaymentModalProps {
  advance: EmployeeCashAdvance;
  onClose: () => void;
  onSuccess: () => void;
}

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-green-500 dark:focus:ring-green-900";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

const formatCurrency = (amount: number) =>
  `MWK ${formatNumberWithCommas(String(amount))}`;

const RecordEmployeeCashAdvancePaymentModal = ({
  advance,
  onClose,
  onSuccess,
}: RecordEmployeeCashAdvancePaymentModalProps) => {
  const currentAmount = Number(advance.amount || 0);
  const currentAmountPaid = Number(advance.amount_paid || 0);

  const outstandingBalance = Math.max(
    0,
    currentAmount - currentAmountPaid,
  );

  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentDisplay, setPaymentDisplay] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const newTotalPaid = currentAmountPaid + paymentAmount;

  const remainingBalance = Math.max(
    0,
    outstandingBalance - paymentAmount,
  );

  const handlePaymentChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const formatted = formatNumberWithCommas(event.target.value);

    setPaymentDisplay(formatted);

    const numericValue = formatted.replace(/,/g, "");

    setPaymentAmount(
      numericValue === "" ? 0 : Number(numericValue),
    );
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      toast.error("Please enter a valid payment amount greater than zero");
      return;
    }

    if (paymentAmount > outstandingBalance) {
      toast.error(
        "Payment amount cannot exceed the outstanding balance",
      );
      return;
    }

    const payload: UpdateEmployeeCashAdvanceData = {
      amount_paid: newTotalPaid,
    };

    setSubmitting(true);

    try {
      await updateEmployeeCashAdvance(advance.id, payload);

      toast.success("Payment recorded successfully");

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to record cash advance payment:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to record payment",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400">
              <HandCoins size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Record Payment
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Record a repayment against this advance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-6">
          <div className="space-y-5">
            {/* BALANCE SUMMARY */}
            <section className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Outstanding Balance
                  </p>

                  <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(outstandingBalance)}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-100 p-3 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                  <CircleDollarSign size={24} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Original Advance
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(currentAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Already Paid
                  </p>

                  <p className="mt-1 text-sm font-semibold text-green-700 dark:text-green-400">
                    {formatCurrency(currentAmountPaid)}
                  </p>
                </div>
              </div>
            </section>

            {/* PAYMENT INPUT */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Wallet size={18} className="text-green-600" />

                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Payment Details
                </h3>
              </div>

              <label className={labelClass}>
                Amount Being Paid (MWK){" "}
                <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500 dark:text-gray-400">
                  MK
                </span>

                <input
                  type="text"
                  inputMode="decimal"
                  value={paymentDisplay}
                  onChange={handlePaymentChange}
                  className={`${inputClass} pl-11`}
                  placeholder="Enter payment amount"
                  disabled={submitting || outstandingBalance <= 0}
                  required
                  autoFocus
                />
              </div>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Maximum payment: {formatCurrency(outstandingBalance)}
              </p>
            </section>

            {/* PAYMENT PREVIEW */}
            <section className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/40 dark:bg-green-900/10">
              <p className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
                Payment Summary
              </p>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-600 dark:text-gray-400">
                    New payment
                  </span>

                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatCurrency(paymentAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-600 dark:text-gray-400">
                    Total paid after payment
                  </span>

                  <span className="font-semibold text-green-700 dark:text-green-400">
                    {formatCurrency(newTotalPaid)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-green-200 pt-3 dark:border-green-900/40">
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Remaining balance
                  </span>

                  <span className="text-base font-bold text-gray-900 dark:text-white">
                    {formatCurrency(remainingBalance)}
                  </span>
                </div>
              </div>
            </section>

            {outstandingBalance <= 0 && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                This advance has already been fully paid.
              </p>
            )}
          </div>

          {/* FOOTER */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                outstandingBalance <= 0 ||
                paymentAmount <= 0 ||
                paymentAmount > outstandingBalance
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Recording...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Record Payment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordEmployeeCashAdvancePaymentModal;
