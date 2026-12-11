import { useEffect, useState, type FormEvent } from "react";
import { X, Loader2, Syringe } from "lucide-react";
import { toast } from "sonner";

import { useFarms } from "../../../hooks/useFarms";
import { useLivestock } from "../../../hooks/useLivestock";
import { useLivestockFlocks } from "../../../hooks/useLivestockFlocks";
import { useInventoryItems } from "../../../hooks/useInventoryItems";
import { useVaccinationRecords } from "../../../hooks/useVaccinationRecords";

import type { CreateVaccinationRecordData } from "../../../services/vaccinationRecords";
import { administrationMethods } from "../../../data/administrationMethods";

interface CreateVaccinationModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function CreateVaccinationModal({
  onClose,
  onSuccess,
}: CreateVaccinationModalProps) {
  const { farms, fetchFarms } = useFarms();
  const { livestock, fetchLivestock } = useLivestock();
  const { flocks, fetchFlocks } = useLivestockFlocks();
  const { items, fetchItems } = useInventoryItems();
  const { addRecord } = useVaccinationRecords();

  const [targetType, setTargetType] = useState<"individual" | "flock">(
    "individual",
  );
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    farm_id: "",
    inventory_item_id: "",
    livestock_id: "",
    livestock_flock_id: "",
    vaccination_date: new Date().toISOString().split("T")[0],
    animals_vaccinated: "1",
    quantity_used: "",
    dosage: "",
    administration_method: "",
    batch_number: "",
    expiry_date: "",
    administered_by: "",
    next_due_date: "",
    notes: "",
  });

  useEffect(() => {
    fetchFarms();
    fetchLivestock();
    fetchFlocks();
    fetchItems();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const filteredLivestock = livestock.filter(
    (animal) => animal.farm_id === formData.farm_id,
  );

  const filteredFlocks = flocks.filter(
    (flock) => flock.farm_id === formData.farm_id,
  );

  const vaccineItems = items.filter((item) => item.is_active);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.farm_id || !formData.inventory_item_id) {
      toast.error("Please select a farm and vaccine");
      return;
    }

    if (targetType === "individual" && !formData.livestock_id) {
      toast.error("Please select an animal");
      return;
    }

    if (targetType === "flock" && !formData.livestock_flock_id) {
      toast.error("Please select a flock");
      return;
    }

    const animalsVaccinated = Number(formData.animals_vaccinated);
    const quantityUsed = Number(formData.quantity_used);

    if (!Number.isInteger(animalsVaccinated) || animalsVaccinated <= 0) {
      toast.error(
        "Number of animals vaccinated must be a positive whole number",
      );
      return;
    }

    if (!Number.isFinite(quantityUsed) || quantityUsed <= 0) {
      toast.error("Quantity used must be greater than zero");
      return;
    }

    const payload: CreateVaccinationRecordData = {
      farm_id: formData.farm_id,
      inventory_item_id: formData.inventory_item_id,
      vaccination_date: formData.vaccination_date || undefined,
      animals_vaccinated: animalsVaccinated,
      quantity_used: quantityUsed,
      dosage: formData.dosage.trim() || undefined,
      administration_method: formData.administration_method || undefined,
      batch_number: formData.batch_number.trim() || undefined,
      expiry_date: formData.expiry_date || undefined,
      administered_by: formData.administered_by.trim() || undefined,
      next_due_date: formData.next_due_date || undefined,
      notes: formData.notes.trim() || undefined,
    };

    if (targetType === "individual") {
      payload.livestock_id = formData.livestock_id;
    } else {
      payload.livestock_flock_id = formData.livestock_flock_id;
    }

    try {
      setLoading(true);

      await addRecord(payload);

      toast.success("Vaccination recorded successfully");
      await onSuccess();
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to record vaccination",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-green-500";

  const labelClass =
    "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-gray-900 shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 dark:bg-green-900/30 p-2 text-green-700 dark:text-green-400">
              <Syringe size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Record Vaccination
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Add a new livestock vaccination record
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Farm and vaccine */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Farm and Vaccine Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Farm *</label>
                <select
                  name="farm_id"
                  value={formData.farm_id}
                  onChange={(e) => {
                    handleChange(e);
                    setFormData((prev) => ({
                      ...prev,
                      farm_id: e.target.value,
                      livestock_id: "",
                      livestock_flock_id: "",
                    }));
                  }}
                  className={inputClass}
                  required
                >
                  <option value="">Select farm</option>
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Vaccine / Inventory Item *</label>
                <select
                  name="inventory_item_id"
                  value={formData.inventory_item_id}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select vaccine</option>
                  {vaccineItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.item_code})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Vaccination target */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Vaccination Target
            </h3>

            <div className="flex gap-3 mb-4">
              <button
                type="button"
                onClick={() => {
                  setTargetType("individual");
                  setFormData((prev) => ({ ...prev, livestock_flock_id: "" }));
                }}
                className={`flex-1 rounded-lg border px-4 py-3 text-sm font-medium ${
                  targetType === "individual"
                    ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                    : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                Individual Animal
              </button>

              <button
                type="button"
                onClick={() => {
                  setTargetType("flock");
                  setFormData((prev) => ({ ...prev, livestock_id: "" }));
                }}
                className={`flex-1 rounded-lg border px-4 py-3 text-sm font-medium ${
                  targetType === "flock"
                    ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                    : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                Flock
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {targetType === "individual" ? (
                <div>
                  <label className={labelClass}>Animal *</label>
                  <select
                    name="livestock_id"
                    value={formData.livestock_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    disabled={!formData.farm_id}
                  >
                    <option value="">Select animal</option>
                    {filteredLivestock.map((animal) => (
                      <option key={animal.id} value={animal.id}>
                        {animal.animal_code}
                        {animal.breed ? ` - ${animal.breed}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className={labelClass}>Flock *</label>
                  <select
                    name="livestock_flock_id"
                    value={formData.livestock_flock_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    disabled={!formData.farm_id}
                  >
                    <option value="">Select flock</option>
                    {filteredFlocks.map((flock) => (
                      <option key={flock.id} value={flock.id}>
                        {flock.flock_code}
                        {flock.breed ? ` - ${flock.breed}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className={labelClass}>
                  Number of Animals Vaccinated *
                </label>
                <input
                  type="number"
                  name="animals_vaccinated"
                  min="1"
                  step="1"
                  value={formData.animals_vaccinated}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </div>

          {/* Vaccination details */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Vaccination Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Vaccination Date *</label>
                <input
                  type="date"
                  name="vaccination_date"
                  value={formData.vaccination_date}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Quantity Used *</label>
                <input
                  type="number"
                  name="quantity_used"
                  min="0.01"
                  step="any"
                  value={formData.quantity_used}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 15"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Dosage</label>
                <input
                  type="text"
                  name="dosage"
                  value={formData.dosage}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 2 ml per animal"
                />
              </div>

              <div>
                <label className={labelClass}>Administration Method</label>

                <select
                  name="administration_method"
                  value={formData.administration_method}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select administration method</option>

                  {administrationMethods.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Batch Number</label>
                <input
                  type="text"
                  name="batch_number"
                  value={formData.batch_number}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Vaccine batch number"
                />
              </div>

              <div>
                <label className={labelClass}>Vaccine Expiry Date</label>
                <input
                  type="date"
                  name="expiry_date"
                  value={formData.expiry_date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Administered By</label>
                <input
                  type="text"
                  name="administered_by"
                  value={formData.administered_by}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Name of administrator"
                />
              </div>

              <div>
                <label className={labelClass}>Next Vaccination Due</label>
                <input
                  type="date"
                  name="next_due_date"
                  value={formData.next_due_date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={labelClass}>Additional Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className={inputClass}
              placeholder="Additional vaccination information..."
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-gray-200 dark:border-gray-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-gray-300 dark:border-gray-700 px-5 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Saving..." : "Record Vaccination"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateVaccinationModal;
