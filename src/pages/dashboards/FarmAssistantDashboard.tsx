
import {
  Beef,
  HeartPulse,
  ClipboardList,
  Users,
  CalendarDays,
  AlertTriangle,
  Activity,
  ArrowUpRight,
} from "lucide-react";

const statistics = [
  {
    title: "Total Livestock",
    value: "—",
    description: "Animals under management",
    icon: Beef,
  },
  {
    title: "Health Alerts",
    value: "—",
    description: "Animals requiring attention",
    icon: HeartPulse,
  },
  {
    title: "Pending Tasks",
    value: "—",
    description: "Tasks awaiting completion",
    icon: ClipboardList,
  },
  {
    title: "Farm Activities",
    value: "—",
    description: "Activities recorded",
    icon: Activity,
  },
];

function FarmAssistantDashboard() {
  let user = {};

  try {
    user = JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const firstName =
    (user as { first_name?: string }).first_name || "Farm Assistant";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
          <Beef size={19} />
          <span className="text-sm font-medium">Farm Operations</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {firstName}
        </h1>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Here's an overview of your livestock and daily farm activities.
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

                <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 p-2.5 rounded-lg">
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

      {/* Farm Operations */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Farm Activities Overview
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Monitor important daily farm activities.
              </p>
            </div>

            <ArrowUpRight
              size={20}
              className="text-gray-400 dark:text-gray-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <CalendarDays
                size={21}
                className="text-blue-600 dark:text-blue-400 mb-3"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Daily Activities
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting activity records
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <HeartPulse
                size={21}
                className="text-red-500 dark:text-red-400 mb-3"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Animal Health & Vaccinations
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting health records
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <Activity
                size={21}
                className="text-green-700 dark:text-green-400 mb-3"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Breeding Activities
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting breeding records
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <Users
                size={21}
                className="text-purple-600 dark:text-purple-400 mb-3"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Livestock Management
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting livestock records
              </p>
            </div>
          </div>
        </div>

        {/* Attention Required */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Attention Required
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Farm issues requiring attention.
          </p>

          <div className="mt-8 text-center py-6">
            <AlertTriangle
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              No alerts available
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Animal health and farm alerts will appear here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FarmAssistantDashboard;
