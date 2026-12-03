
import {
  Beef,
  Wallet,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  Users,
  Sprout,
  Activity,
  CalendarDays,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Ruler,
  RefreshCw,
  ArrowLeftRight,
  ShoppingBag,
  Syringe,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import { useFarmOwnerDashboard } from '../../hooks/useFarmOwnerDashboard'

// ==============================
// HELPERS
// ==============================

const formatCurrency = (value: number) =>
  `MK ${value.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`

const formatNumber = (value: number) =>
  value.toLocaleString('en-US')

const formatDate = (date: string) => {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return date
  }

  return parsedDate.toLocaleString('en-MW', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const getActivityVisual = (
  type: string
): { icon: LucideIcon; color: string } => {
  const visuals: Record<string, { icon: LucideIcon; color: string }> = {
    sale: {
      icon: ShoppingBag,
      color: 'text-green-600 bg-green-50 dark:bg-green-900/30 dark:text-green-400',
    },
    collection: {
      icon: Package,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400',
    },
    transfer: {
      icon: ArrowLeftRight,
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30 dark:text-purple-400',
    },
    stock_receipt: {
      icon: Package,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400',
    },
    vaccination: {
      icon: Syringe,
      color: 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400',
    },
  }

  return visuals[type] || {
    icon: Activity,
    color: 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-400',
  }
}

// ==============================
// COMPONENT
// ==============================

function FarmOwnerDashboard() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')

  const {
    dashboard,
    farmStats,
    loading,
    error,
    refreshDashboard,
  } = useFarmOwnerDashboard()

  const currentYear = new Date().getFullYear()

  // ==============================
  // LOADING STATE
  // ==============================

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <RefreshCw className="animate-spin text-green-600" size={32} />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading your farm dashboard...
        </p>
      </div>
    )
  }

  // ==============================
  // ERROR STATE
  // ==============================

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
        <AlertCircle size={40} className="text-red-500 mb-3" />

        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Unable to load dashboard
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md">
          {error}
        </p>

        <button
          onClick={refreshDashboard}
          className="mt-5 inline-flex items-center gap-2 rounded-lg
            bg-green-600 px-4 py-2 text-sm font-medium text-white
            hover:bg-green-700 transition"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    )
  }

  if (!dashboard) return null

  // ==============================
  // DASHBOARD DATA
  // ==============================

  const {
    overview,
    financial_performance,
    financial_summary,
    livestock_distribution,
    animal_health,
    workforce,
    inventory,
    collections,
    transfers,
    recent_activities,
    data_availability,
  } = dashboard

  const livestockColors = [
    '#16a34a',
    '#2563eb',
    '#d97706',
    '#9333ea',
    '#0891b2',
    '#e11d48',
    '#65a30d',
  ]

  const livestockChartData = livestock_distribution.map(
    (item, index) => ({
      name: item.species,
      value: item.quantity,
      color: livestockColors[index % livestockColors.length],
    })
  )

  const hasLivestock = livestockChartData.some((item) => item.value > 0)

  const hasExpenseData = financial_performance.some(
    (item) => item.expenses !== null
  )

  const statistics = [
    {
      title: 'Total Livestock',
      value: formatNumber(overview.total_livestock),
      description: `${formatNumber(overview.individual_animals)} individual animals · ${formatNumber(overview.flock_animals)} flock animals`,
      icon: Beef,
      color: 'text-green-700 dark:text-green-400',
      background: 'bg-green-50 dark:bg-green-900/30',
    },
    {
      title: 'Farm Income',
      value: formatCurrency(financial_summary.total_revenue),
      description: 'Total completed shop sales revenue',
      icon: TrendingUp,
      color: 'text-blue-700 dark:text-blue-400',
      background: 'bg-blue-50 dark:bg-blue-900/30',
    },
    {
      title: 'Farm Expenses',
      value: data_availability.financial_expenses
        ? formatCurrency(financial_summary.expenses ?? 0)
        : 'Not tracked',
      description: `Inventory purchases: ${formatCurrency(financial_summary.total_inventory_purchases)}`,
      icon: TrendingDown,
      color: 'text-amber-700 dark:text-amber-400',
      background: 'bg-amber-50 dark:bg-amber-900/30',
    },
    {
      title: 'Farm Balance',
      value: financial_summary.farm_balance !== null
        ? formatCurrency(financial_summary.farm_balance)
        : 'Not available',
      description: 'Requires complete farm expense tracking',
      icon: Wallet,
      color: 'text-purple-700 dark:text-purple-400',
      background: 'bg-purple-50 dark:bg-purple-900/30',
    },
  ]

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="space-y-7">

      {/* DATA NOTICE */}

      <div className="flex items-start gap-3 rounded-xl border
        border-blue-200 bg-blue-50 dark:bg-blue-900/20
        dark:border-blue-800 p-4">

        <Activity size={20} className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />

        <div className="flex-1">
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            Live Farm Overview
          </p>

          <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
            Dashboard information is retrieved from your farm management system.
            Some financial and operational indicators are not yet available.
          </p>
        </div>

        <button
          onClick={refreshDashboard}
          disabled={loading}
          title="Refresh dashboard"
          className="shrink-0 rounded-lg p-2 text-blue-700
            hover:bg-blue-100 dark:text-blue-300
            dark:hover:bg-blue-900/50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* WELCOME */}

      <div className="flex flex-col sm:flex-row sm:items-center
        sm:justify-between gap-3">

        <div>
          <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">
            Farm Owner Overview
          </p>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {user.first_name || 'Farm Owner'}
          </h1>

          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Here's how your farm operations are performing.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500
          dark:text-gray-400 bg-white dark:bg-gray-900 border
          border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 w-fit">

          <CalendarDays size={17} />
          <span>{currentYear} Overview</span>
        </div>
      </div>

      {/* STATISTICS */}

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

              <h2 className="text-2xl font-bold text-gray-900
                dark:text-gray-100 mt-4 break-words">
                {stat.value}
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {stat.description}
              </p>
            </div>
          )
        })}

      </div>

      {/* FINANCIAL PERFORMANCE */}

      <div className="bg-white dark:bg-gray-900 rounded-xl border
        border-gray-200 dark:border-gray-800 p-5 sm:p-6">

        <div className="mb-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Financial Performance
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Monthly completed shop sales revenue for {currentYear}
          </p>
        </div>

        <div className="h-[320px] w-full">

          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financial_performance}>

              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>

                <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#9ca3af"
                opacity={0.2}
              />

              <XAxis
                dataKey="month"
                stroke="#9ca3af"
                fontSize={12}
              />

              <YAxis
                stroke="#9ca3af"
                fontSize={11}
                tickFormatter={(value) =>
                  value >= 1000000
                    ? `${(value / 1000000).toFixed(1)}M`
                    : value >= 1000
                      ? `${(value / 1000).toFixed(0)}K`
                      : `${value}`
                }
              />

              <Tooltip
                formatter={(value) => [
                  formatCurrency(Number(value ?? 0)),
                ]}
                contentStyle={{
                  backgroundColor: 'var(--tooltip-bg, #ffffff)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  color: '#111827',
                }}
              />

              <Legend />

              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#16a34a"
                strokeWidth={2}
                fill="url(#incomeGradient)"
              />

              {hasExpenseData && (
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fill="url(#expenseGradient)"
                />
              )}

            </AreaChart>
          </ResponsiveContainer>

        </div>

        {!data_availability.financial_expenses && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-3">
            Expense reporting is not yet available. The chart currently shows income only.
          </p>
        )}
      </div>

      {/* LIVESTOCK, HEALTH AND WORKFORCE */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* LIVESTOCK DISTRIBUTION */}

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">

          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Livestock Distribution
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Animals registered by species
          </p>

          <div className="h-[230px] mt-3">

            {hasLivestock ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>

                  <Pie
                    data={livestockChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {livestockChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => formatNumber(Number(value))}
                  />

                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-400">
                No livestock registered yet.
              </div>
            )}

          </div>

          <div className="space-y-3 mt-2">

            {livestockChartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {item.name}
                  </span>
                </div>

                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {formatNumber(item.value)}
                </span>

              </div>
            ))}

          </div>
        </div>

        {/* ANIMAL HEALTH */}

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Animal Health
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Vaccination overview
              </p>
            </div>

            <HeartPulse className="text-red-500" size={22} />
          </div>

          <div className="mt-8 text-center">

            <p className="text-4xl font-bold text-gray-900 dark:text-gray-100">
              {formatNumber(animal_health.animals_vaccinated)}
            </p>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Animals vaccinated
            </p>
          </div>

          <div className="space-y-4 mt-8">

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Vaccination records
              </span>

              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {formatNumber(animal_health.vaccination_records)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Animals vaccinated this year
              </span>

              <span className="font-semibold text-green-600">
                {formatNumber(animal_health.animals_vaccinated_this_year)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Vaccinations this year
              </span>

              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {formatNumber(animal_health.vaccination_records_this_year)}
              </span>
            </div>

          </div>

          {!data_availability.animal_health_status && (
            <div className="mt-6 rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3">
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Health classifications such as healthy, observation and treatment
                are not yet tracked.
              </p>
            </div>
          )}

        </div>

        {/* FARM WORKFORCE */}

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Farm Workforce
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Registered system users
              </p>
            </div>

            <Users className="text-blue-600 dark:text-blue-400" size={22} />
          </div>

          <div className="mt-7">

            <p className="text-4xl font-bold text-gray-900 dark:text-gray-100">
              {formatNumber(workforce.total_users)}
            </p>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Total registered users
            </p>

          </div>

          <div className="space-y-4 mt-7">

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Active users
              </span>

              <span className="font-semibold text-green-600">
                {formatNumber(workforce.active_users)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Inactive users
              </span>

              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {formatNumber(workforce.inactive_users)}
              </span>
            </div>

          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800">

            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">
              USERS BY ROLE
            </p>

            <div className="space-y-2">

              {Object.entries(workforce.by_role).map(([role, count]) => (
                <div key={role} className="flex items-center justify-between">

                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {role}
                  </span>

                  <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    {formatNumber(count)}
                  </span>

                </div>
              ))}

            </div>

            {!data_availability.workforce_leave && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
                Leave and task information is not yet available.
              </p>
            )}

          </div>

        </div>

      </div>

      {/* RECENT ACTIVITIES AND FARM SUMMARY */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* RECENT ACTIVITIES */}

        <div className="xl:col-span-2 bg-white dark:bg-gray-900
          rounded-xl border border-gray-200 dark:border-gray-800
          p-5 sm:p-6">

          <div className="flex items-center justify-between mb-6">

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Recent Farm Activities
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Latest updates across your operations
              </p>
            </div>

            <Activity size={21} className="text-gray-400" />
          </div>

          <div className="space-y-5">

            {recent_activities.length > 0 ? (
              recent_activities.map((activity) => {
                const visual = getActivityVisual(activity.type)
                const Icon = visual.icon

                return (
                  <div key={activity.id} className="flex items-start gap-3">

                    <div className={`p-2.5 rounded-lg ${visual.color}`}>
                      <Icon size={19} />
                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {activity.title}
                      </p>

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {activity.description}
                      </p>

                      {activity.farm_name && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          {activity.farm_name}
                        </p>
                      )}

                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center gap-1">
                        <Clock size={12} />
                        {formatDate(activity.date)}
                      </p>

                    </div>

                    {activity.amount !== undefined && (
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                        {formatCurrency(activity.amount)}
                      </span>
                    )}

                  </div>
                )
              })
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">
                No recent activities recorded.
              </p>
            )}

          </div>

        </div>

        {/* FARM SUMMARY */}

        <div className="bg-white dark:bg-gray-900 rounded-xl
          border border-gray-200 dark:border-gray-800 p-5 sm:p-6">

          <div className="flex items-center justify-between">

            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Farm Summary
            </h2>

            <Sprout className="text-green-600 dark:text-green-400" size={22} />
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Your registered farms
          </p>

          <div className="mt-6 space-y-6">

            {farmStats.length > 0 ? (
              farmStats.map((item) => (
                <div
                  key={item.farm.id}
                  className="border-b border-gray-100 dark:border-gray-800 pb-5 last:border-0 last:pb-0"
                >

                  <div className="flex items-start justify-between gap-2">

                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {item.farm.name}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {item.farm.farm_code}
                      </p>
                    </div>

                    <span className={`inline-flex items-center gap-1 text-xs
                      font-medium px-2 py-1 rounded-full
                      ${item.farm.is_active
                        ? 'text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-900/30'
                        : 'text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-900/30'
                      }`}>
                      <CheckCircle2 size={12} />
                      {item.farm.is_active ? 'Active' : 'Inactive'}
                    </span>

                  </div>

                  <div className="flex items-center gap-2 text-xs
                    text-gray-500 dark:text-gray-400 mt-4">
                    <MapPin size={14} />
                    {[
                      item.farm.location,
                      item.farm.district,
                    ].filter(Boolean).join(', ')}
                  </div>

                  <div className="flex items-center gap-2 text-xs
                    text-gray-500 dark:text-gray-400 mt-2">
                    <Ruler size={14} />
                    {item.farm.size !== null
                      ? `${formatNumber(item.farm.size)} ${item.farm.size_unit || ''}`
                      : 'Size not specified'}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-5">

                    <div className="rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Total livestock
                      </p>

                      <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                        {formatNumber(item.livestock.total_animals)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Flocks
                      </p>

                      <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                        {formatNumber(item.flocks.total_flocks)}
                      </p>
                    </div>

                  </div>

                  <div className="mt-4 space-y-2">

                    {Object.entries(item.livestock.by_species).map(
                      ([species, quantity]) => (
                        <div key={species} className="flex justify-between">

                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {species}
                          </span>

                          <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                            {formatNumber(quantity)}
                          </span>

                        </div>
                      )
                    )}

                  </div>

                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">
                No farms registered yet.
              </p>
            )}

          </div>

        </div>

      </div>

      {/* ADDITIONAL OPERATIONAL SUMMARY */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5">

          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <Package size={18} />
            <p className="text-sm">Product Collections</p>
          </div>

          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4">
            {formatNumber(collections.total_collections)}
          </p>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatNumber(collections.accepted_quantity)} accepted units
          </p>

        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5">

          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <ArrowLeftRight size={18} />
            <p className="text-sm">Product Transfers</p>
          </div>

          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4">
            {formatNumber(transfers.total)}
          </p>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatNumber(transfers.received)} received · {formatNumber(transfers.dispatched)} dispatched
          </p>

        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5">

          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <ShoppingBag size={18} />
            <p className="text-sm">Completed Sales</p>
          </div>

          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4">
            {formatNumber(dashboard.sales.total_sales)}
          </p>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatCurrency(dashboard.sales.total_revenue)} total revenue
          </p>

        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5">

          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <AlertCircle size={18} />
            <p className="text-sm">Low Stock Items</p>
          </div>

          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4">
            {formatNumber(inventory.low_stock_count)}
          </p>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Items requiring stock attention
          </p>

        </div>

      </div>

      {/* LOW STOCK DETAILS */}

      {inventory.low_stock_items.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">

          <div className="flex items-center gap-2 mb-5">
            <AlertCircle className="text-amber-500" size={21} />

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Inventory Attention Required
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Items currently below their minimum stock levels
              </p>
            </div>
          </div>

          <div className="space-y-4">

            {inventory.low_stock_items.map((item) => (
              <div
                key={`${item.inventory_item_id}-${item.farm_id}`}
                className="flex flex-col sm:flex-row sm:items-center
                  sm:justify-between gap-3 border-b last:border-0
                  border-gray-100 dark:border-gray-800 pb-3 last:pb-0"
              >

                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {item.item_name}
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {item.item_code}
                  </p>
                </div>

                <div className="flex items-center gap-5">

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Current stock
                    </p>

                    <p className="text-sm font-semibold text-red-600">
                      {formatNumber(item.current_quantity)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Minimum level
                    </p>

                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {formatNumber(item.minimum_stock_level)}
                    </p>
                  </div>

                </div>

              </div>
            ))}

          </div>
        </div>
      )}

    </div>
  )
}

export default FarmOwnerDashboard
