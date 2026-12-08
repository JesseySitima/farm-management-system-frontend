
import { useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserMinus,
  UserX,
  Plus,
  Search,
  RefreshCw,
  Loader2,
  BriefcaseBusiness,
  CalendarDays,
  Building2,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { useEmployees } from "../../hooks/useEmployees";
import type {
  Employee,
  EmployeeStatusFilter,
} from "../../services/employees";

import TableActions from "../../components/TableActions";

import CreateEmployeeModal from "./components/CreateEmployeeModal";
import EditEmployeeModal from "./components/EditEmployeeModal";
import ViewEmployeeModal from "./components/ViewEmployeeModal";
import EmployeeAssignmentsModal from "./components/EmployeeAssignmentsModal";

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

const statusLabels: Record<string, string> = {
  active: "Active",
  on_leave: "On Leave",
  suspended: "Suspended",
  terminated: "Terminated",
};

const employmentTypeLabels: Record<string, string> = {
  permanent: "Permanent",
  contract: "Contract",
  casual: "Casual",
  temporary: "Temporary",
};

function formatDate(date?: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function EmployeesPage() {
  const [statusFilter, setStatusFilter] =
    useState<EmployeeStatusFilter>("all");

  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignmentsModal, setShowAssignmentsModal] =
    useState(false);

  const {
    employees,
    loading,
    error,
    fetchEmployees,
  } = useEmployees(statusFilter, search);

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
        value?.toLowerCase().includes(query)
      );
    });
  }, [employees, search]);

  const statistics = useMemo(() => {
    return {
      total: employees.length,
      active: employees.filter(
        (employee) => employee.employment_status === "active"
      ).length,
      onLeave: employees.filter(
        (employee) => employee.employment_status === "on_leave"
      ).length,
      terminated: employees.filter(
        (employee) => employee.employment_status === "terminated"
      ).length,
    };
  }, [employees]);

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
    <div className="space-y-6 p-4 md:p-6">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Employee Management
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage employee records, employment details, and work assignments.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Employees"
          value={statistics.total}
          icon={<Users size={22} />}
          iconClass="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
        />

        <StatCard
          title="Active Employees"
          value={statistics.active}
          icon={<UserCheck size={22} />}
          iconClass="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
        />

        <StatCard
          title="On Leave"
          value={statistics.onLeave}
          icon={<UserMinus size={22} />}
          iconClass="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
        />

        <StatCard
          title="Terminated"
          value={statistics.terminated}
          icon={<UserX size={22} />}
          iconClass="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
        />

      </div>

      {/* Employee List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-4 dark:border-gray-800 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Employees
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              View and manage registered employees
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search employees..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 sm:w-64 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as EmployeeStatusFilter
                )
              }
              className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="suspended">Suspended</option>
              <option value="terminated">Terminated</option>
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              title="Refresh employees"
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              <span className="sm:hidden">Refresh</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  Employee
                </th>

                <th className="px-5 py-4 font-semibold">
                  Department / Job Title
                </th>

                <th className="px-5 py-4 font-semibold">
                  Employment Type
                </th>

                <th className="px-5 py-4 font-semibold">
                  Hire Date
                </th>

                <th className="px-5 py-4 font-semibold">
                  Assignments
                </th>

                <th className="px-5 py-4 font-semibold">
                  Status
                </th>

                <th className="px-5 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Loader2
                      size={28}
                      className="mx-auto animate-spin text-green-600"
                    />

                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                      Loading employees...
                    </p>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {error}
                    </p>

                    <button
                      onClick={handleRefresh}
                      className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Users
                      size={36}
                      className="mx-auto text-gray-300 dark:text-gray-700"
                    />

                    <p className="mt-3 font-medium text-gray-700 dark:text-gray-300">
                      No employees found
                    </p>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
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

        {/* Table Footer */}
        {!loading && !error && (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-5 py-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800 dark:text-gray-400">
            <p>
              Showing{" "}
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {filteredEmployees.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {employees.length}
              </span>{" "}
              employees
            </p>

            <p>
              Employee Management
            </p>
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

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconClass: string;
}

function StatCard({
  title,
  value,
  icon,
  iconClass,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconClass}`}>
          {icon}
        </div>
      </div>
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
  return (
    <tr className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50">

      {/* Employee */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
            {employee.first_name.charAt(0)}
            {employee.last_name.charAt(0)}
          </div>

          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {employee.first_name} {employee.last_name}
            </p>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              {employee.employee_number}
            </p>

            {employee.email && (
              <p className="mt-0.5 text-xs text-gray-400">
                {employee.email}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* Department / Job Title */}
      <td className="px-5 py-4">
        <p className="font-medium text-gray-800 dark:text-gray-200">
          {employee.department || "—"}
        </p>

        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
          {employee.job_title || "No job title"}
        </p>
      </td>

      {/* Employment Type */}
      <td className="px-5 py-4">
        <span className="inline-flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
          <BriefcaseBusiness
            size={15}
            className="text-gray-400"
          />

          {employmentTypeLabels[employee.employment_type || ""] || "—"}
        </span>
      </td>

      {/* Hire Date */}
      <td className="px-5 py-4">
        <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
          <CalendarDays size={15} />

          {formatDate(employee.hire_date)}
        </span>
      </td>

      {/* Assignments */}
      <td className="px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
            <Building2 size={13} />

            {employee.employee_farms?.length || 0}
          </span>

          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
            <Store size={13} />

            {employee.employee_shops?.length || 0}
          </span>
        </div>
      </td>

      {/* Status */}
      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            statusStyles[employee.employment_status] ||
            "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          {statusLabels[employee.employment_status] ||
            employee.employment_status}
        </span>
      </td>

      {/* Actions */}
      <td className="px-5 py-4 text-right">
        <TableActions
          onView={onView}
          onEdit={onEdit}
          onAssign={onAssignments}
        />
      </td>

    </tr>
  );
}

export default EmployeesPage;
