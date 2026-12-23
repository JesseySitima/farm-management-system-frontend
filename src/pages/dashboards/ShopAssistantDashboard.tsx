
import {
  ShoppingCart,
  Receipt,
  Package,
  Users,
  TrendingUp,
  ArrowUpRight,
  Plus,
} from "lucide-react";

function ShopAssistantDashboard() {
  const stats = [
    {
      title: "Today's Sales",
      value: "MWK 0",
      icon: TrendingUp,
      description: "Sales made today",
    },
    {
      title: "Transactions",
      value: "0",
      icon: Receipt,
      description: "Today's transactions",
    },
    {
      title: "Available Products",
      value: "0",
      icon: Package,
      description: "Products available in your shop",
    },
    {
      title: "Customers",
      value: "0",
      icon: Users,
      description: "Customers served",
    },
  ];

  const goTo = (path: string) => {
    window.location.href = path;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Shop Assistant Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Welcome! Here's an overview of your shop activities.
          </p>
        </div>

        <button
          onClick={() => goTo("/sales/new")}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition"
        >
          <Plus size={18} />
          New Sale
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5"
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <Icon
                    className="text-green-600 dark:text-green-400"
                    size={21}
                  />
                </div>
                <ArrowUpRight
                  className="text-gray-400 dark:text-gray-500"
                  size={18}
                />
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                {stat.title}
              </p>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stat.value}
              </h2>

              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent sales */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Recent Sales
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Your latest shop transactions
              </p>
            </div>

            <Receipt className="text-gray-400" size={20} />
          </div>

          <div className="text-center py-12">
            <ShoppingCart
              className="mx-auto text-gray-300 dark:text-gray-700"
              size={36}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
              No sales recorded yet.
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Your recent transactions will appear here.
            </p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Quick Actions
          </h2>

          <div className="space-y-3">
            <button
              onClick={() => goTo("/sales/new")}
              className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition text-left"
            >
              <ShoppingCart className="text-green-600" size={20} />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Create New Sale
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Record a customer purchase
                </p>
              </div>
            </button>

            <button
              onClick={() => goTo("/shop-stock")}
              className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition text-left"
            >
              <Package className="text-blue-600" size={20} />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  View Shop Stock
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Check available products
                </p>
              </div>
            </button>

            <button
              onClick={() => goTo("/customers")}
              className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition text-left"
            >
              <Users className="text-purple-600" size={20} />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  View Customers
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Manage customer records
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShopAssistantDashboard;
