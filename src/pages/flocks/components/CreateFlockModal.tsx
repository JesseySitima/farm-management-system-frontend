
import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useFarms } from "../../../hooks/useFarms";
import { useSpecies } from "../../../hooks/useSpecies";

import {
  createLivestockFlock,
  type CreateLivestockFlockData,
} from "../../../services/livestockFlocks";

interface RegisterFlockModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const RegisterFlockModal = ({
  onClose,
  onSuccess,
}: RegisterFlockModalProps) => {
  const { farms, loading: farmsLoading } = useFarms();
  const { species, loading: speciesLoading } = useSpecies();

  const [formData, setFormData] = useState({
    farm_id: "",
    species_id: "",
    breed: "",
    male_quantity: "",
    female_quantity: "",
    purpose: "",
    date_established: "",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const activeFarms = farms.filter((farm) => farm.is_active);

  const availableSpecies = species.filter(
    (item) => item.is_active && item.management_type === "flock",
  );

  const dataLoading = farmsLoading || speciesLoading;

  // Calculate total automatically from male and female quantities.
  const males = formData.male_quantity === ""
    ? 0
    : Number(formData.male_quantity);

  const females = formData.female_quantity === ""
    ? 0
    : Number(formData.female_quantity);

  const totalQuantity = males + females;

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    // Only allow non-negative whole numbers for animal quantities.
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.farm_id) {
      toast.error("Please select a farm.");
      return;
    }

    if (!formData.species_id) {
      toast.error("Please select a species.");
      return;
    }

    if (
      !Number.isInteger(males) ||
      !Number.isInteger(females) ||
      males < 0 ||
      females < 0
    ) {
      toast.error("Male and female quantities must be non-negative whole numbers.");
      return;
    }

    if (totalQuantity <= 0) {
      toast.error("Please enter at least one animal.");
      return;
    }

    const payload: CreateLivestockFlockData = {
      farm_id: formData.farm_id,
      species_id: formData.species_id,
      total_quantity: totalQuantity,
      male_quantity: males,
      female_quantity: females,
      ...(formData.breed.trim() && {
        breed: formData.breed.trim(),
      }),
      ...(formData.purpose.trim() && {
        purpose: formData.purpose.trim(),
      }),
      ...(formData.date_established && {
        date_established: formData.date_established,
      }),
      ...(formData.notes.trim() && {
        notes: formData.notes.trim(),
      }),
    };

    try {
      setSubmitting(true);

      await createLivestockFlock(payload);

      toast.success("Animal group registered successfully.");
      onSuccess();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to register animal group.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Register Animal Group
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Add a group of animals to one of your farms.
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

        {dataLoading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-gray-500 dark:text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            Loading farms and species...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-5">

            {activeFarms.length === 0 || availableSpecies.length === 0 ? (
              <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
                {activeFarms.length === 0 &&
                  "No active farms are available. Please create or activate a farm first."}

                {activeFarms.length > 0 &&
                  availableSpecies.length === 0 &&
                  "No active group-managed species are available. Please add a group-managed species first."}
              </div>
            ) : (
              <>
                {/* GROUP DETAILS */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Group Details
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Farm *</label>

                      <select
                        name="farm_id"
                        value={formData.farm_id}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      >
                        <option value="">Select farm</option>

                        {activeFarms.map((farm) => (
                          <option key={farm.id} value={farm.id}>
                            {farm.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Species *</label>

                      <select
                        name="species_id"
                        value={formData.species_id}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      >
                        <option value="">Select species</option>

                        {availableSpecies.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Breed (optional)</label>

                      <input
                        name="breed"
                        value={formData.breed}
                        onChange={handleChange}
                        placeholder="e.g. Sasso, Boer, Friesian"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* POPULATION DETAILS */}
                <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
                  <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Population Details
                  </h3>

                  <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                    Enter the male and female quantities. The total number
                    of animals will be calculated automatically.
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    {/* MALE */}
                    <div>
                      <label className={labelClass}>
                        Male Quantity
                      </label>

                      <input
                        type="number"
                        name="male_quantity"
                        value={formData.male_quantity}
                        onChange={handleChange}
                        min="0"
                        step="1"
                        placeholder="e.g. 120"
                        className={inputClass}
                      />
                    </div>

                    {/* FEMALE */}
                    <div>
                      <label className={labelClass}>
                        Female Quantity
                      </label>

                      <input
                        type="number"
                        name="female_quantity"
                        value={formData.female_quantity}
                        onChange={handleChange}
                        min="0"
                        step="1"
                        placeholder="e.g. 80"
                        className={inputClass}
                      />
                    </div>

                    {/* AUTOMATIC TOTAL */}
                    <div>
                      <label className={labelClass}>
                        Total Animals
                      </label>

                      <input
                        type="number"
                        value={totalQuantity}
                        readOnly
                        className={`${inputClass} cursor-not-allowed bg-gray-100 font-semibold dark:bg-gray-700`}
                      />

                      <p className="mt-1 text-xs text-green-700 dark:text-green-400">
                        Automatically calculated
                      </p>
                    </div>
                  </div>

                  {totalQuantity > 0 && (
                    <div className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-300">
                      <strong>{totalQuantity}</strong> animals in total
                      ({males} male and {females} female).
                    </div>
                  )}
                </div>

                {/* ADDITIONAL DETAILS */}
                <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
                  <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Additional Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Purpose</label>

                      <select
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        <option value="">Select purpose</option>
                        <option value="Breeding">Breeding</option>
                        <option value="Meat Production">Meat Production</option>
                        <option value="Egg Production">Egg Production</option>
                        <option value="Milk Production">Milk Production</option>
                        <option value="Multipurpose">Multipurpose</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Date Established
                      </label>

                      <input
                        type="date"
                        name="date_established"
                        value={formData.date_established}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className={labelClass}>Notes</label>

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Additional information about this animal group..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </>
            )}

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
                  dataLoading ||
                  activeFarms.length === 0 ||
                  availableSpecies.length === 0 ||
                  totalQuantity <= 0
                }
                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {submitting ? "Registering..." : "Register Group"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterFlockModal;
