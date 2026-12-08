import { useMemo, useState } from "react";
import {
  Wallet,
  //Receipt,
  Users,
  //Calculator,
  Plus,
  Search,
  RefreshCw,
  Loader2,
  CalendarDays,
  UserRound,
  HandCoins,
} from "lucide-react";
import { toast } from "sonner";

import { useEmployeeCashAdvances } from "../../hooks/useEmployeeCashAdvances";
import type {
  EmployeeCashAdvance,
  EmployeeCashAdvanceCategory,
} from "../../services/employeeCashAdvances";

import TableActions from "../../components/TableActions";
import CreateEmployeeCashAdvanceModal from "./components/CreateEmployeeCashAdvanceModal";
import ViewEmployeeCashAdvanceModal from "./components/ViewEmployeeCashAdvanceModal";
import EditEmployeeCashAdvanceModal from "./components/EditEmployeeCashAdvanceModal";
import ConfirmDialog from "../../components/ConfirmDialog";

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
  other: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

function formatDate(date?: string | null) {
  if (!date) return "—";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(amount: number | null | undefined) {
  return new Intl.NumberFormat("en-MW", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function getEmployeeName(advance: EmployeeCashAdvance) {
  if (!advance.employees) return "Unknown Employee";

  return `${advance.employees.first_name} ${advance.employees.last_name}`;
}

function EmployeeCashAdvancesPage() {
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAdvance, setSelectedAdvance] =
    useState<EmployeeCashAdvance | null>(null);
  const [editingAdvance, setEditingAdvance] =
    useState<EmployeeCashAdvance | null>(null);
  const [deletingAdvance, setDeletingAdvance] =
    useState<EmployeeCashAdvance | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<
    EmployeeCashAdvanceCategory | "all"
  >("all");

  const { advances, summary, loading, error, fetchAdvances, removeAdvance } =
    useEmployeeCashAdvances({
      category: categoryFilter === "all" ? undefined : categoryFilter,
    });
  const filteredAdvances = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return advances;

    return advances.filter((advance) => {
      const employeeName = getEmployeeName(advance).toLowerCase();

      const employeeNumber =
        advance.employees?.employee_number?.toLowerCase() || "";

      const reason = advance.reason?.toLowerCase() || "";

      return (
        employeeName.includes(query) ||
        employeeNumber.includes(query) ||
        reason.includes(query)
      );
    });
  }, [advances, search]);

   
  const handleRefresh = async () => {
    await fetchAdvances();
    toast.success("Cash advances refreshed successfully");
  };

  const handleCreateSuccess = async () => {
    await fetchAdvances();
  };

  const openView = (advance: EmployeeCashAdvance) => {
    setSelectedAdvance(advance);
  };

  const openEdit = (advance: EmployeeCashAdvance) => {
    setEditingAdvance(advance);
  };

  const openDelete = (advance: EmployeeCashAdvance) => {
    setDeletingAdvance(advance);
  };

  const handleConfirmDelete = async () => {
    if (!deletingAdvance) return;

    try {
      setDeleting(true);

      await removeAdvance(deletingAdvance.id);

      toast.success("Cash advance deleted successfully");

      setDeletingAdvance(null);
    } catch (error) {
      console.error("Error deleting cash advance:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete cash advance",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Employee Cash Advances
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track employee cash advances and other outstanding amounts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-800"
        >
          <Plus size={18} />
          Record Advance
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2">
        <StatCard
          title="Total Outstanding"
          value={`MWK ${formatAmount(summary?.total_advances)}`}
          icon={<Wallet size={22} />}
          iconClass="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
        />
     
        <StatCard
          title="Employees Owing"
          value={summary?.employees_with_advances || 0}
          icon={<Users size={22} />}
          iconClass="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
        />
       
      </div>

      {/* Cash Advances List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-4 dark:border-gray-800 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Advance Records
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              View and manage employee outstanding amounts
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

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(
                  event.target.value as EmployeeCashAdvanceCategory | "all",
                )
              }
              className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Categories</option>
              <option value="cash_advance">Cash Advance</option>
              <option value="farm_products">Farm Products</option>
              <option value="damaged_products">Damaged Products</option>
              <option value="other">Other</option>
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              title="Refresh cash advances"
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />

              <span className="sm:hidden">Refresh</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
              <tr>
                <th className="px-5 py-4 font-semibold">Employee</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Reason</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Loader2
                      size={28}
                      className="mx-auto animate-spin text-green-600"
                    />

                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                      Loading cash advances...
                    </p>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredAdvances.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <HandCoins
                      size={36}
                      className="mx-auto text-gray-300 dark:text-gray-700"
                    />

                    <p className="mt-3 font-medium text-gray-700 dark:text-gray-300">
                      No cash advances found
                    </p>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {search
                        ? "Try adjusting your search."
                        : "Employee cash advance records will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAdvances.map((advance) => (
                  <AdvanceTableRow
                    key={advance.id}
                    advance={advance}
                    onView={() => openView(advance)}
                    onEdit={() => openEdit(advance)}
                    onDelete={() => openDelete(advance)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && !error && (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-5 py-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800 dark:text-gray-400">
            <p>
              Showing{" "}
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {filteredAdvances.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {advances.length}
              </span>{" "}
              records
            </p>

            <p>Employee Cash Advances</p>
          </div>
        )}
      </div>

      {/* Create Cash Advance Modal */}
      {showCreateModal && (
        <CreateEmployeeCashAdvanceModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View Cash Advance Modal */}
      {selectedAdvance && (
        <ViewEmployeeCashAdvanceModal
          advance={selectedAdvance}
          onClose={() => setSelectedAdvance(null)}
        />
      )}
      {/* Edit Cash Advance Modal */}
      {editingAdvance && (
        <EditEmployeeCashAdvanceModal
          advance={editingAdvance}
          onClose={() => setEditingAdvance(null)}
          onSuccess={handleCreateSuccess}
        />
      )}
      {/* Delete Confirmation Dialog */}
      {deletingAdvance && (
        <ConfirmDialog
          title="Delete Cash Advance"
          message={`Are you sure you want to delete this cash advance record for ${getEmployeeName(deletingAdvance)}? This action cannot be undone.`}
          confirmText="Delete Record"
          cancelText="Keep Record"
          variant="danger"
          loading={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingAdvance(null)}
        />
      )}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconClass: string;
}

function StatCard({ title, value, icon, iconClass }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <p className="mt-2 break-words text-xl font-bold text-gray-900 dark:text-gray-100">
            {value}
          </p>
        </div>

        <div className={`shrink-0 rounded-xl p-3 ${iconClass}`}>{icon}</div>
      </div>
    </div>
  );
}

interface AdvanceTableRowProps {
  advance: EmployeeCashAdvance;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function AdvanceTableRow({
  advance,
  onView,
  onEdit,
  onDelete,
}: AdvanceTableRowProps) {
  return (
    <tr className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50">
      {/* Employee */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <UserRound size={18} />
          </div>

          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {getEmployeeName(advance)}
            </p>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              {advance.employees?.employee_number || "No employee number"}
            </p>

            {advance.employees?.department && (
              <p className="mt-0.5 text-xs text-gray-400">
                {advance.employees.department}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${categoryStyles[advance.category]}`}
        >
          {categoryLabels[advance.category]}
        </span>
      </td>

      {/* Amount */}
      <td className="px-5 py-4">
        <p className="font-semibold text-gray-900 dark:text-gray-100">
          MWK {formatAmount(advance.amount)}
        </p>
      </td>

      {/* Date */}
      <td className="px-5 py-4">
        <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
          <CalendarDays size={15} />
          {formatDate(advance.advance_date)}
        </span>
      </td>

      {/* Reason */}
      <td className="px-5 py-4">
        <p className="max-w-xs truncate text-gray-600 dark:text-gray-400">
          {advance.reason || "—"}
        </p>
      </td>

      {/* Actions */}
      <td className="px-5 py-4 text-right">
        <TableActions onView={onView} onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  );
}

export default EmployeeCashAdvancesPage;
