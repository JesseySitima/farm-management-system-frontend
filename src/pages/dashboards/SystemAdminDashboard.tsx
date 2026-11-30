
import {
  Warehouse,
  Users,
  Beef,
  Activity,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react'

const statistics = [
  {
    title: 'Total Farms',
    value: '—',
    description: 'Registered farms',
    icon: Warehouse,
  },
  {
    title: 'System Users',
    value: '—',
    description: 'Registered users',
    icon: Users,
  },
  {
    title: 'Total Livestock',
    value: '—',
    description: 'Across all farms',
    icon: Beef,
  },
  {
    title: 'System Activity',
    value: '—',
    description: 'Activities recorded today',
    icon: Activity,
  },
]

function SystemAdminDashboard() {
  const user = JSON.parse(
    sessionStorage.getItem('user') || '{}'
  )

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <div>
        <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
          <ShieldCheck size={20} />

          <span className="text-sm font-medium">
            System Administration
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {user.first_name || 'Administrator'}
        </h1>

        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Here's an overview of your farm management system.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statistics.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-900 rounded-xl
              border border-gray-200 dark:border-gray-800 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.title}
                </p>

                <div className="bg-green-50 dark:bg-green-900/30
                text-green-700 dark:text-green-400 p-2 rounded-lg">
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
          )
        })}
      </div>

      {/* Main Dashboard Sections */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* System Overview */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900
        rounded-xl border border-gray-200 dark:border-gray-800 p-6">

          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                System Overview
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                General system information
              </p>
            </div>

            <ArrowUpRight size={20} className="text-gray-400 dark:text-gray-500" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Farm Registrations */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Farm registrations
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting data connection
              </p>
            </div>

            {/* User Registrations */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                User registrations
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting data connection
              </p>
            </div>

            {/* Livestock Records */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Livestock records
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting data connection
              </p>
            </div>

            {/* System Health */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                System health
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting monitoring integration
              </p>
            </div>

          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-900 rounded-xl
        border border-gray-200 dark:border-gray-800 p-6">

          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Recent Activity
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Latest activities across the system
          </p>

          <div className="mt-8 text-center py-6">
            <Activity
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              No activity to display
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Activity records will appear here once connected.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default SystemAdminDashboard
