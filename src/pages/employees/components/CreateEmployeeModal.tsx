import { useEffect, useState } from "react";
import {
  X,
  User,
  BriefcaseBusiness,
  CalendarDays,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  UserRound,
  Loader2,
  Save,
  AlertCircle,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import {
  createEmployee,
  type CreateEmployeeData,
} from "../../../services/employees";

import { getUsers, type SystemUser } from "../../../services/users";
import { formatNumberWithCommas } from "../../../utils/formatters";

interface CreateEmployeeModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-green-500 dark:focus:ring-green-900";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

const initialFormData: CreateEmployeeData = {
  first_name: "",
  last_name: "",
  gender: undefined,
  date_of_birth: "",
  phone: "",
  email: "",
  address: "",
  national_id: "",
  department: "",
  job_title: "",
  employment_type: "permanent",
  employment_status: "active",
  hire_date: new Date().toISOString().split("T")[0],
  basic_salary: undefined,
  salary_currency: "MWK",
  user_id: "",
  notes: "",
};

const CreateEmployeeModal = ({
  onClose,
  onSuccess,
}: CreateEmployeeModalProps) => {
  const [formData, setFormData] = useState<CreateEmployeeData>(initialFormData);
  const [salaryDisplay, setSalaryDisplay] = useState("");
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoadingUsers(true);

      try {
        const result = await getUsers({
          page: 1,
          limit: 100,
        });

        setUsers(result.users.filter((user) => user.is_active));
      } catch (error) {
        console.error("Failed to load system users:", error);
        toast.error("Unable to load system users");
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "basic_salary"
          ? value === ""
            ? undefined
            : Number(value)
          : value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      toast.error("Please enter the employee's full name");
      return;
    }

    if (!formData.hire_date) {
      toast.error("Please select the hire date");
      return;
    }

    if (
      formData.basic_salary != null &&
      (!Number.isFinite(formData.basic_salary) || formData.basic_salary < 0)
    ) {
      toast.error("Please enter a valid salary amount");
      return;
    }

    const payload: CreateEmployeeData = {
      ...formData,
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      email: formData.email?.trim() || undefined,
      phone: formData.phone?.trim() || undefined,
      address: formData.address?.trim() || undefined,
      national_id: formData.national_id?.trim() || undefined,
      department: formData.department?.trim() || undefined,
      job_title: formData.job_title?.trim() || undefined,
      notes: formData.notes?.trim() || undefined,
      date_of_birth: formData.date_of_birth || undefined,
      user_id: formData.user_id || undefined,
      basic_salary: formData.basic_salary,
      salary_currency: formData.salary_currency || "MWK",
    };

    setSubmitting(true);

    try {
      await createEmployee(payload);

      toast.success("Employee registered successfully");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to create employee:", error);

      toast.error(
        error?.response?.data?.message || "Failed to register employee",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Register Employee
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Add a new employee to your organisation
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
          <div className="space-y-8">
            {/* Personal Information */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <User size={18} className="text-green-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Personal Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter first name"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter last name"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender || ""}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth || ""}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="relative">
                    <Phone
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      name="phone"
                      value={formData.phone || ""}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="e.g. 0991 234 567"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="email"
                      name="email"
                      value={formData.email || ""}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="employee@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>National ID</label>
                  <div className="relative">
                    <CreditCard
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      name="national_id"
                      value={formData.national_id || ""}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="Enter national ID"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Address</label>
                  <div className="relative">
                    <MapPin
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      name="address"
                      value={formData.address || ""}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="Enter residential address"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Employment Information */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <BriefcaseBusiness size={18} className="text-green-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Employment Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Department</label>
                  <input
                    name="department"
                    value={formData.department || ""}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. Livestock, Finance"
                  />
                </div>

                <div>
                  <label className={labelClass}>Job Title</label>
                  <input
                    name="job_title"
                    value={formData.job_title || ""}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. Farm Supervisor"
                  />
                </div>

                <div>
                  <label className={labelClass}>Employment Type</label>
                  <select
                    name="employment_type"
                    value={formData.employment_type || "permanent"}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="permanent">Permanent</option>
                    <option value="contract">Contract</option>
                    <option value="casual">Casual</option>
                    <option value="temporary">Temporary</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Employment Status</label>
                  <select
                    name="employment_status"
                    value={formData.employment_status || "active"}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="on_leave">On Leave</option>
                    <option value="suspended">Suspended</option>
                    <option value="terminated">Terminated</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Hire Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <CalendarDays
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="date"
                      name="hire_date"
                      value={formData.hire_date}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      required
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Salary Information */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Wallet size={18} className="text-green-600" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Salary Information
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Optional — you can add or update this later
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Basic Salary</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      name="basic_salary"
                      value={salaryDisplay}
                      onChange={(event) => {
                        const formatted = formatNumberWithCommas(
                          event.target.value,
                        );

                        setSalaryDisplay(formatted);

                        const numericValue = formatted.replace(/,/g, "");

                        setFormData((previous) => ({
                          ...previous,
                          basic_salary:
                            numericValue === ""
                              ? undefined
                              : Number(numericValue),
                        }));
                      }}
                      className={inputClass}
                      placeholder="e.g. 150,000"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Salary Currency</label>
                    <select
                      name="salary_currency"
                      value={formData.salary_currency || "MWK"}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="MWK">MWK — Malawian Kwacha</option>
                      <option value="USD">USD — US Dollar</option>
                      <option value="ZAR">ZAR — South African Rand</option>
                      <option value="GBP">GBP — British Pound</option>
                      <option value="EUR">EUR — Euro</option>
                    </select>
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  Enter the employee's agreed basic salary. The currency
                  defaults to MWK.
                </p>
              </div>
            </section>

            {/* Optional System Account */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={18} className="text-green-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  System Account
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    Optional
                  </span>
                </h3>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
                <label className={labelClass}>Link Existing User Account</label>

                <select
                  name="user_id"
                  value={formData.user_id || ""}
                  onChange={handleChange}
                  className={inputClass}
                  disabled={loadingUsers}
                >
                  <option value="">
                    {loadingUsers
                      ? "Loading system users..."
                      : "No system account"}
                  </option>

                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.first_name} {user.last_name} — {user.email}
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Link an existing login account if this employee needs access
                  to the system. You can also register employees without login
                  accounts.
                </p>

                {!loadingUsers && users.length === 0 && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    No active system users were found.
                  </div>
                )}
              </div>
            </section>

            {/* Notes */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <CreditCard size={18} className="text-green-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Additional Notes
                </h3>
              </div>

              <textarea
                name="notes"
                value={formData.notes || ""}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Any additional information about this employee..."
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
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Register Employee
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEmployeeModal;
