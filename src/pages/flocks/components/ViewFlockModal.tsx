
import { useState } from "react";
import {
  X,
  PlusCircle,
  History,
  ArrowRightLeft,
} from "lucide-react";

import type { LivestockFlock } from "../../../services/livestockFlocks";
import RecordMovementModal from "./RecordMovementModal";
import MovementHistoryModal from "./MovementHistoryModal";

interface ViewFlockModalProps {
  flock: LivestockFlock;
  onClose: () => void;
  onMovementSuccess?: () => void;
}

const ViewFlockModal = ({
  flock,
  onClose,
  onMovementSuccess,
}: ViewFlockModalProps) => {
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const formatDate = (date: string | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString();
  };

  const formatQuantity = (quantity: number | null | undefined) =>
    (quantity ?? 0).toLocaleString();

  const details = [
    { label: "Group Code", value: flock.flock_code },
    { label: "Species", value: flock.species?.name || "—" },
    { label: "Species Code", value: flock.species?.code || "—" },
    { label: "Farm", value: flock.farms?.name || "—" },
    { label: "Farm Code", value: flock.farms?.farm_code || "—" },
    { label: "Breed", value: flock.breed || "—" },
    { label: "Purpose", value: flock.purpose || "—" },
    {
      label: "Date Established",
      value: formatDate(flock.date_established),
    },
    {
      label: "Date Registered",
      value: formatDate(flock.created_at),
    },
  ];

  const inputClass =
    "rounded-lg bg-gray-50 px-3 py-2.5 text-sm text-gray-900 dark:bg-gray-800 dark:text-gray-100";

  const handleMovementSuccess = () => {
    setShowMovementModal(false);
    onMovementSuccess?.();
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Animal Group Details
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View and manage your registered animal group.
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

          <div className="space-y-6 p-5">

            {/* GENERAL INFORMATION */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                General Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {details.map((item) => (
                  <div key={item.label}>
                    <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                      {item.label}
                    </p>

                    <div className={inputClass}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* POPULATION INFORMATION */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Group Population
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                  <p className="text-xs font-medium text-green-700 dark:text-green-400">
                    Total Animals
                  </p>

                  <p className="mt-2 text-2xl font-bold text-green-800 dark:text-green-300">
                    {formatQuantity(flock.total_quantity)}
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    Male Animals
                  </p>

                  <p className="mt-2 text-2xl font-bold text-blue-800 dark:text-blue-300">
                    {formatQuantity(flock.male_quantity)}
                  </p>
                </div>

                <div className="rounded-lg bg-pink-50 p-4 dark:bg-pink-900/20">
                  <p className="text-xs font-medium text-pink-700 dark:text-pink-400">
                    Female Animals
                  </p>

                  <p className="mt-2 text-2xl font-bold text-pink-800 dark:text-pink-300">
                    {formatQuantity(flock.female_quantity)}
                  </p>
                </div>
              </div>
            </section>

            {/* STOCK MANAGEMENT */}
            <section className="rounded-xl border border-green-200 bg-green-50/60 p-4 dark:border-green-900/50 dark:bg-green-900/10">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                  <ArrowRightLeft size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Stock Management
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                    Record new animals, sales, deaths and stock adjustments.
                    Every movement is saved in the group's history.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setShowMovementModal(true)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-green-800"
                >
                  <PlusCircle size={18} />
                  Record Stock Movement
                </button>

                <button
                  type="button"
                  onClick={() => setShowHistoryModal(true)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-green-700 bg-white px-4 py-3 text-sm font-medium text-green-800 transition hover:bg-green-50 dark:border-green-700 dark:bg-gray-900 dark:text-green-400 dark:hover:bg-green-900/20"
                >
                  <History size={18} />
                  View Movement History
                </button>
              </div>

              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                <History size={13} className="mr-1 inline" />
                Population changes are tracked for accountability.
              </p>
            </section>

            {/* NOTES */}
            <section>
              <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Notes
              </h3>

              <div className={inputClass}>
                {flock.notes || "No additional notes."}
              </div>
            </section>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end border-t border-gray-200 p-5 dark:border-gray-800">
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

      {/* RECORD MOVEMENT MODAL */}
      {showMovementModal && (
        <RecordMovementModal
          flock={flock}
          onClose={() => setShowMovementModal(false)}
          onSuccess={handleMovementSuccess}
        />
      )}

      {/* MOVEMENT HISTORY MODAL */}
      {showHistoryModal && (
        <MovementHistoryModal
          flock={flock}
          onClose={() => setShowHistoryModal(false)}
        />
      )}
    </>
  );
};

export default ViewFlockModal;
