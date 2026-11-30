
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
} from 'lucide-react'

const statistics = [
  {
    title: 'Total Income',
    value: '—',
    description: 'Recorded farm income',
    icon: TrendingUp,
    color: 'text-green-600 dark:text-green-400',
    background: 'bg-green-50 dark:bg-green-900/30',
  },
  {
    title: 'Total Expenses',
    value: '—',
    description: 'Recorded farm expenses',
    icon: TrendingDown,
    color: 'text-red-600 dark:text-red-400',
    background: 'bg-red-50 dark:bg-red-900/30',
  },
  {
    title: 'Current Balance',
    value: '—',
    description: 'Available farm balance',
    icon: Wallet,
    color: 'text-blue-600 dark:text-blue-400',
    background: 'bg-blue-50 dark:bg-blue-900/30',
  },
  {
    title: 'Transactions',
    value: '—',
    description: 'Recorded transactions',
    icon: Receipt,
    color: 'text-purple-600 dark:text-purple-400',
    background: 'bg-purple-50 dark:bg-purple-900/30',
  },
]

function AccountantDashboard() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <div>
        <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">
          Financial Management
        </p>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Hello, {user.first_name || 'Accountant'}
        </h1>

        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Here's an overview of your farm's financial performance.
        </p>
      </div>

      {/* Statistics Cards */}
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

                <div className={`${stat.background} ${stat.color} p-2 rounded-lg`}>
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

      {/* Financial Overview and Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Financial Overview */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900
        rounded-xl border border-gray-200 dark:border-gray-800 p-6">

          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Financial Overview
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Summary of income and expenses
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">

            {/* Income */}
            <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-5">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <ArrowUpRight size={20} />
                <p className="text-sm font-medium">Income</p>
              </div>

              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-3">
                —
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Total recorded income
              </p>
            </div>

            {/* Expenses */}
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-5">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <ArrowDownRight size={20} />
                <p className="text-sm font-medium">Expenses</p>
              </div>

              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-3">
                —
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Total recorded expenses
              </p>
            </div>

          </div>

          {/* Financial Reports Placeholder */}
          <div className="mt-6 rounded-lg border border-dashed
          border-gray-200 dark:border-gray-700 p-6 text-center">

            <CalendarDays
              size={30}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              Financial reports coming soon
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Your financial summaries will appear here.
            </p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white dark:bg-gray-900 rounded-xl
        border border-gray-200 dark:border-gray-800 p-6">

          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Recent Transactions
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Latest recorded financial activity
          </p>

          <div className="py-10 text-center">

            <Receipt
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-3">
              No transactions available
            </p>

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Recent transactions will appear here.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default AccountantDashboard
