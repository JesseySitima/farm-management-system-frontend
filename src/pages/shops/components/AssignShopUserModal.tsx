
import { useState, type FormEvent } from "react";
import { X, Store, UserRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useShops } from "../../../hooks/useShops";
import { useUsers } from "../../../hooks/useUsers";
import { useShopUsers } from "../../../hooks/useShopUsers";

interface AssignShopUserModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function AssignShopUserModal({
  onClose,
  onSuccess,
}: AssignShopUserModalProps) {
  const { shops, loading: shopsLoading } = useShops();
  const { users, loading: usersLoading } = useUsers(1, 100);
  const { addAssignment } = useShopUsers();

  const [shopId, setShopId] = useState("");
  const [userId, setUserId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeShops = shops.filter((shop) => shop.is_active);
  const activeUsers = users.filter((user) => user.is_active);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!shopId || !userId) {
      toast.error("Please select both a shop and a user");
      return;
    }

    try {
      setSubmitting(true);

      await addAssignment({
        shop_id: shopId,
        user_id: userId,
      });

      toast.success("User assigned to shop successfully");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to assign user to shop"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const loading = shopsLoading || usersLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Assign User to Shop
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Select a shop and the user who will work there.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {loading ? (
            <div className="flex items-center justify-center py-10 text-gray-500">
              <Loader2 className="mr-2 animate-spin" size={20} />
              Loading shops and users...
            </div>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Shop <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Store
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <select
                    value={shopId}
                    onChange={(e) => setShopId(e.target.value)}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">Select a shop</option>

                    {activeShops.map((shop) => (
                      <option key={shop.id} value={shop.id}>
                        {shop.name}
                        {shop.shop_code ? ` (${shop.shop_code})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {activeShops.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No active shops available.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  User <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <select
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">Select a user</option>

                    {activeUsers.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.first_name} {user.last_name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>

                {activeUsers.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No active users available.
                  </p>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                submitting ||
                activeShops.length === 0 ||
                activeUsers.length === 0
              }
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <Loader2 size={16} className="animate-spin" />
              )}
              Assign User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignShopUserModal;
