
import { useMemo, useState, type FormEvent } from "react";
import {
  X,
  Loader2,
  CreditCard,
  Wallet,
  Receipt,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  recordServicePayment,
  type ServiceSale,
  type ServicePaymentMethod,
} from "../../../services/serviceSales";

interface RecordServicePaymentModalProps {
  sale: ServiceSale;
  onClose: () => void;
  onSuccess: () => void;
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const RecordServicePaymentModal = ({
  sale,
  onClose,
  onSuccess,
}: RecordServicePaymentModalProps) => {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<ServicePaymentMethod>("cash");
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const totalAmount = Number(sale.total_amount) || 0;
  const amountPaid = Number(sale.amount_paid) || 0;

  const outstandingBalance = Math.max(
    0,
    totalAmount - amountPaid
  );

  const paymentAmount = Number(amount) || 0;

  const remainingBalance = useMemo(
    () => Math.max(0, outstandingBalance - paymentAmount),
    [outstandingBalance, paymentAmount]
  );

  const isValidAmount =
    paymentAmount > 0 &&
    Number.isFinite(paymentAmount) &&
    paymentAmount <= outstandingBalance;

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-green-900";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isValidAmount) {
      toast.error(
        paymentAmount > outstandingBalance
          ? "Payment cannot exceed the outstanding balance."
          : "Please enter a valid payment amount."
      );
      return;
    }

    try {
      setSubmitting(true);

      await recordServicePayment({
        service_sale_id: sale.id,
        amount: paymentAmount,
        payment_method: paymentMethod,
        payment_reference: paymentReference.trim() || null,
        notes: notes.trim() || null,
      });

      toast.success("Payment recorded successfully.");
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to record service payment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div className="flex max-h-[95vh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
              <CreditCard className="h-5 w-5 text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Record Payment
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {sale.service_sale_code}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">

            {/* SALE INFORMATION */}
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <div className="mb-3 flex items-center gap-2">
                <Receipt
                  size={17}
                  className="text-green-600"
                />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Transaction Summary
                </h3>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Customer
                  </span>
                  <span className="text-right font-medium text-gray-900 dark:text-white">
                    {sale.customer_name || "Walk-in customer"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Total Amount
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatPrice(totalAmount)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Amount Already Paid
                  </span>
                  <span className="font-medium text-green-700 dark:text-green-400">
                    {formatPrice(amountPaid)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t border-gray-200 pt-3 dark:border-gray-700">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Outstanding Balance
                  </span>
                  <span className="font-bold text-red-600 dark:text-red-400">
                    {formatPrice(outstandingBalance)}
                  </span>
                </div>
              </div>
            </div>

            {/* PAYMENT AMOUNT */}
            <div>
              <label className={labelClass}>
                Payment Amount (MWK){" "}
                <span className="text-red-500">*</span>
              </label>

              <input
                type="number"
                min="0.01"
                max={outstandingBalance}
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount received"
                className={inputClass}
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Maximum: {formatPrice(outstandingBalance)}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setAmount(outstandingBalance.toString())
                  }
                  className="text-xs font-semibold text-green-700 hover:underline dark:text-green-400"
                >
                  Pay Full Balance
                </button>
              </div>

              {paymentAmount > outstandingBalance && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle size={14} />
                  Amount exceeds the outstanding balance.
                </p>
              )}
            </div>

            {/* PAYMENT PREVIEW */}
            {paymentAmount > 0 &&
              paymentAmount <= outstandingBalance && (
                <div className="rounded-xl bg-green-50 p-4 dark:bg-green-900/20">
                  <div className="flex items-center gap-2">
                    <Wallet
                      size={17}
                      className="text-green-700 dark:text-green-400"
                    />
                    <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                      Payment Preview
                    </p>
                  </div>

                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600 dark:text-gray-300">
                      <span>Payment Received</span>
                      <span className="font-semibold">
                        {formatPrice(paymentAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-green-200 pt-2 font-semibold text-gray-900 dark:border-green-900 dark:text-white">
                      <span>Remaining Balance</span>
                      <span className="text-green-700 dark:text-green-400">
                        {formatPrice(remainingBalance)}
                      </span>
                    </div>

                    <p className="text-xs text-green-700 dark:text-green-400">
                      {remainingBalance === 0
                        ? "This payment will fully settle the sale."
                        : "This payment will be recorded as a partial payment."}
                    </p>
                  </div>
                </div>
              )}

            {/* PAYMENT METHOD */}
            <div>
              <label className={labelClass}>
                Payment Method <span className="text-red-500">*</span>
              </label>

              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as ServicePaymentMethod
                  )
                }
                required
                className={inputClass}
              >
                <option value="cash">Cash</option>
                <option value="mobile_money">Mobile Money</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </div>

            {/* REFERENCE */}
            <div>
              <label className={labelClass}>
                Payment Reference
                <span className="ml-1 text-xs font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <input
                type="text"
                value={paymentReference}
                onChange={(e) =>
                  setPaymentReference(e.target.value)
                }
                placeholder="Transaction ID or reference number"
                className={inputClass}
              />
            </div>

            {/* NOTES */}
            <div>
              <label className={labelClass}>
                Payment Notes
                <span className="ml-1 text-xs font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional payment information..."
                className={inputClass}
              />
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex flex-col-reverse gap-2 border-t border-gray-200 p-4 sm:flex-row sm:justify-end sm:px-6 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                !isValidAmount ||
                sale.status === "cancelled"
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Recording...
                </>
              ) : (
                <>
                  <CreditCard size={17} />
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

export default RecordServicePaymentModal;
