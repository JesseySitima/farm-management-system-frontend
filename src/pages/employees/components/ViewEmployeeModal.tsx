
import { useState } from "react";
import {
  X,
  UserRound,
  Wallet,
} from "lucide-react";

import type { Employee } from "../../../services/employees";

import EmployeeDetailsTab from "./EmployeeDetailsTab";
import EmployeeCashAdvancesTab from "./EmployeeCashAdvancesTab";

interface ViewEmployeeModalProps {
  employee: Employee;
  onClose: () => void;
}

type EmployeeTab = "details" | "advances";

function ViewEmployeeModal({
  employee,
  onClose,
}: ViewEmployeeModalProps) {
  const [activeTab, setActiveTab] = useState<EmployeeTab>("details");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Employee Profile
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                {employee.first_name} {employee.last_name} ·{" "}
                {employee.employee_number}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 overflow-x-auto border-b border-gray-200 px-4 dark:border-gray-800 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("details")}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeTab === "details"
                ? "border-green-600 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <UserRound size={17} />
            Employee Details
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("advances")}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeTab === "advances"
                ? "border-green-600 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <Wallet size={17} />
            Cash Advances
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "details" && (
            <EmployeeDetailsTab employee={employee} />
          )}

          {activeTab === "advances" && (
            <EmployeeCashAdvancesTab employee={employee} />
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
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

export default ViewEmployeeModal;
