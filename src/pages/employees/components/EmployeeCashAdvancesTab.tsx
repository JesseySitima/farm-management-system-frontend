
import { useState } from "react";
import {
  Wallet,
  Receipt,
  Loader2,
  RefreshCw,
  CircleDollarSign,
  CheckCircle2,
  Eye,
  X,
  CalendarDays,
  FileText,
  Tag,
} from "lucide-react";

import type { Employee } from "../../../services/employees";
import { useEmployeeCashAdvances } from "../../../hooks/useEmployeeCashAdvances";

interface EmployeeCashAdvancesTabProps {
  employee: Employee;
}

function EmployeeCashAdvancesTab({
  employee,
}: EmployeeCashAdvancesTabProps) {
  const {
    advances,
    loading,
    error,
    fetchAdvances,
  } = useEmployeeCashAdvances({
    employee_id: employee.id,
  });

  const [selectedAdvance, setSelectedAdvance] = useState<
    (typeof advances)[number] | null
  >(null);

  const formatDate = (date?: string | null) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return `MWK ${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatStatus = (value: string) => {
    return value
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      cash_advance: "Cash Advance",
      farm_products: "Farm Products",
      damaged_products: "Damaged Products",
      other: "Other",
    };

    return labels[category] || formatStatus(category);
  };

  const getPaymentStatus = (amount: number, amountPaid: number) => {
    if (amountPaid <= 0) return "unpaid";
    if (amountPaid >= amount) return "paid";
    return "partially_paid";
  };

  const paymentStatusStyles: Record<string, string> = {
    unpaid:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    partially_paid:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    paid:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  };

  const totalAdvances = advances.reduce(
    (total, advance) => total + Number(advance.amount || 0),
    0
  );

  const totalPaid = advances.reduce(
    (total, advance) => total + Number(advance.amount_paid || 0),
    0
  );

  const outstandingBalance = Math.max(0, totalAdvances - totalPaid);

  const selectedAmount = Number(selectedAdvance?.amount || 0);
  const selectedAmountPaid = Number(selectedAdvance?.amount_paid || 0);
  const selectedBalance = Math.max(
    0,
    selectedAmount - selectedAmountPaid
  );

  const selectedStatus = selectedAdvance
    ? getPaymentStatus(selectedAmount, selectedAmountPaid)
    : "";

  return (
    <div className="space-y-5">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Cash Advance History
          </h3>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            All recorded advances for {employee.first_name}{" "}
            {employee.last_name}.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdvances}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              <Wallet size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Advances
              </p>
              <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalAdvances)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Paid
              </p>
              <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
                {formatCurrency(totalPaid)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-3 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
              <CircleDollarSign size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Outstanding Balance
              </p>
              <p className="mt-1 text-lg font-bold text-orange-700 dark:text-orange-400">
                {formatCurrency(outstandingBalance)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
              <Receipt size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Records
              </p>
              <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {advances.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
          <Loader2 size={28} className="mb-3 animate-spin" />
          <p className="text-sm">Loading cash advance records...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-center dark:border-red-900/50 dark:bg-red-900/20">
          <p className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchAdvances}
            className="mt-3 text-sm font-semibold text-red-700 underline dark:text-red-400"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && advances.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center dark:border-gray-700">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
            <Wallet size={26} />
          </div>

          <p className="font-medium text-gray-800 dark:text-gray-200">
            No cash advances recorded
          </p>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            There are currently no cash advance records for this employee.
          </p>
        </div>
      )}

      {/* Advance Records */}
      {!loading && !error && advances.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Transaction Records
            </h4>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {advances.length}{" "}
              {advances.length === 1 ? "record" : "records"}
            </span>
          </div>

         <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    Balance
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {advances.map((advance) => {
                  const amount = Number(advance.amount || 0);
                  const amountPaid = Number(advance.amount_paid || 0);
                  const balance = Math.max(0, amount - amountPaid);

                  return (
                    <tr
                      key={advance.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="whitespace-nowrap px-4 py-4 text-gray-600 dark:text-gray-300">
                        {formatDate(advance.advance_date)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(amount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-orange-700 dark:text-orange-400">
                        {formatCurrency(balance)}
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedAdvance(advance)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              <tfoot className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/70">
                <tr>
                  <td className="px-4 py-4 font-semibold text-gray-700 dark:text-gray-200">
                    Total
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-gray-900 dark:text-white">
                    {formatCurrency(totalAdvances)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-orange-700 dark:text-orange-400">
                    {formatCurrency(outstandingBalance)}
                  </td>

                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* View Advance Modal */}
      {selectedAdvance && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedAdvance(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Cash Advance Details
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Complete information about this record
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAdvance(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Advance Amount
                  </p>
                  <p className="mt-2 text-base font-bold text-gray-900 dark:text-white">
                    {formatCurrency(selectedAmount)}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50 p-4 dark:bg-orange-900/20">
                  <p className="text-xs text-orange-700 dark:text-orange-400">
                    Outstanding Balance
                  </p>
                  <p className="mt-2 text-base font-bold text-orange-700 dark:text-orange-400">
                    {formatCurrency(selectedBalance)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 text-gray-400"
                  />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Advance Date
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                      {formatDate(selectedAdvance.advance_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Tag size={18} className="mt-0.5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Category
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                      {getCategoryLabel(selectedAdvance.category)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FileText
                    size={18}
                    className="mt-0.5 text-gray-400"
                  />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Reason
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900 dark:text-white">
                      {selectedAdvance.reason || "No reason provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-800">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Amount Paid
                    </p>
                    <p className="mt-1 text-sm font-semibold text-green-700 dark:text-green-400">
                      {formatCurrency(selectedAmountPaid)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Payment Status
                    </p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        paymentStatusStyles[selectedStatus]
                      }`}
                    >
                      {formatStatus(selectedStatus)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setSelectedAdvance(null)}
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeCashAdvancesTab;
