
import { useEffect, useState } from "react";
import {
  X,
  Loader2,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingCart,
  Skull,
  ClipboardList,
  History,
  ChevronDown,
  CalendarDays,
  User,
} from "lucide-react";
import { toast } from "sonner";

import {
  getLivestockMovementHistory,
  type LivestockFlock,
  type LivestockMovement,
} from "../../../services/livestockFlocks";

interface MovementHistoryModalProps {
  flock: LivestockFlock;
  onClose: () => void;
}

const MovementHistoryModal = ({
  flock,
  onClose,
}: MovementHistoryModalProps) => {
  const [movements, setMovements] = useState<LivestockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMovement, setExpandedMovement] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const history = await getLivestockMovementHistory(flock.id);
        setMovements(history);
      } catch (error: unknown) {
        const message =
          error &&
          typeof error === "object" &&
          "response" in error
            ? (
                error as {
                  response?: {
                    data?: {
                      message?: string;
                    };
                  };
                }
              ).response?.data?.message
            : undefined;

        toast.error(message || "Failed to load movement history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [flock.id]);

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatQuantity = (quantity: number | null | undefined) =>
    (quantity ?? 0).toLocaleString();

  const getMovementDetails = (movement: LivestockMovement) => {
    switch (movement.movement_type) {
      case "new_stock":
        return {
          label: "New Stock",
          description: "Animals added to the group",
          icon: ArrowDownLeft,
          color: "green",
          sign: "+",
        };

      case "sale":
        return {
          label: "Sale",
          description: "Animals sold",
          icon: ShoppingCart,
          color: "blue",
          sign: "-",
        };

      case "death":
        return {
          label: "Death",
          description: "Animals recorded as deceased",
          icon: Skull,
          color: "red",
          sign: "-",
        };

      case "adjustment":
        return movement.adjustment_direction === "increase"
          ? {
              label: "Stock Adjustment",
              description: "Population increased",
              icon: ArrowUpRight,
              color: "green",
              sign: "+",
            }
          : {
              label: "Stock Adjustment",
              description: "Population decreased",
              icon: ArrowDownLeft,
              color: "orange",
              sign: "-",
            };

      default:
        return {
          label: "Movement",
          description: "Animal population movement",
          icon: ClipboardList,
          color: "gray",
          sign: "",
        };
    }
  };

  const colorClasses: Record<string, string> = {
    green: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    orange: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    gray: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  };

  const toggleMovement = (movementId: string) => {
    setExpandedMovement((current) =>
      current === movementId ? null : movementId,
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* HEADER */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div>
            <div className="flex items-center gap-2">
              <History
                size={20}
                className="text-green-700 dark:text-green-400"
              />

              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Movement History
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {flock.flock_code} · {flock.species?.name || "Animal Group"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* CURRENT POPULATION */}
        <div className="grid grid-cols-3 gap-3 border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Male
            </p>
            <p className="mt-1 text-xl font-bold text-blue-900 dark:text-blue-200">
              {formatQuantity(flock.male_quantity)}
            </p>
          </div>

          <div className="rounded-lg bg-pink-50 p-3 dark:bg-pink-900/20">
            <p className="text-xs font-medium text-pink-700 dark:text-pink-400">
              Female
            </p>
            <p className="mt-1 text-xl font-bold text-pink-900 dark:text-pink-200">
              {formatQuantity(flock.female_quantity)}
            </p>
          </div>

          <div className="rounded-lg bg-green-50 p-3 dark:bg-green-900/20">
            <p className="text-xs font-medium text-green-700 dark:text-green-400">
              Total
            </p>
            <p className="mt-1 text-xl font-bold text-green-900 dark:text-green-200">
              {formatQuantity(flock.total_quantity)}
            </p>
          </div>
        </div>

        {/* HISTORY */}
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Recorded Movements
              </h3>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Select a movement to view its full details.
              </p>
            </div>

            {!loading && movements.length > 0 && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {movements.length}{" "}
                {movements.length === 1 ? "record" : "records"}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500 dark:text-gray-400">
              <Loader2 size={20} className="animate-spin" />
              Loading movement history...
            </div>
          ) : movements.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center dark:border-gray-700">
              <History
                size={32}
                className="mx-auto text-gray-400 dark:text-gray-500"
              />

              <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                No movements recorded yet
              </p>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Stock additions, sales, deaths and adjustments will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {movements.map((movement) => {
                const details = getMovementDetails(movement);
                const Icon = details.icon;
                const isExpanded = expandedMovement === movement.id;

                const totalMoved =
                  movement.male_quantity + movement.female_quantity;

                return (
                  <div
                    key={movement.id}
                    className={`overflow-hidden rounded-xl border transition-colors ${
                      isExpanded
                        ? "border-green-300 dark:border-green-800"
                        : "border-gray-200 dark:border-gray-800"
                    }`}
                  >
                    {/* COLLAPSED ROW */}
                    <button
                      type="button"
                      onClick={() => toggleMovement(movement.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <div
                        className={`shrink-0 rounded-lg p-2.5 ${colorClasses[details.color]}`}
                      >
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {details.label}
                          </h4>

                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${colorClasses[details.color]}`}
                          >
                            {details.sign}
                            {formatQuantity(totalMoved)} animals
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={13} />
                            {formatDateTime(movement.created_at)}
                          </span>

                          <span>
                            After:{" "}
                            <strong className="font-semibold text-gray-700 dark:text-gray-300">
                              {formatQuantity(movement.new_total_quantity)}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <ChevronDown
                        size={19}
                        className={`shrink-0 text-gray-400 transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-green-600" : ""
                        }`}
                      />
                    </button>

                    {/* EXPANDED DETAILS */}
                    {isExpanded && (
                      <div className="space-y-4 border-t border-gray-200 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-gray-800/30">

                        {/* DESCRIPTION */}
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {details.description}
                          {movement.adjustment_direction && (
                            <>
                              {" · "}
                              Direction:{" "}
                              <span className="font-medium capitalize text-gray-700 dark:text-gray-300">
                                {movement.adjustment_direction}
                              </span>
                            </>
                          )}
                        </p>

                        {/* QUANTITIES */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="rounded-lg bg-white p-3 dark:bg-gray-900">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Male Movement
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                              {details.sign}
                              {formatQuantity(movement.male_quantity)}
                            </p>
                          </div>

                          <div className="rounded-lg bg-white p-3 dark:bg-gray-900">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Female Movement
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                              {details.sign}
                              {formatQuantity(movement.female_quantity)}
                            </p>
                          </div>

                          <div className="rounded-lg bg-white p-3 dark:bg-gray-900">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Total Movement
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                              {details.sign}
                              {formatQuantity(totalMoved)}
                            </p>
                          </div>
                        </div>

                        {/* BEFORE AND AFTER */}
                        <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                          <p className="mb-3 text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Population Before and After
                          </p>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Before
                              </p>

                              <p className="mt-1 text-lg font-bold text-gray-900 dark:text-gray-100">
                                {formatQuantity(
                                  movement.previous_total_quantity,
                                )}
                              </p>

                              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Male:{" "}
                                {formatQuantity(
                                  movement.previous_male_quantity,
                                )}
                              </p>

                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Female:{" "}
                                {formatQuantity(
                                  movement.previous_female_quantity,
                                )}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                After
                              </p>

                              <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
                                {formatQuantity(movement.new_total_quantity)}
                              </p>

                              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Male:{" "}
                                {formatQuantity(movement.new_male_quantity)}
                              </p>

                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Female:{" "}
                                {formatQuantity(movement.new_female_quantity)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* REASON */}
                        {movement.reason && (
                          <div>
                            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                              Reason / Description
                            </p>

                            <p className="mt-1 text-sm text-gray-800 dark:text-gray-200">
                              {movement.reason}
                            </p>
                          </div>
                        )}

                        {/* REFERENCE */}
                        {movement.reference_number && (
                          <div>
                            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                              Reference Number
                            </p>

                            <p className="mt-1 text-sm text-gray-800 dark:text-gray-200">
                              {movement.reference_number}
                            </p>
                          </div>
                        )}

                        {/* RECORDED BY */}
                        <div className="flex items-start gap-2 border-t border-gray-200 pt-3 dark:border-gray-700">
                          <User
                            size={16}
                            className="mt-0.5 text-gray-400"
                          />

                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Recorded by
                            </p>

                            <p className="mt-0.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                              {movement.recorded_by_user
                                ? `${movement.recorded_by_user.first_name} ${movement.recorded_by_user.last_name}`
                                : "Unknown user"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="sticky bottom-0 flex justify-end border-t border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default MovementHistoryModal;
