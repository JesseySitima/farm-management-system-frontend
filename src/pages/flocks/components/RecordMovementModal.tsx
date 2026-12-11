
import { useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { X, Loader2, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";

import {
  recordLivestockMovement,
  type LivestockFlock,
  type LivestockMovementType,
  type AdjustmentDirection,
  type RecordLivestockMovementData,
} from "../../../services/livestockFlocks";

interface RecordMovementModalProps {
  flock: LivestockFlock;
  onClose: () => void;
  onSuccess: () => void;
}

const RecordMovementModal = ({
  flock,
  onClose,
  onSuccess,
}: RecordMovementModalProps) => {
  const [formData, setFormData] = useState({
    movement_type: "new_stock" as LivestockMovementType,
    adjustment_direction: "increase" as AdjustmentDirection,
    male_quantity: "",
    female_quantity: "",
    reason: "",
    reference_number: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const males = formData.male_quantity === ""
    ? 0
    : Number(formData.male_quantity);

  const females = formData.female_quantity === ""
    ? 0
    : Number(formData.female_quantity);

  const movementQuantity = males + females;

  const isIncrease =
    formData.movement_type === "new_stock" ||
    (formData.movement_type === "adjustment" &&
      formData.adjustment_direction === "increase");

  const isDecrease =
    formData.movement_type === "sale" ||
    formData.movement_type === "death" ||
    (formData.movement_type === "adjustment" &&
      formData.adjustment_direction === "decrease");

  const newMaleQuantity = useMemo(() => {
    return isIncrease
      ? flock.male_quantity + males
      : flock.male_quantity - males;
  }, [flock.male_quantity, males, isIncrease]);

  const newFemaleQuantity = useMemo(() => {
    return isIncrease
      ? flock.female_quantity + females
      : flock.female_quantity - females;
  }, [flock.female_quantity, females, isIncrease]);

  const newTotalQuantity = newMaleQuantity + newFemaleQuantity;

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    if (name === "male_quantity" || name === "female_quantity") {
      if (
        value !== "" &&
        (!Number.isInteger(Number(value)) || Number(value) < 0)
      ) {
        return;
      }
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !Number.isInteger(males) ||
      !Number.isInteger(females) ||
      males < 0 ||
      females < 0
    ) {
      toast.error("Quantities must be non-negative whole numbers.");
      return;
    }

    if (movementQuantity <= 0) {
      toast.error("Please enter at least one animal.");
      return;
    }

    if (isDecrease) {
      if (males > flock.male_quantity) {
        toast.error(
          `Only ${flock.male_quantity} male animals are available.`,
        );
        return;
      }

      if (females > flock.female_quantity) {
        toast.error(
          `Only ${flock.female_quantity} female animals are available.`,
        );
        return;
      }
    }

    if (
      formData.movement_type === "adjustment" &&
      !formData.adjustment_direction
    ) {
      toast.error("Please select an adjustment direction.");
      return;
    }

    const payload: RecordLivestockMovementData = {
      movement_type: formData.movement_type,
      male_quantity: males,
      female_quantity: females,
      ...(formData.movement_type === "adjustment" && {
        adjustment_direction: formData.adjustment_direction,
      }),
      ...(formData.reason.trim() && {
        reason: formData.reason.trim(),
      }),
      ...(formData.reference_number.trim() && {
        reference_number: formData.reference_number.trim(),
      }),
    };

    try {
      setSubmitting(true);

      await recordLivestockMovement(flock.id, payload);

      toast.success("Animal movement recorded successfully.");
      onSuccess();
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

      toast.error(message || "Failed to record animal movement.");
    } finally {
      setSubmitting(false);
    }
  };

  const movementOptions: {
    value: LivestockMovementType;
    label: string;
    description: string;
  }[] = [
    {
      value: "new_stock",
      label: "New Stock",
      description: "Add newly purchased or received animals.",
    },
    {
      value: "sale",
      label: "Sale",
      description: "Record animals sold from this group.",
    },
    {
      value: "death",
      label: "Death",
      description: "Record animals that have died.",
    },
    {
      value: "adjustment",
      label: "Stock Adjustment",
      description: "Correct the recorded animal population.",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Record Animal Movement
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {flock.flock_code} · {flock.species?.name ?? "Animal Group"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">

          {/* CURRENT POPULATION */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Current Population
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  Male
                </p>
                <p className="mt-1 text-xl font-bold text-blue-900 dark:text-blue-100">
                  {flock.male_quantity}
                </p>
              </div>

              <div className="rounded-lg bg-pink-50 p-3 dark:bg-pink-900/20">
                <p className="text-xs text-pink-700 dark:text-pink-300">
                  Female
                </p>
                <p className="mt-1 text-xl font-bold text-pink-900 dark:text-pink-100">
                  {flock.female_quantity}
                </p>
              </div>

              <div className="rounded-lg bg-green-50 p-3 dark:bg-green-900/20">
                <p className="text-xs text-green-700 dark:text-green-300">
                  Total
                </p>
                <p className="mt-1 text-xl font-bold text-green-900 dark:text-green-100">
                  {flock.total_quantity}
                </p>
              </div>
            </div>
          </div>

          {/* MOVEMENT TYPE */}
          <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <label className={labelClass}>Movement Type *</label>

            <select
              name="movement_type"
              value={formData.movement_type}
              onChange={handleChange}
              className={inputClass}
            >
              {movementOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              {
                movementOptions.find(
                  (option) => option.value === formData.movement_type,
                )?.description
              }
            </p>
          </div>

          {/* ADJUSTMENT DIRECTION */}
          {formData.movement_type === "adjustment" && (
            <div>
              <label className={labelClass}>
                Adjustment Direction *
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      adjustment_direction: "increase",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition ${
                    formData.adjustment_direction === "increase"
                      ? "border-green-600 bg-green-50 text-green-800 dark:border-green-500 dark:bg-green-900/20 dark:text-green-300"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  }`}
                >
                  <TrendingUp size={17} />
                  Increase
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      adjustment_direction: "decrease",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition ${
                    formData.adjustment_direction === "decrease"
                      ? "border-red-600 bg-red-50 text-red-800 dark:border-red-500 dark:bg-red-900/20 dark:text-red-300"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  }`}
                >
                  <TrendingDown size={17} />
                  Decrease
                </button>
              </div>
            </div>
          )}

          {/* QUANTITIES */}
          <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Movement Quantities
            </h3>

            <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
              Enter the number of male and female animals involved in this
              movement.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={labelClass}>Male Quantity *</label>

                <input
                  type="number"
                  name="male_quantity"
                  value={formData.male_quantity}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  placeholder="0"
                  className={inputClass}
                />

                {isDecrease && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Available: {flock.male_quantity}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Female Quantity *</label>

                <input
                  type="number"
                  name="female_quantity"
                  value={formData.female_quantity}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  placeholder="0"
                  className={inputClass}
                />

                {isDecrease && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Available: {flock.female_quantity}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Total Movement</label>

                <input
                  type="number"
                  value={movementQuantity}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-gray-100 font-semibold dark:bg-gray-700`}
                />

                <p className="mt-1 text-xs text-green-700 dark:text-green-400">
                  Automatically calculated
                </p>
              </div>
            </div>
          </div>

          {/* POPULATION PREVIEW */}
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Population After Movement
            </h3>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Male
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {flock.male_quantity} → {newMaleQuantity}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Female
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {flock.female_quantity} → {newFemaleQuantity}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                New Total
              </span>

              <span
                className={`text-xl font-bold ${
                  isIncrease
                    ? "text-green-700 dark:text-green-400"
                    : "text-red-700 dark:text-red-400"
                }`}
              >
                {newTotalQuantity}
              </span>
            </div>

            {isDecrease &&
              (males > flock.male_quantity ||
                females > flock.female_quantity) && (
                <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-300">
                  The requested quantity exceeds the available population.
                  Please correct the quantities.
                </p>
              )}
          </div>

          {/* ADDITIONAL INFORMATION */}
          <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Additional Information
            </h3>

            <div>
              <label className={labelClass}>
                Reason / Description
              </label>

              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows={3}
                placeholder={
                  formData.movement_type === "death"
                    ? "e.g. Disease, injury or natural causes..."
                    : formData.movement_type === "sale"
                      ? "e.g. Sold to customer..."
                      : formData.movement_type === "adjustment"
                        ? "Explain why this adjustment is necessary..."
                        : "Additional details about this movement..."
                }
                className={inputClass}
              />
            </div>

            <div className="mt-4">
              <label className={labelClass}>
                Reference Number (optional)
              </label>

              <input
                type="text"
                name="reference_number"
                value={formData.reference_number}
                onChange={handleChange}
                placeholder="e.g. Invoice or receipt number"
                className={inputClass}
              />
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                movementQuantity <= 0 ||
                (isDecrease &&
                  (males > flock.male_quantity ||
                    females > flock.female_quantity))
              }
              className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {submitting ? "Recording..." : "Record Movement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordMovementModal;
