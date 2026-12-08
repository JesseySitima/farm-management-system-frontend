
import {
  X,
  UserRound,
  Wallet,
  CalendarDays,
  Tag,
  FileText,
  Hash,
  Clock,
} from "lucide-react";

import type {
  EmployeeCashAdvance,
  EmployeeCashAdvanceCategory,
} from "../../../services/employeeCashAdvances";

interface ViewEmployeeCashAdvanceModalProps {
  advance: EmployeeCashAdvance;
  onClose: () => void;
}

const categoryLabels: Record<EmployeeCashAdvanceCategory, string> = {
  cash_advance: "Cash Advance",
  farm_products: "Farm Products",
  damaged_products: "Damaged Products",
  other: "Other",
};

const categoryStyles: Record<EmployeeCashAdvanceCategory, string> = {
  cash_advance:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  farm_products:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  damaged_products:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  other:
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

function ViewEmployeeCashAdvanceModal({
  advance,
  onClose,
}: ViewEmployeeCashAdvanceModalProps) {
  const employeeName = advance.employees
    ? `${advance.employees.first_name} ${advance.employees.last_name}`
    : "Unknown Employee";

  const formatDate = (date?: string | null) => {
    if (!date) return "Not provided";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      },
    );
  };

  const formatDateTime = (date?: string | null) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-MW", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  const DetailItem = ({
    label,
    value,
    icon: Icon,
  }: {
    label: string;
    value?: string | number | null;
    icon?: React.ElementType;
  }) => (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>

      <div className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
        {Icon && (
          <Icon
            size={16}
            className="shrink-0 text-gray-400 dark:text-gray-500"
          />
        )}

        <span>{value || "Not provided"}</span>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Cash Advance Details
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Complete information about this employee advance
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Advance Summary */}
          <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <Wallet size={24} />
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Recorded Amount
                </p>

                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  MWK {formatAmount(advance.amount)}
                </h3>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Advance date: {formatDate(advance.advance_date)}
                </p>
              </div>
            </div>

            <span
              className={`self-start rounded-full px-3 py-1 text-xs font-medium sm:self-center ${
                categoryStyles[advance.category]
              }`}
            >
              {categoryLabels[advance.category]}
            </span>
          </div>

          {/* Employee Information */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Employee Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Employee Name"
                value={employeeName}
                icon={UserRound}
              />

              <DetailItem
                label="Employee Number"
                value={advance.employees?.employee_number}
                icon={Hash}
              />

              <DetailItem
                label="Department"
                value={advance.employees?.department}
              />

              <DetailItem
                label="Job Title"
                value={advance.employees?.job_title}
              />
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Advance Information */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Advance Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Amount"
                value={`MWK ${formatAmount(advance.amount)}`}
                icon={Wallet}
              />

              <DetailItem
                label="Category"
                value={categoryLabels[advance.category]}
                icon={Tag}
              />

              <DetailItem
                label="Advance Date"
                value={formatDate(advance.advance_date)}
                icon={CalendarDays}
              />

              <DetailItem
                label="Record ID"
                value={advance.id}
                icon={Hash}
              />
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Reason */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <FileText
                size={18}
                className="text-green-600"
              />

              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                Reason / Description
              </h3>
            </div>

            <p className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {advance.reason || "No reason or description was provided."}
            </p>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Record Dates */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Record Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Date Created"
                value={formatDateTime(advance.created_at)}
                icon={Clock}
              />

              <DetailItem
                label="Last Updated"
                value={formatDateTime(advance.updated_at)}
                icon={CalendarDays}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ViewEmployeeCashAdvanceModal;
