
import { useState, type FormEvent } from "react";
import { X, Store, UserRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import type { Shop } from "../../../services/shops";
import { useUsers } from "../../../hooks/useUsers";
import { useShopUsers } from "../../../hooks/useShopUsers";

interface AssignShopUserModalProps {
  shop: Shop;
  onClose: () => void;
  onSuccess: () => void;
}

function AssignShopUserModal({
  shop,
  onClose,
  onSuccess,
}: AssignShopUserModalProps) {
  const { users, loading: usersLoading } = useUsers(1, 100);
  const { addAssignment } = useShopUsers();

  const [userId, setUserId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeUsers = users.filter((user) => user.is_active);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!userId) {
      toast.error("Please select a user");
      return;
    }

    try {
      setSubmitting(true);

      await addAssignment({
        shop_id: shop.id,
        user_id: userId,
      });

      toast.success(`User assigned to ${shop.name} successfully`);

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

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Assign User
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Assign a user to this shop.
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

          {/* Selected Shop */}
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-900/20">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/40">
                <Store size={20} className="text-green-700 dark:text-green-400" />
              </div>

              <div>
                <p className="text-xs text-green-700 dark:text-green-400">
                  Assigning user to
                </p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {shop.name}
                </p>
                
              </div>
            </div>
          </div>

          {/* User Selection */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Select User <span className="text-red-500">*</span>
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
                disabled={usersLoading || submitting}
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">Select a user</option>

                {activeUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.first_name} {user.last_name} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            {activeUsers.length === 0 && !usersLoading && (
              <p className="mt-1 text-xs text-amber-600">
                No active users available.
              </p>
            )}
          </div>

          {/* Footer */}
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
                usersLoading ||
                submitting ||
                activeUsers.length === 0 ||
                !userId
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
