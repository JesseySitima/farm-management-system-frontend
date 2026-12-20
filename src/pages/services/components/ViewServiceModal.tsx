
import {
  X,
  BriefcaseBusiness,
  Tag,
  CalendarDays,
  DollarSign,
  FileText,
  Hash,
} from "lucide-react";

import type { Service } from "../../../services/services";
import { useServiceCategories } from "../../../hooks/useServiceCategories";

interface ViewServiceModalProps {
  service: Service;
  onClose: () => void;
}

const pricingLabels: Record<string, string> = {
  fixed: "Fixed Price",
  per_unit: "Per Unit",
  per_batch: "Per Batch",
  both: "Per Unit or Per Batch",
  custom: "Custom Pricing",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleString();

const ViewServiceModal = ({
  service,
  onClose,
}: ViewServiceModalProps) => {
  const { categories } = useServiceCategories();

  const categoryName =
    categories.find(
      (category) => category.id === service.category_id
    )?.name || "Uncategorised";

  const details = [
    {
      label: "Service Code",
      value: service.service_code,
      icon: Hash,
    },
    {
      label: "Category",
      value: categoryName,
      icon: Tag,
    },
    {
      label: "Pricing Type",
      value: pricingLabels[service.pricing_type] || service.pricing_type,
      icon: DollarSign,
    },
    {
      label: "Default Price",
      value: formatPrice(Number(service.default_price)),
      icon: DollarSign,
    },
    {
      label: "Date Created",
      value: formatDate(service.created_at),
      icon: CalendarDays,
    },
    {
      label: "Last Updated",
      value: formatDate(service.updated_at),
      icon: CalendarDays,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900">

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
                Service Details
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                View registered service information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-5 p-5 sm:p-6">

          {/* Service identity */}
          <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/70">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-green-100 p-2.5 dark:bg-green-900/40">
                <BriefcaseBusiness
                  size={22}
                  className="text-green-700 dark:text-green-400"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {service.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {service.service_code}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    service.is_active
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                  }`}
                >
                  {service.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <FileText
                size={17}
                className="text-gray-400"
              />

              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Description
              </h3>
            </div>

            <p className="rounded-lg border border-gray-200 p-3 text-sm leading-6 text-gray-600 dark:border-gray-800 dark:text-gray-300">
              {service.description || "No description provided."}
            </p>
          </div>

          {/* Details */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Service Information
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {details.map((detail) => {
                const Icon = detail.icon;

                return (
                  <div
                    key={detail.label}
                    className="rounded-lg border border-gray-200 p-3 dark:border-gray-800"
                  >
                    <div className="mb-2 flex items-center gap-2 text-gray-400">
                      <Icon size={15} />

                      <span className="text-xs">
                        {detail.label}
                      </span>
                    </div>

                    <p className="break-words text-sm font-medium text-gray-900 dark:text-gray-100">
                      {detail.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-900 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewServiceModal;
