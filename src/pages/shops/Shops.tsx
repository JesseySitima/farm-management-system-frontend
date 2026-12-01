
import { useMemo, useState } from "react";
import {
  Store,
  Plus,
  Search,
  RefreshCw,
  MapPin,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import { useShops } from "../../hooks/useShops";
import type { Shop } from "../../services/shops";

import CreateShopModal from "./components/CreateShopModal";
import ViewShopModal from "./components/ViewShopModal";
import EditShopModal from "./components/EditShopModal";

import TableActions from "../../components/TableActions";
import ConfirmDialog from "../../components/ConfirmDialog";

function Shops() {
  const {
    shops,
    loading,
    error,
    fetchShops,
    disableShop,
  } = useShops();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [viewShop, setViewShop] = useState<Shop | null>(null);
  const [shopToDeactivate, setShopToDeactivate] = useState<Shop | null>(null);

  const [deactivating, setDeactivating] = useState(false);

  // Statistics
  const stats = useMemo(() => {
    const total = shops.length;
    const active = shops.filter((shop) => shop.is_active).length;
    const inactive = shops.filter((shop) => !shop.is_active).length;

    return { total, active, inactive };
  }, [shops]);

  // Search and filtering
  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        shop.name.toLowerCase().includes(search) ||
        shop.location.toLowerCase().includes(search) ||
        shop.district?.toLowerCase().includes(search) ||
        shop.region?.toLowerCase().includes(search) ||
        shop.contact_person?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && shop.is_active) ||
        (statusFilter === "inactive" && !shop.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [shops, searchTerm, statusFilter]);

  const handleDeactivate = async () => {
    if (!shopToDeactivate) return;

    try {
      setDeactivating(true);

      await disableShop(shopToDeactivate.id);

      toast.success(`${shopToDeactivate.name} deactivated successfully`);

      setShopToDeactivate(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to deactivate shop"
      );
    } finally {
      setDeactivating(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statCards = [
    {
      label: "Total Shops",
      value: stats.total,
      icon: Store,
      color: "blue",
    },
    {
      label: "Active Shops",
      value: stats.active,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Inactive Shops",
      value: stats.inactive,
      icon: XCircle,
      color: "red",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Shop Management
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your shops and their contact information
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-medium transition"
        >
          <Plus size={18} />
          Register Shop
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          const colorClasses = {
            blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
            green:
              "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
            red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
          };

          return (
            <div
              key={stat.label}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>

                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                    {stat.value}
                  </p>
                </div>

                <div className={`p-3 rounded-xl ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search shops, locations, contacts..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Shops</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={fetchShops}
            disabled={loading}
            title="Refresh shops"
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm">
          <AlertTriangle size={18} />
          {error}
          <button
            onClick={fetchShops}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Shops Table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Registered Shops
            </h2>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Showing {filteredShops.length} of {shops.length} shops
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-5 py-3 font-medium">Shop</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Contact Person</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Date Registered</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading && shops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    Loading shops...
                  </td>
                </tr>
              ) : filteredShops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <Store
                      size={32}
                      className="mx-auto text-gray-300 dark:text-gray-600 mb-3"
                    />

                    <p className="font-medium text-gray-700 dark:text-gray-300">
                      No shops found
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {searchTerm || statusFilter !== "all"
                        ? "Try adjusting your search or filters."
                        : "Register your first shop to get started."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredShops.map((shop) => (
                  <tr
                    key={shop.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                          <Store
                            size={18}
                            className="text-green-700 dark:text-green-400"
                          />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {shop.name}
                          </p>

                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {shop.email || "No email provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                        <MapPin size={15} className="text-gray-400" />
                        <span>{shop.location}</span>
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        {[shop.district, shop.region]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      <div className="flex items-center gap-1.5">
                        <Users size={15} className="text-gray-400" />
                        {shop.contact_person || "—"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {shop.phone || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-400">
                      {formatDate(shop.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                          shop.is_active
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {shop.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <TableActions
                        onView={() => setViewShop(shop)}
                        onEdit={() => setSelectedShop(shop)}
                        onDelete={
                          shop.is_active
                            ? () => setShopToDeactivate(shop)
                            : undefined
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateShopModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchShops}
        />
      )}

      {/* View Modal */}
      {viewShop && (
        <ViewShopModal
          shop={viewShop}
          onClose={() => setViewShop(null)}
        />
      )}

      {/* Edit Modal */}
      {selectedShop && (
        <EditShopModal
          shop={selectedShop}
          onClose={() => setSelectedShop(null)}
          onSuccess={fetchShops}
        />
      )}

      {/* Deactivate Confirmation */}
      {shopToDeactivate && (
        <ConfirmDialog
          title="Deactivate Shop"
          message={`Are you sure you want to deactivate "${shopToDeactivate.name}"? The shop will no longer be active in the system.`}
          confirmText="Deactivate Shop"
          variant="danger"
          loading={deactivating}
          onCancel={() => setShopToDeactivate(null)}
          onConfirm={handleDeactivate}
        />
      )}
    </div>
  );
}

export default Shops;
