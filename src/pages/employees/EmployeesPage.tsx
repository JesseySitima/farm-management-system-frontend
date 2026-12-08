
import { useMemo, useState } from "react";
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Loader2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { useEmployees } from "../../hooks/useEmployees";
import type { Employee, EmployeeStatusFilter } from "../../services/employees";

import TableActions from "../../components/TableActions";

import CreateEmployeeModal from "./components/CreateEmployeeModal";
import EditEmployeeModal from "./components/EditEmployeeModal";
import ViewEmployeeModal from "./components/ViewEmployeeModal";
import EmployeeAssignmentsModal from "./components/EmployeeAssignmentsModal";

function EmployeesPage() {
  const [statusFilter, setStatusFilter] =
    useState<EmployeeStatusFilter>("all");
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignmentsModal, setShowAssignmentsModal] = useState(false);

  const { employees, loading, error, fetchEmployees } = useEmployees(
    statusFilter,
    search,
  );

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return employees;

    return employees.filter((employee) => {
      const searchableValues = [
        employee.employee_number,
        employee.first_name,
        employee.last_name,
        employee.email,
        employee.phone,
        employee.department,
        employee.job_title,
      ];

      return searchableValues.some((value) =>
        value?.toLowerCase().includes(query),
      );
    });
  }, [employees, search]);

  const handleRefresh = async () => {
    try {
      await fetchEmployees();
      toast.success("Employees refreshed successfully");
    } catch {
      toast.error("Failed to refresh employees");
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    fetchEmployees();
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setSelectedEmployee(null);
    fetchEmployees();
  };

  const handleAssignmentSuccess = () => {
    fetchEmployees();
  };

  const openView = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowViewModal(true);
  };

  const openEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
  };

  const openAssignments = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowAssignmentsModal(true);
  };

  const closeView = () => {
    setShowViewModal(false);
    setSelectedEmployee(null);
  };

  const closeEdit = () => {
    setShowEditModal(false);
    setSelectedEmployee(null);
  };

  const closeAssignments = () => {
    setShowAssignmentsModal(false);
    setSelectedEmployee(null);
  };

  return (
    <div className="space-y-5 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Employee Management
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage employee records and work assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
        >
          <Plus size={17} />
          Add Employee
        </button>
      </div>

      {/* Employee List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Employees
            </h2>

            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {filteredEmployees.length} employee
              {filteredEmployees.length === 1 ? "" : "s"} found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search employees..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as EmployeeStatusFilter)
              }
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="terminated">Terminated</option>
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              title="Refresh employees"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="sm:hidden">Refresh</span>
            </button>
          </div>
        </div>

        {/* Employee Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] table-auto text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
              <tr>
                <th className="w-[42%] px-4 py-3 font-semibold sm:px-5">
                  Employee
                </th>

                <th className="px-4 py-3 font-semibold sm:px-5">
                  Department / Job Title
                </th>

                <th className="w-[110px] px-4 py-3 text-right font-semibold sm:px-5">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center">
                    <Loader2
                      size={25}
                      className="mx-auto animate-spin text-green-600"
                    />
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Loading employees...
                    </p>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      className="mt-2 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center">
                    <Users
                      size={32}
                      className="mx-auto text-gray-300 dark:text-gray-700"
                    />

                    <p className="mt-2 font-medium text-gray-700 dark:text-gray-300">
                      No employees found
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {search
                        ? "Try adjusting your search."
                        : "Add your first employee to get started."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <EmployeeTableRow
                    key={employee.id}
                    employee={employee}
                    onView={() => openView(employee)}
                    onEdit={() => openEdit(employee)}
                    onAssignments={() => openAssignments(employee)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && !error && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400 sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {filteredEmployees.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {employees.length}
              </span>{" "}
              employees
            </span>

            <span>Employee Management</span>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateEmployeeModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {showViewModal && selectedEmployee && (
        <ViewEmployeeModal
          employee={selectedEmployee}
          onClose={closeView}
        />
      )}

      {showEditModal && selectedEmployee && (
        <EditEmployeeModal
          employeeId={selectedEmployee.id}
          onClose={closeEdit}
          onSuccess={handleEditSuccess}
        />
      )}

      {showAssignmentsModal && selectedEmployee && (
        <EmployeeAssignmentsModal
          employee={selectedEmployee}
          onClose={closeAssignments}
          onSuccess={handleAssignmentSuccess}
        />
      )}
    </div>
  );
}

interface EmployeeTableRowProps {
  employee: Employee;
  onView: () => void;
  onEdit: () => void;
  onAssignments: () => void;
}

function EmployeeTableRow({
  employee,
  onView,
  onEdit,
  onAssignments,
}: EmployeeTableRowProps) {
  const initials = `${employee.first_name?.charAt(0) || ""}${employee.last_name?.charAt(0) || ""}`;

  return (
    <tr className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/40">
      {/* Employee */}
      <td className="px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold uppercase text-green-700 dark:bg-green-900/30 dark:text-green-400">
            {initials || <UserRound size={17} />}
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900 dark:text-gray-100">
              {employee.first_name} {employee.last_name}
            </p>

            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {employee.employee_number}
            </p>

            {employee.email && (
              <p className="max-w-[240px] truncate text-xs text-gray-400 dark:text-gray-500">
                {employee.email}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* Department / Job Title */}
      <td className="px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {employee.department || "—"}
          </p>

          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {employee.job_title || "No job title"}
          </p>
        </div>
      </td>

      {/* Actions */}
      <td className="px-4 py-3 text-right sm:px-5">
        <div className="inline-flex justify-end">
          <TableActions
            onView={onView}
            onEdit={onEdit}
            onAssign={onAssignments}
          />
        </div>
      </td>
    </tr>
  );
}

export default EmployeesPage;
