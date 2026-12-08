
import {
  X,
  UserRound,
  BriefcaseBusiness,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  Building2,
  Store,
  ShieldCheck,
  Hash,
} from "lucide-react";

import type { Employee } from "../../../services/employees";

interface ViewEmployeeModalProps {
  employee: Employee;
  onClose: () => void;
}

function ViewEmployeeModal({
  employee,
  onClose,
}: ViewEmployeeModalProps) {
  const formatDate = (date?: string | null) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString();
  };

  const formatStatus = (status: string) => {
    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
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

  const statusStyles: Record<string, string> = {
    active:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    on_leave:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    suspended:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    terminated:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  const farms = employee.employee_farms || [];
  const shops = employee.employee_shops || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Employee Profile
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Complete information about this employee
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">

          {/* Employee Summary */}
          <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <UserRound size={24} />
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  {employee.first_name} {employee.last_name}
                </h3>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {employee.employee_number}
                </p>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {employee.job_title || "No job title specified"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusStyles[employee.employment_status] ||
                  "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                }`}
              >
                {formatStatus(employee.employment_status)}
              </span>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                {formatStatus(employee.employment_type)}
              </span>
            </div>
          </div>

          {/* Personal Information */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="First Name"
                value={employee.first_name}
                icon={UserRound}
              />

              <DetailItem
                label="Last Name"
                value={employee.last_name}
                icon={UserRound}
              />

              <DetailItem
                label="Gender"
                value={
                  employee.gender
                    ? formatStatus(employee.gender)
                    : null
                }
              />

              <DetailItem
                label="Date of Birth"
                value={formatDate(employee.date_of_birth)}
                icon={Calendar}
              />

              <DetailItem
                label="Phone Number"
                value={employee.phone}
                icon={Phone}
              />

              <DetailItem
                label="Email Address"
                value={employee.email}
                icon={Mail}
              />

              <DetailItem
                label="National ID"
                value={employee.national_id}
                icon={CreditCard}
              />

              <DetailItem
                label="Residential Address"
                value={employee.address}
                icon={MapPin}
              />
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Employment Information */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              Employment Information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem
                label="Department"
                value={employee.department}
                icon={Building2}
              />

              <DetailItem
                label="Job Title"
                value={employee.job_title}
                icon={BriefcaseBusiness}
              />

              <DetailItem
                label="Employment Type"
                value={formatStatus(employee.employment_type)}
              />

              <DetailItem
                label="Employment Status"
                value={formatStatus(employee.employment_status)}
              />

              <DetailItem
                label="Hire Date"
                value={formatDate(employee.hire_date)}
                icon={Calendar}
              />

              {employee.employment_status === "terminated" && (
                <DetailItem
                  label="Termination Date"
                  value={formatDate(employee.termination_date)}
                  icon={Calendar}
                />
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* System Account */}
          <div>
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
              System Account
            </h3>

            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {employee.user_id
                      ? "Linked to a system user account"
                      : "No system account linked"}
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {employee.user_id
                      ? "This employee has an associated login account."
                      : "This employee does not currently have login access."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Farm Assignments */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                Assigned Farms
              </h3>

              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                {farms.length} {farms.length === 1 ? "Farm" : "Farms"}
              </span>
            </div>

            {farms.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {farms.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800"
                  >
                    <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      <Building2 size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                        {assignment.farms?.name || "Unknown Farm"}
                      </p>

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {assignment.farms?.farm_code || "No farm code"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                This employee has not been assigned to any farm.
              </p>
            )}
          </div>

          {/* Shop Assignments */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                Assigned Shops
              </h3>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                {shops.length} {shops.length === 1 ? "Shop" : "Shops"}
              </span>
            </div>

            {shops.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {shops.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800"
                  >
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      <Store size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                        {assignment.shops?.name || "Unknown Shop"}
                      </p>

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {assignment.shops?.shop_code || "No shop code"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                This employee has not been assigned to any shop.
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <h3 className="mb-2 font-semibold text-gray-900 dark:text-gray-100">
              Additional Notes
            </h3>

            <p className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {employee.notes || "No additional notes provided."}
            </p>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800" />

          {/* Dates */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailItem
              label="Date Created"
              value={formatDate(employee.created_at)}
              icon={Calendar}
            />

            <DetailItem
              label="Last Updated"
              value={formatDate(employee.updated_at)}
              icon={Calendar}
            />

            <DetailItem
              label="Employee Number"
              value={employee.employee_number}
              icon={Hash}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <button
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

export default ViewEmployeeModal;
