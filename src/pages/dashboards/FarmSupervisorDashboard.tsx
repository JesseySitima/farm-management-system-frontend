
import {
  Beef,
  ClipboardList,
  CheckCircle2,
  Clock,
  HeartPulse,
  Users,
  CalendarDays,
  AlertCircle,
} from 'lucide-react'

const statistics = [
  {
    title: 'Assigned Livestock',
    value: '—',
    description: 'Animals under your supervision',
    icon: Beef,
  },
  {
    title: 'Pending Tasks',
    value: '—',
    description: 'Tasks awaiting completion',
    icon: ClipboardList,
  },
  {
    title: 'Completed Tasks',
    value: '—',
    description: 'Tasks completed today',
    icon: CheckCircle2,
  },
  {
    title: 'Workers Supervised',
    value: '—',
    description: 'Workers under your supervision',
    icon: Users,
  },
]

function FarmSupervisorDashboard() {
  const user = JSON.parse(
    sessionStorage.getItem('user') || '{}'
  )

  return (
    <div className="space-y-8">

      {/* Welcome */}
      <div>
        <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">
          Farm Supervision
        </p>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {user.first_name || 'Supervisor'}
        </h1>

        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Monitor your assigned livestock, workers and daily farm activities.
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

      {/* Daily Supervision */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <div className="xl:col-span-2 bg-white dark:bg-gray-900
        rounded-xl border border-gray-200 dark:border-gray-800 p-6">

          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Daily Supervision
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
            Overview of today's farm activities
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Daily Activities */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <CalendarDays size={21} className="text-blue-600 dark:text-blue-400 mb-3" />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Daily Activities
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting activity records
              </p>
            </div>

            {/* Pending Tasks */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <Clock size={21} className="text-amber-600 dark:text-amber-400 mb-3" />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pending Tasks
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting task records
              </p>
            </div>

            {/* Animal Health */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <HeartPulse size={21} className="text-red-500 dark:text-red-400 mb-3" />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Animal Health Observations
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting health observations
              </p>
            </div>

            {/* Worker Activities */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <Users size={21} className="text-purple-600 dark:text-purple-400 mb-3" />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Worker Activities
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-2">
                Awaiting worker activity records
              </p>
            </div>

          </div>
        </div>

        {/* Issues */}
        <div className="bg-white dark:bg-gray-900 rounded-xl
        border border-gray-200 dark:border-gray-800 p-6">

          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Issues to Report
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Livestock and operational concerns
          </p>

          <div className="mt-8 text-center py-6">
            <AlertCircle
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              No reported issues
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Reported concerns will appear here.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default FarmSupervisorDashboard
