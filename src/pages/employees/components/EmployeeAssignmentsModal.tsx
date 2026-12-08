
import { useEffect, useState } from "react";
import {
  X,
  Building2,
  Store,
  Plus,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import {
  getEmployeeById,
  assignEmployeeToFarm,
  removeEmployeeFromFarm,
  assignEmployeeToShop,
  removeEmployeeFromShop,
  type Employee,
} from "../../../services/employees";

import {
  getActiveFarms,
  type Farm,
} from "../../../services/farms";

import {
  getShops,
  type Shop,
} from "../../../services/shops";

import ConfirmDialog from "../../../components/ConfirmDialog";

interface EmployeeAssignmentsModalProps {
  employee: Employee;
  onClose: () => void;
  onSuccess: () => void;
}

type PendingRemoval =
  | {
      type: "farm";
      id: string;
      name: string;
      farmId: string;
    }
  | {
      type: "shop";
      id: string;
      name: string;
      shopId: string;
    };

const selectClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-green-500 dark:focus:ring-green-900";

function EmployeeAssignmentsModal({
  employee,
  onClose,
  onSuccess,
}: EmployeeAssignmentsModalProps) {
  const [currentEmployee, setCurrentEmployee] =
    useState<Employee>(employee);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);

  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedShop, setSelectedShop] = useState("");

  const [loading, setLoading] = useState(true);
  const [assigningFarm, setAssigningFarm] = useState(false);
  const [assigningShop, setAssigningShop] = useState(false);
  const [removingAssignment, setRemovingAssignment] =
    useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);
  const [pendingRemoval, setPendingRemoval] =
    useState<PendingRemoval | null>(null);

  const employeeFarms = currentEmployee.employee_farms || [];
  const employeeShops = currentEmployee.employee_shops || [];

  const loadData = async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [employeeData, farmData, shopData] =
        await Promise.all([
          getEmployeeById(employee.id),
          getActiveFarms(),
          getShops(),
        ]);

      setCurrentEmployee(employeeData);
      setFarms(farmData.filter((farm) => farm.is_active));
      setShops(shopData.filter((shop) => shop.is_active));
    } catch (error: any) {
      console.error("Failed to load assignment information:", error);

      toast.error(
        error?.response?.data?.message ||
          "Unable to load assignment information"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [employee.id]);

  const handleAssignFarm = async () => {
    if (!selectedFarm) {
      toast.error("Please select a farm");
      return;
    }

    setAssigningFarm(true);

    try {
      await assignEmployeeToFarm(
        currentEmployee.id,
        selectedFarm
      );

      toast.success("Employee assigned to farm successfully");
      setSelectedFarm("");
      await loadData(true);
      onSuccess();
    } catch (error: any) {
      console.error("Failed to assign employee to farm:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to assign employee to farm"
      );
    } finally {
      setAssigningFarm(false);
    }
  };

  const handleAssignShop = async () => {
    if (!selectedShop) {
      toast.error("Please select a shop");
      return;
    }

    setAssigningShop(true);

    try {
      await assignEmployeeToShop(
        currentEmployee.id,
        selectedShop
      );

      toast.success("Employee assigned to shop successfully");
      setSelectedShop("");
      await loadData(true);
      onSuccess();
    } catch (error: any) {
      console.error("Failed to assign employee to shop:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to assign employee to shop"
      );
    } finally {
      setAssigningShop(false);
    }
  };

  const handleRemoveAssignment = async () => {
    if (!pendingRemoval) return;

    const removal = pendingRemoval;

    setRemovingAssignment(removal.id);

    try {
      if (removal.type === "farm") {
        await removeEmployeeFromFarm(
          currentEmployee.id,
          removal.farmId
        );

        toast.success("Farm assignment removed successfully");
      } else {
        await removeEmployeeFromShop(
          currentEmployee.id,
          removal.shopId
        );

        toast.success("Shop assignment removed successfully");
      }

      setPendingRemoval(null);
      await loadData(true);
      onSuccess();
    } catch (error: any) {
      console.error("Failed to remove assignment:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to remove assignment"
      );
    } finally {
      setRemovingAssignment(null);
    }
  };

  const assignedFarmIds = new Set(
    employeeFarms.map((assignment) => assignment.farm_id)
  );

  const assignedShopIds = new Set(
    employeeShops.map((assignment) => assignment.shop_id)
  );

  const availableFarms = farms.filter(
    (farm) => !assignedFarmIds.has(farm.id)
  );

  const availableShops = shops.filter(
    (shop) => !assignedShopIds.has(shop.id)
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Employee Assignments
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Manage farms and shops assigned to this employee
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            >
              <X size={20} />
            </button>
          </div>

          {/* Employee Summary */}
          <div className="border-b border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-800/50">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  {currentEmployee.first_name} {currentEmployee.last_name}
                </h3>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {currentEmployee.employee_number}
                  {currentEmployee.job_title
                    ? ` · ${currentEmployee.job_title}`
                    : ""}
                </p>
              </div>

              <div className="flex gap-2">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  {employeeFarms.length} Farms
                </span>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  {employeeShops.length} Shops
                </span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-7 overflow-y-auto p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2
                  size={32}
                  className="animate-spin text-green-600"
                />

                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                  Loading assignments...
                </p>
              </div>
            ) : (
              <>
                {/* Farm Assignments */}
                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      <Building2 size={19} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        Farm Assignments
                      </h3>

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Assign this employee to one or more farms
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                      value={selectedFarm}
                      onChange={(event) =>
                        setSelectedFarm(event.target.value)
                      }
                      className={selectClass}
                      disabled={assigningFarm}
                    >
                      <option value="">
                        Select a farm to assign
                      </option>

                      {availableFarms.map((farm) => (
                        <option key={farm.id} value={farm.id}>
                          {farm.name} ({farm.farm_code})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleAssignFarm}
                      disabled={!selectedFarm || assigningFarm}
                      className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {assigningFarm ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Plus size={17} />
                      )}

                      Assign Farm
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    {employeeFarms.length > 0 ? (
                      employeeFarms.map((assignment) => (
                        <div
                          key={assignment.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800"
                        >
                          <div className="flex min-w-0 items-center gap-3">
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

                          <button
                            type="button"
                            onClick={() =>
                              setPendingRemoval({
                                type: "farm",
                                id: assignment.id,
                                name:
                                  assignment.farms?.name || "this farm",
                                farmId: assignment.farm_id,
                              })
                            }
                            disabled={removingAssignment !== null}
                            title="Remove farm assignment"
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                        This employee has not been assigned to any farms.
                      </p>
                    )}
                  </div>

                  {availableFarms.length === 0 && farms.length > 0 && (
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      All active farms have already been assigned.
                    </p>
                  )}

                  {farms.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                      No active farms are currently available.
                    </p>
                  )}
                </section>

                <div className="border-t border-gray-100 dark:border-gray-800" />

                {/* Shop Assignments */}
                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      <Store size={19} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        Shop Assignments
                      </h3>

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Assign this employee to one or more shops
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                      value={selectedShop}
                      onChange={(event) =>
                        setSelectedShop(event.target.value)
                      }
                      className={selectClass}
                      disabled={assigningShop}
                    >
                      <option value="">
                        Select a shop to assign
                      </option>

                      {availableShops.map((shop) => (
                        <option key={shop.id} value={shop.id}>
                          {shop.name}
                          {shop.shop_code
                            ? ` (${shop.shop_code})`
                            : ""}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleAssignShop}
                      disabled={!selectedShop || assigningShop}
                      className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {assigningShop ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Plus size={17} />
                      )}

                      Assign Shop
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    {employeeShops.length > 0 ? (
                      employeeShops.map((assignment) => (
                        <div
                          key={assignment.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800"
                        >
                          <div className="flex min-w-0 items-center gap-3">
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

                          <button
                            type="button"
                            onClick={() =>
                              setPendingRemoval({
                                type: "shop",
                                id: assignment.id,
                                name:
                                  assignment.shops?.name || "this shop",
                                shopId: assignment.shop_id,
                              })
                            }
                            disabled={removingAssignment !== null}
                            title="Remove shop assignment"
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                        This employee has not been assigned to any shops.
                      </p>
                    )}
                  </div>

                  {availableShops.length === 0 && shops.length > 0 && (
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      All active shops have already been assigned.
                    </p>
                  )}

                  {shops.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                      No active shops are currently available.
                    </p>
                  )}
                </section>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4 dark:border-gray-800">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={loading || refreshing}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={onClose}
              className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {pendingRemoval && (
        <ConfirmDialog
          title={
            pendingRemoval.type === "farm"
              ? "Remove Farm Assignment"
              : "Remove Shop Assignment"
          }
          message={`Are you sure you want to remove ${pendingRemoval.name} from this employee's assignments?`}
          confirmText="Remove Assignment"
          cancelText="Keep Assignment"
          variant="danger"
          loading={removingAssignment !== null}
          onConfirm={handleRemoveAssignment}
          onCancel={() => setPendingRemoval(null)}
        />
      )}
    </>
  );
}

export default EmployeeAssignmentsModal;
