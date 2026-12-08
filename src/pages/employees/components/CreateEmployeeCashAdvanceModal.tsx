
import { useEffect, useState } from "react";
import {
  X,
  Wallet,
  User,
  CalendarDays,
  Tag,
  FileText,
  Loader2,
  Save,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  createEmployeeCashAdvance,
  type CreateEmployeeCashAdvanceData,
  type EmployeeCashAdvanceCategory,
} from "../../../services/employeeCashAdvances";

import {
  getActiveEmployees,
  type Employee,
} from "../../../services/employees";

import { formatNumberWithCommas } from "../../../utils/formatters";

interface CreateEmployeeCashAdvanceModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-green-500 dark:focus:ring-green-900";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialFormData: CreateEmployeeCashAdvanceData = {
  employee_id: "",
  amount: 0,
  category: "cash_advance",
  reason: "",
  advance_date: getTodayDate(),
};

const CreateEmployeeCashAdvanceModal = ({
  onClose,
  onSuccess,
}: CreateEmployeeCashAdvanceModalProps) => {
  const [formData, setFormData] =
    useState<CreateEmployeeCashAdvanceData>(initialFormData);

  const [amountDisplay, setAmountDisplay] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchEmployees = async () => {
      setLoadingEmployees(true);

      try {
        const result = await getActiveEmployees();
        setEmployees(result);
      } catch (error) {
        console.error("Failed to load employees:", error);
        toast.error("Unable to load active employees");
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchEmployees();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAmountChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const formatted = formatNumberWithCommas(event.target.value);

    setAmountDisplay(formatted);

    const numericValue = formatted.replace(/,/g, "");

    setFormData((previous) => ({
      ...previous,
      amount: numericValue === "" ? 0 : Number(numericValue),
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.employee_id) {
      toast.error("Please select an employee");
      return;
    }

    if (
      !Number.isFinite(formData.amount) ||
      formData.amount <= 0
    ) {
      toast.error("Please enter a valid amount greater than zero");
      return;
    }

    if (!formData.category) {
      toast.error("Please select a category");
      return;
    }

    if (!formData.advance_date) {
      toast.error("Please select the advance date");
      return;
    }

    const payload: CreateEmployeeCashAdvanceData = {
      employee_id: formData.employee_id,
      amount: formData.amount,
      category: formData.category,
      reason: formData.reason?.trim() || undefined,
      advance_date: formData.advance_date,
    };

    setSubmitting(true);

    try {
      await createEmployeeCashAdvance(payload);

      toast.success("Employee cash advance recorded successfully");

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to record employee cash advance:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to record employee cash advance",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions: {
    value: EmployeeCashAdvanceCategory;
    label: string;
  }[] = [
    { value: "cash_advance", label: "Cash Advance" },
    { value: "farm_products", label: "Farm Products" },
    { value: "damaged_products", label: "Damaged Products" },
    { value: "other", label: "Other" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
              <Wallet size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Record Cash Advance
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Record an amount owed by an employee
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-6">
          <div className="space-y-5">
            {/* Employee */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <User size={18} className="text-green-600" />

                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Employee Information
                </h3>
              </div>

              <label className={labelClass}>
                Select Employee <span className="text-red-500">*</span>
              </label>

              <select
                name="employee_id"
                value={formData.employee_id}
                onChange={handleChange}
                className={inputClass}
                disabled={loadingEmployees || submitting}
                required
              >
                <option value="">
                  {loadingEmployees
                    ? "Loading employees..."
                    : "Select an employee"}
                </option>

                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.first_name} {employee.last_name}
                    {employee.employee_number
                      ? ` — ${employee.employee_number}`
                      : ""}
                  </option>
                ))}
              </select>

              {!loadingEmployees && employees.length === 0 && (
                <div className="mt-3 flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />

                  <span>
                    No active employees were found. Register or activate an
                    employee before recording an advance.
                  </span>
                </div>
              )}
            </section>

            {/* Advance Details */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Wallet size={18} className="text-green-600" />

                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Advance Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Amount (MWK) <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500 dark:text-gray-400">
                      MK
                    </span>

                    <input
                      type="text"
                      inputMode="decimal"
                      value={amountDisplay}
                      onChange={handleAmountChange}
                      className={`${inputClass} pl-11`}
                      placeholder="e.g. 50,000"
                      disabled={submitting}
                      required
                    />
                  </div>

                  <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                    Enter the amount owed by the employee.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Category <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Tag
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      disabled={submitting}
                      required
                    >
                      {categoryOptions.map((category) => (
                        <option
                          key={category.value}
                          value={category.value}
                        >
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Advance Date <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="date"
                      name="advance_date"
                      value={formData.advance_date}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      disabled={submitting}
                      required
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Reason */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FileText size={18} className="text-green-600" />

                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Reason
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    Optional
                  </span>
                </h3>
              </div>

              <textarea
                name="reason"
                value={formData.reason || ""}
                onChange={handleChange}
                rows={4}
                className={inputClass}
                placeholder="Provide a brief explanation for this advance..."
                disabled={submitting}
              />
            </section>
          </div>

          {/* Footer */}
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
                loadingEmployees ||
                employees.length === 0
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Record Advance
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEmployeeCashAdvanceModal;
