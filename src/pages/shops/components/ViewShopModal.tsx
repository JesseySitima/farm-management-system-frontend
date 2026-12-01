
import { useState } from "react";
import {
  X,
  Store,
  MapPin,
  Phone,
  Mail,
  User,
  CalendarDays,
  Map,
  Users,
  UserPlus,
  Trash2,
  Loader2,
  Receipt,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

import type { Shop } from "../../../services/shops";
import { useShopUsers } from "../../../hooks/useShopUsers";
import AssignShopUserModal from "./AssignShopUserModal";
import ShopProductPricing from "./ShopProductPricing";
import ShopSales from "./ShopSales";
import ConfirmDialog from "../../../components/ConfirmDialog";

interface ViewShopModalProps {
  shop: Shop;
  onClose: () => void;
}

function ViewShopModal({ shop, onClose }: ViewShopModalProps) {
  const [activeTab, setActiveTab] = useState<
    "details" | "users" | "pricing" | "sales"
  >("details");

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignmentToRemove, setAssignmentToRemove] = useState<string | null>(
    null,
  );
  const [removing, setRemoving] = useState(false);

  const { assignments, loading, error, fetchAssignments, removeAssignment } =
    useShopUsers();

  const shopAssignments = assignments.filter(
    (assignment) => assignment.shop_id === shop.id,
  );

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const handleRemoveUser = async () => {
    if (!assignmentToRemove) return;

    try {
      setRemoving(true);

      await removeAssignment(assignmentToRemove);

      toast.success("User removed from shop successfully");
      setAssignmentToRemove(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove user",
      );
    } finally {
      setRemoving(false);
    }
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
      <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
        <Icon size={18} className="text-gray-500 dark:text-gray-400" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="break-words text-sm font-medium text-gray-800 dark:text-gray-200">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                <Store
                  size={22}
                  className="text-green-700 dark:text-green-400"
                />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Shop Details
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Shop profile and management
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

          {/* Tabs */}
          <div className="flex shrink-0 overflow-x-auto border-b border-gray-200 px-4 dark:border-gray-800 sm:px-6">
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === "details"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              <Store size={17} />
              Shop Details
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("pricing")}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === "pricing"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              <Tag size={17} />
              Product Pricing
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === "users"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              <Users size={17} />
              Assigned Users

              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-gray-800">
                {shopAssignments.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sales")}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === "sales"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              <Receipt size={17} />
              Sales
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Shop Details */}
            {activeTab === "details" && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {shop.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {shop.description || "No description provided"}
                    </p>

                    {shop.shop_code && (
                      <p className="mt-1 text-xs text-gray-400">
                        {shop.shop_code}
                      </p>
                    )}
                  </div>

                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      shop.is_active
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                  >
                    {shop.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Location */}
                <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
                  <h3 className="mb-4 text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Location Information
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
                  <h3 className="mb-4 text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
                  <h3 className="mb-4 text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Registration Information
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
            )}

            {/* Assigned Users */}
            {activeTab === "users" && (
              <div className="space-y-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Assigned Users
                    </h3>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Manage users working at {shop.name}.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAssignModal(true)}
                    disabled={!shop.is_active}
                    className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <UserPlus size={17} />
                    Assign User
                  </button>
                </div>

                {loading && (
                  <div className="flex justify-center py-12 text-gray-500">
                    <Loader2 size={22} className="mr-2 animate-spin" />
                    Loading assigned users...
                  </div>
                )}

                {!loading && error && (
                  <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                    {error}

                    <button
                      type="button"
                      onClick={fetchAssignments}
                      className="ml-2 font-semibold underline"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!loading && !error && shopAssignments.length === 0 && (
                  <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center dark:border-gray-700">
                    <Users size={35} className="mx-auto mb-3 text-gray-400" />

                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      No users assigned yet
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Assign users to this shop to manage its staff.
                    </p>
                  </div>
                )}

                {!loading && !error && shopAssignments.length > 0 && (
                  <div className="space-y-3">
                    {shopAssignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-full bg-green-100 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <User size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                              {assignment.user?.first_name}{" "}
                              {assignment.user?.last_name}
                            </p>

                            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                              {assignment.user?.email || "No email provided"}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              Assigned {formatDate(assignment.assigned_at)}
                            </p>

                            {assignment.user?.is_active === false && (
                              <span className="mt-1 inline-block text-xs text-red-500">
                                Inactive system user
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setAssignmentToRemove(assignment.id)}
                          title="Remove user from shop"
                          className="shrink-0 rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Product Pricing */}
            {activeTab === "pricing" && (
              <ShopProductPricing
                shopId={shop.id}
                isShopActive={shop.is_active}
              />
            )}

            {/* Shop Sales */}
            {activeTab === "sales" && (
              <ShopSales shopId={shop.id} shopName={shop.name} />
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Assign User Modal */}
      {showAssignModal && (
        <AssignShopUserModal
          onClose={() => setShowAssignModal(false)}
          onSuccess={fetchAssignments}
        />
      )}

      {/* Remove User Confirmation */}
      {assignmentToRemove && (
        <ConfirmDialog
          title="Remove Shop User"
          message="Are you sure you want to remove this user from this shop?"
          confirmText="Remove"
          variant="danger"
          loading={removing}
          onCancel={() => setAssignmentToRemove(null)}
          onConfirm={handleRemoveUser}
        />
      )}
    </>
  );
}

export default ViewShopModal;
