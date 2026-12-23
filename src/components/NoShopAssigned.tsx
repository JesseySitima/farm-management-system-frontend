
import {
  Store,
  Info,
  ClipboardList,
  RefreshCw,
  LogOut,
} from "lucide-react";

interface NoShopAssignedProps {
  onRetry: () => void;
  onLogout: () => void;
  title?: string;
  description?: string;
}

function NoShopAssigned({
  onRetry,
  onLogout,
  title = "No Shop Assigned Yet",
  description = "Your account is active, but you haven't been assigned to a shop yet. Once your Farm Owner or administrator assigns you to a shop, you'll be able to access your dashboard, manage sales and view shop inventory.",
}: NoShopAssignedProps) {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-4 py-10">
      <div className="w-full rounded-2xl border border-blue-200 bg-white p-6 text-center shadow-sm dark:border-blue-900/50 dark:bg-gray-900 sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/20">
          <Store
            size={32}
            className="text-blue-600 dark:text-blue-400"
          />
        </div>

        <div className="mt-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            <Info size={14} />
            Account setup required
          </span>

          <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl">
            {title}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600 dark:text-gray-400">
            {description}
          </p>
        </div>

        <div className="mt-7 rounded-xl bg-gray-50 p-4 text-left dark:bg-gray-800/70">
          <div className="flex items-start gap-3">
            <ClipboardList
              size={21}
              className="mt-0.5 shrink-0 text-gray-500 dark:text-gray-400"
            />

            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                What should you do?
              </p>

              <p className="mt-1 text-sm leading-5 text-gray-600 dark:text-gray-400">
                Please contact your Farm Owner or system administrator
                and request a shop assignment.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Check Again
          </button>

          <button
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default NoShopAssigned;
