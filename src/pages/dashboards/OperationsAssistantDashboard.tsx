
import {
  Boxes,
  AlertTriangle,
  Package,
  Truck,
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardList,
} from "lucide-react";

const statistics = [
  {
    title: "Stock Items",
    value: "—",
    description: "Total inventory items",
    icon: Boxes,
    color: "text-blue-600 dark:text-blue-400",
    background: "bg-blue-50 dark:bg-blue-900/30",
  },
  {
    title: "Low Stock Alerts",
    value: "—",
    description: "Items needing restocking",
    icon: AlertTriangle,
    color: "text-amber-600 dark:text-amber-400",
    background: "bg-amber-50 dark:bg-amber-900/30",
  },
  {
    title: "Stock Movements",
    value: "—",
    description: "Recorded stock movements",
    icon: Package,
    color: "text-purple-600 dark:text-purple-400",
    background: "bg-purple-50 dark:bg-purple-900/30",
  },
  {
    title: "Suppliers",
    value: "—",
    description: "Registered suppliers",
    icon: Truck,
    color: "text-green-600 dark:text-green-400",
    background: "bg-green-50 dark:bg-green-900/30",
  },
];

function OperationsAssistantDashboard() {
  let user = {};

  try {
    user = JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const firstName =
    (user as { first_name?: string }).first_name || "Operations Assistant";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
          <Boxes size={19} />
          <span className="text-sm font-medium">
            Inventory & Operations
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Hello, {firstName}
        </h1>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Here's an overview of your inventory and stock activities.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.title}
                </p>

                <div
                  className={`${stat.background} ${stat.color} p-2.5 rounded-lg`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-4">
                {stat.value}
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Inventory Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Inventory Overview
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Current stock levels and inventory status.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            {/* Stock Received */}
            <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-5">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <ArrowDownToLine size={20} />

                <p className="text-sm font-medium">Stock Received</p>
              </div>

              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-3">
                —
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Items added to inventory
              </p>
            </div>

            {/* Stock Issued */}
            <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 p-5">
              <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <ArrowUpFromLine size={20} />

                <p className="text-sm font-medium">Stock Issued</p>
              </div>

              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-3">
                —
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Items issued from inventory
              </p>
            </div>
          </div>

          {/* Inventory Placeholder */}
          <div className="mt-5 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 p-6 text-center">
            <Boxes
              size={30}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              Inventory data coming soon
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Your current stock levels will appear here.
            </p>
          </div>
        </div>

        {/* Recent Stock Movements */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Recent Stock Movements
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Latest inventory activity.
          </p>

          <div className="py-10 text-center">
            <ClipboardList
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              No stock movements available
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Recent stock activity will appear here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OperationsAssistantDashboard;
