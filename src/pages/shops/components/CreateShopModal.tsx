import { useState, type FormEvent } from "react";
import { X, Store } from "lucide-react";
import { toast } from "sonner";

import { useShops } from "../../../hooks/useShops";
import type { CreateShopData } from "../../../services/shops";

import {
  malawiLocations,
  type MalawiRegion,
} from "../../../data/malawiLocations";

interface CreateShopModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function CreateShopModal({ onClose, onSuccess }: CreateShopModalProps) {
  const { addShop } = useShops();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<CreateShopData>({
    name: "",
    description: "",
    location: "",
    district: "",
    region: "",
    contact_person: "",
    phone: "",
    email: "",
  });

  const regions = Object.keys(malawiLocations) as MalawiRegion[];

  const districts = formData.region
    ? malawiLocations[formData.region as MalawiRegion]
    : [];

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegionChange = (region: string) => {
    setFormData((prev) => ({
      ...prev,
      region,
      district: "",
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.location.trim() ||
      !formData.region ||
      !formData.district
    ) {
      toast.error("Please complete all required shop information");
      return;
    }

    try {
      setLoading(true);

      await addShop({
        ...formData,
        name: formData.name.trim(),
        location: formData.location.trim(),
      });

      toast.success("Shop registered successfully");

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to register shop",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-green-500";

  const labelClass =
    "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-gray-900 shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 dark:bg-green-900/30 p-2">
              <Store className="text-green-700 dark:text-green-400" size={21} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Register New Shop
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Enter the shop information below
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 dark:hover:text-white"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Shop Information */}
          <div>
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">
              Shop Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Shop Name */}
              <div>
                <label className={labelClass}>
                  Shop Name <span className="text-red-500">*</span>
                </label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Blantyre Farm Shop"
                  required
                />
              </div>

              {/* Region */}
              <div>
                <label className={labelClass}>
                  Region <span className="text-red-500">*</span>
                </label>

                <select
                  value={formData.region}
                  onChange={(e) => handleRegionChange(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select region</option>

                  {regions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className={labelClass}>
                  District <span className="text-red-500">*</span>
                </label>

                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className={inputClass}
                  disabled={!formData.region}
                  required
                >
                  <option value="">Select district</option>

                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              {/* Specific Location */}
              <div>
                <label className={labelClass}>
                  Specific Location <span className="text-red-500">*</span>
                </label>

                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Limbe Market"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="mt-4">
              <label className={labelClass}>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Brief description of the shop..."
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="border-t border-gray-200 dark:border-gray-800 pt-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">
              Contact Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Contact Person</label>

                <input
                  name="contact_person"
                  value={formData.contact_person}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Full name"
                />
              </div>

              <div>
                <label className={labelClass}>Phone Number</label>

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. +265..."
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Email Address</label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="shop@example.com"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-gray-200 dark:border-gray-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-medium disabled:opacity-50"
            >
              {loading ? "Registering..." : "Register Shop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateShopModal;
