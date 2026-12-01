
import {
  X,
  Store,
  MapPin,
  Phone,
  Mail,
  User,
  CalendarDays,
  Map,
} from "lucide-react";

import type { Shop } from "../../../services/shops";

interface ViewShopModalProps {
  shop: Shop;
  onClose: () => void;
}

function ViewShopModal({ shop, onClose }: ViewShopModalProps) {
  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const DetailItem = ({
    label,
    value,
    icon: Icon,
  }: {
    label: string;
    value?: string | null;
    icon: React.ElementType;
  }) => (
    <div className="flex items-start gap-3">
      <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800">
        <Icon size={18} className="text-gray-500 dark:text-gray-400" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 break-words">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-gray-900 shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <Store size={22} className="text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Shop Details
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Shop profile and contact information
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

        <div className="p-6 space-y-6">
          {/* Shop Profile */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {shop.name}
              </h3>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {shop.description || "No description provided"}
              </p>
            </div>

            <span
              className={`inline-flex w-fit px-3 py-1 rounded-full text-xs font-semibold ${
                shop.is_active
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              }`}
            >
              {shop.is_active ? "Active" : "Inactive"}
            </span>
          </div>

          {/* Location */}
          <div className="border-t border-gray-200 dark:border-gray-800 pt-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Location Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <DetailItem
                label="Location"
                value={shop.location}
                icon={MapPin}
              />

              <DetailItem
                label="District"
                value={shop.district}
                icon={Map}
              />

              <DetailItem
                label="Region"
                value={shop.region}
                icon={Map}
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="border-t border-gray-200 dark:border-gray-800 pt-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <DetailItem
                label="Contact Person"
                value={shop.contact_person}
                icon={User}
              />

              <DetailItem
                label="Phone Number"
                value={shop.phone}
                icon={Phone}
              />

              <DetailItem
                label="Email Address"
                value={shop.email}
                icon={Mail}
              />
            </div>
          </div>

          {/* Registration Information */}
          <div className="border-t border-gray-200 dark:border-gray-800 pt-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4">
              Registration Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <DetailItem
                label="Date Registered"
                value={formatDate(shop.created_at)}
                icon={CalendarDays}
              />

              <DetailItem
                label="Last Updated"
                value={formatDate(shop.updated_at)}
                icon={CalendarDays}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ViewShopModal;
