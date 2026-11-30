
import { useState, type ChangeEvent, type FormEvent } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createFarm } from "../../../services/farms";
import {
  malawiLocations,
  type MalawiRegion,
} from "../../../data/malawiLocations";

interface CreateFarmModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function CreateFarmModal({ onClose, onSuccess }: CreateFarmModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    farm_code: "",
    location: "",
    district: "",
    region: "",
    size: "",
    size_unit: "hectares",
    contact_person: "",
    phone: "",
    email: "",
    description: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const regions = Object.keys(malawiLocations) as MalawiRegion[];

  const districts = formData.region
    ? malawiLocations[formData.region as MalawiRegion]
    : [];

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSubmitting(true);

      await createFarm({
        name: formData.name.trim(),
        farm_code: formData.farm_code.trim(),
        location: formData.location.trim(),
        ...(formData.description.trim() && {
          description: formData.description.trim(),
        }),
        ...(formData.district.trim() && {
          district: formData.district.trim(),
        }),
        ...(formData.region.trim() && {
          region: formData.region.trim(),
        }),
        ...(formData.size.trim() && {
          size: Number(formData.size),
          size_unit: formData.size_unit,
        }),
        ...(formData.contact_person.trim() && {
          contact_person: formData.contact_person.trim(),
        }),
        ...(formData.phone.trim() && {
          phone: formData.phone.trim(),
        }),
        ...(formData.email.trim() && {
          email: formData.email.trim(),
        }),
      });

      toast.success("Farm registered successfully.");
      onSuccess();
    } catch (err) {
      const error = err as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      toast.error(
        error.response?.data?.message ||
          "Failed to register farm. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900/40";

  const labelClass =
    "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";

  const sectionHeadingClass =
    "mb-3 text-sm font-semibold text-gray-800 dark:text-gray-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Register New Farm
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Enter the farm details below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Basic information */}
          <div>
            <h3 className={sectionHeadingClass}>
              Basic Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Farm Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Green Valley Farm"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Farm Code *
                </label>

                <input
                  type="text"
                  name="farm_code"
                  value={formData.farm_code}
                  onChange={handleChange}
                  placeholder="e.g. FARM-002"
                  className={inputClass}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Brief description of the farm"
                  rows={3}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Location information */}
          <div>
            <h3 className={sectionHeadingClass}>
              Location Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Physical Location *
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Chigumula"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Region
                </label>

                <select
                  name="region"
                  value={formData.region}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select region</option>

                  {regions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  District
                </label>

                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  disabled={!formData.region}
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 dark:disabled:bg-gray-700 dark:disabled:text-gray-500`}
                >
                  <option value="">Select district</option>

                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Farm size */}
          <div>
            <h3 className={sectionHeadingClass}>
              Farm Size
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Size
                </label>

                <input
                  type="number"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  placeholder="e.g. 25"
                  min="0"
                  step="any"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Size Unit
                </label>

                <select
                  name="size_unit"
                  value={formData.size_unit}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="hectares">Hectares</option>
                  <option value="acres">Acres</option>
                  <option value="square metres">Square metres</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact information */}
          <div>
            <h3 className={sectionHeadingClass}>
              Contact Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Contact Person
                </label>

                <input
                  type="text"
                  name="contact_person"
                  value={formData.contact_person}
                  onChange={handleChange}
                  placeholder="Full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+265..."
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="farm@example.com"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}

              {submitting ? "Registering..." : "Register Farm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateFarmModal;
