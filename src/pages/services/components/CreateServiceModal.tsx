
import { useState, type FormEvent } from "react";
import { X, Loader2, BriefcaseBusiness } from "lucide-react";
import { toast } from "sonner";

import {
  createService,
  type ServicePricingType,
} from "../../../services/services";

import { useServiceCategories } from "../../../hooks/useServiceCategories";

interface CreateServiceModalProps {
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const pricingOptions: {
  value: ServicePricingType;
  label: string;
  description: string;
}[] = [
  {
    value: "fixed",
    label: "Fixed Price",
    description: "A single fixed price for the service.",
  },
  {
    value: "per_unit",
    label: "Per Unit",
    description: "Price is calculated based on the number of units.",
  },
  {
    value: "per_batch",
    label: "Per Batch",
    description: "One price is charged for each batch.",
  },
  {
    value: "both",
    label: "Per Unit or Per Batch",
    description: "Allows either per-unit or per-batch pricing.",
  },
  {
    value: "custom",
    label: "Custom Pricing",
    description: "Price is determined individually when making a sale.",
  },
];

const CreateServiceModal = ({
  onClose,
  onSuccess,
}: CreateServiceModalProps) => {
  const { categories } = useServiceCategories();

  const [formData, setFormData] = useState({
    category_id: "",
    service_code: "",
    name: "",
    description: "",
    pricing_type: "fixed" as ServicePricingType,
    default_price: "0",
  });

  const [saving, setSaving] = useState(false);

  const activeCategories = categories.filter(
    (category) => category.is_active
  );

  const selectedPricing = pricingOptions.find(
    (option) => option.value === formData.pricing_type
  );

  const handleChange = (
    field: keyof typeof formData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.service_code.trim()) {
      toast.error("Service code is required.");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Service name is required.");
      return;
    }

    const defaultPrice = Number(formData.default_price);

    if (
      !Number.isFinite(defaultPrice) ||
      defaultPrice < 0
    ) {
      toast.error("Enter a valid non-negative default price.");
      return;
    }

    try {
      setSaving(true);

      await createService({
        category_id: formData.category_id || null,
        service_code: formData.service_code.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        pricing_type: formData.pricing_type,
        default_price: defaultPrice,
      });

      toast.success("Service created successfully.");
      await onSuccess();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to create service.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-2.5 dark:bg-green-900/30">
              <BriefcaseBusiness
                size={21}
                className="text-green-700 dark:text-green-400"
              />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Add New Service
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Register a new service offered by your farm.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">

            {/* Service identification */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Service Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Service Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(event) =>
                      handleChange("name", event.target.value)
                    }
                    placeholder="e.g. Egg Incubation"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Service Code <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.service_code}
                    onChange={(event) =>
                      handleChange("service_code", event.target.value)
                    }
                    placeholder="e.g. SRV-INC-001"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm uppercase text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  />

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Must be unique.
                  </p>
                </div>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Service Category
              </label>

              <select
                value={formData.category_id}
                onChange={(event) =>
                  handleChange("category_id", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              >
                <option value="">No category assigned</option>

                {activeCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {activeCategories.length === 0 && (
                <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                  No active categories available. You can create categories first.
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>

              <textarea
                rows={3}
                value={formData.description}
                onChange={(event) =>
                  handleChange("description", event.target.value)
                }
                placeholder="Describe what this service involves..."
                className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>

            {/* Pricing */}
            <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Pricing Configuration
              </h3>

              <div className="space-y-3">
                {pricingOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      formData.pricing_type === option.value
                        ? "border-green-600 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                        : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pricing_type"
                      value={option.value}
                      checked={formData.pricing_type === option.value}
                      onChange={() =>
                        handleChange("pricing_type", option.value)
                      }
                      className="mt-1 accent-green-700"
                    />

                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {option.label}
                      </p>

                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {option.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>

              {/* Default price */}
              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Default Price (MWK)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.default_price}
                  onChange={(event) =>
                    handleChange("default_price", event.target.value)
                  }
                  placeholder="0.00"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {selectedPricing?.description} You can change this default price later.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <BriefcaseBusiness size={17} />
                  Create Service
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateServiceModal;
