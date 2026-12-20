
import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus,
  Search,
  Power,
  PowerOff,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";

import { useServices } from "../../hooks/useServices";
import { useServiceCategories } from "../../hooks/useServiceCategories";

import type { Service } from "../../services/services";

import CreateServiceModal from "./components/CreateServiceModal";
import ViewServiceModal from "./components/ViewServiceModal";
import EditServiceModal from "./components/EditServiceModal";

import TableActions from "../../components/TableActions";
import ConfirmDialog from "../../components/ConfirmDialog";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

const pricingLabels: Record<string, string> = {
  fixed: "Fixed Price",
  per_unit: "Per Unit",
  per_batch: "Per Batch",
  both: "Per Egg / Batch",
  custom: "Custom Pricing",
};

const Services = () => {
  const {
    services,
    loading,
    error,
    fetchServices,
    deactivateService,
    reactivateService,
  } = useServices();

  const { categories } = useServiceCategories();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);

  const [selectedService, setSelectedService] =
    useState<Service | null>(null);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const activeServices = services.filter(
    (service) => service.is_active
  ).length;

  const inactiveServices = services.length - activeServices;

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return "Uncategorised";

    return (
      categories.find((category) => category.id === categoryId)?.name ||
      "Unknown category"
    );
  };

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        service.name.toLowerCase().includes(search) ||
        service.service_code.toLowerCase().includes(search) ||
        (service.description || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && service.is_active) ||
        (statusFilter === "inactive" && !service.is_active);

      const matchesCategory =
        categoryFilter === "all" ||
        service.category_id === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [services, searchTerm, statusFilter, categoryFilter]);

  const handleView = (service: Service) => {
    setSelectedService(service);
    setShowViewModal(true);
  };

  const handleEdit = (service: Service) => {
    setSelectedService(service);
    setShowEditModal(true);
  };

  const handleStatusClick = (service: Service) => {
    setSelectedService(service);
    setShowStatusDialog(true);
  };

  const handleStatusChange = async () => {
    if (!selectedService) return;

    try {
      setUpdatingStatus(true);

      if (selectedService.is_active) {
        await deactivateService(selectedService.id);
        toast.success("Service deactivated successfully.");
      } else {
        await reactivateService(selectedService.id);
        toast.success("Service reactivated successfully.");
      }

      setShowStatusDialog(false);
      setSelectedService(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to update service status.";

      toast.error(message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCreateSuccess = async () => {
    await fetchServices();
    setShowCreateModal(false);
  };

  const handleEditSuccess = async () => {
    await fetchServices();
    setShowEditModal(false);
    setSelectedService(null);
  };

  const stats = [
    {
      label: "Total Services",
      value: services.length,
      icon: BriefcaseBusiness,
    },
    {
      label: "Active Services",
      value: activeServices,
      icon: CheckCircle,
    },
    {
      label: "Inactive Services",
      value: inactiveServices,
      icon: XCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Services Management
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage services offered by your farm, including incubation,
            veterinary and consultancy services.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add Service
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.label}
                </p>

                <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
                  <Icon
                    size={19}
                    className="text-green-700 dark:text-green-400"
                  />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {loading ? "—" : stat.value.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      {/* Services table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {/* Table heading */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              All Services
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Services registered in the system.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchServices}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-5 dark:border-gray-800 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search service name, code or description..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value)
                }
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-8 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 sm:min-w-44"
              >
                <option value="all">All Categories</option>

                {categories
                  .filter((category) => category.is_active)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table content */}
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading services...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchServices}
              className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="p-10 text-center">
            <BriefcaseBusiness
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              {services.length === 0
                ? "No services found."
                : "No services match your search or selected filters."}
            </p>

            {services.length === 0 && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add your first service to get started.
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    Service
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Category
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Pricing Type
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Default Price
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredServices.map((service) => (
                  <tr
                    key={service.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {service.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {service.service_code}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {getCategoryName(service.category_id)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {pricingLabels[service.pricing_type] ||
                          service.pricing_type}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {formatPrice(Number(service.default_price))}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          service.is_active
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                        }`}
                      >
                        {service.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <TableActions
                          onView={() => handleView(service)}
                          onEdit={() => handleEdit(service)}
                        />

                        <button
                          type="button"
                          onClick={() => handleStatusClick(service)}
                          title={
                            service.is_active
                              ? "Deactivate"
                              : "Reactivate"
                          }
                          className={`rounded-lg p-2 transition ${
                            service.is_active
                              ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                              : "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                          }`}
                        >
                          {service.is_active ? (
                            <PowerOff size={16} />
                          ) : (
                            <Power size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredServices.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Showing {filteredServices.length} of {services.length} services
          </div>
        )}
      </div>

      {/* Create modal */}
      {showCreateModal && (
        <CreateServiceModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View modal */}
      {showViewModal && selectedService && (
        <ViewServiceModal
          service={selectedService}
          onClose={() => {
            setShowViewModal(false);
            setSelectedService(null);
          }}
        />
      )}

      {/* Edit modal */}
      {showEditModal && selectedService && (
        <EditServiceModal
          service={selectedService}
          onClose={() => {
            setShowEditModal(false);
            setSelectedService(null);
          }}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Status confirmation */}
      {showStatusDialog && selectedService && (
        <ConfirmDialog
          title={
            selectedService.is_active
              ? "Deactivate Service"
              : "Reactivate Service"
          }
          message={
            selectedService.is_active
              ? `Are you sure you want to deactivate "${selectedService.name}"? It will no longer be available for new service sales.`
              : `Are you sure you want to reactivate "${selectedService.name}"?`
          }
          confirmText={
            selectedService.is_active
              ? "Deactivate Service"
              : "Reactivate Service"
          }
          variant={selectedService.is_active ? "danger" : "success"}
          loading={updatingStatus}
          onCancel={() => {
            setShowStatusDialog(false);
            setSelectedService(null);
          }}
          onConfirm={handleStatusChange}
        />
      )}
    </div>
  );
};

export default Services;
