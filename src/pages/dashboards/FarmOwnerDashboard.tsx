
import {
  Beef,
  Wallet,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Sprout,
  Activity,
  CalendarDays,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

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

const statistics = [
  {
    title: 'Total Livestock',
    value: '1,248',
    description: 'Animals currently registered',
    icon: Beef,
    trend: '+8.5%',
    positive: true,
  },
  {
    title: 'Farm Income',
    value: 'MWK 8.45M',
    description: 'Total income this year',
    icon: TrendingUp,
    trend: '+12.8%',
    positive: true,
  },
  {
    title: 'Farm Expenses',
    value: 'MWK 3.28M',
    description: 'Total expenses this year',
    icon: TrendingDown,
    trend: '+4.2%',
    positive: false,
  },
  {
    title: 'Farm Balance',
    value: 'MWK 5.17M',
    description: 'Income less expenses',
    icon: Wallet,
    trend: '+16.4%',
    positive: true,
  },
]

const financialData = [
  { month: 'Jan', income: 520000, expenses: 280000 },
  { month: 'Feb', income: 610000, expenses: 310000 },
  { month: 'Mar', income: 580000, expenses: 290000 },
  { month: 'Apr', income: 720000, expenses: 350000 },
  { month: 'May', income: 680000, expenses: 320000 },
  { month: 'Jun', income: 790000, expenses: 380000 },
  { month: 'Jul', income: 850000, expenses: 360000 },
  { month: 'Aug', income: 760000, expenses: 340000 },
  { month: 'Sep', income: 920000, expenses: 390000 },
  { month: 'Oct', income: 880000, expenses: 410000 },
  { month: 'Nov', income: 950000, expenses: 420000 },
  { month: 'Dec', income: 1150000, expenses: 520000 },
]

const livestockData = [
  { name: 'Goats', value: 520, color: '#16a34a' },
  { name: 'Cattle', value: 128, color: '#2563eb' },
  { name: 'Chickens', value: 600, color: '#d97706' },
]

const activities = [
  {
    title: 'New livestock registered',
    description: '15 Boer goats added to livestock records',
    time: 'Today, 09:45 AM',
    icon: Beef,
    color: 'text-green-600 bg-green-50 dark:bg-green-900/30 dark:text-green-400',
  },
  {
    title: 'Feed stock received',
    description: '500 kg of poultry feed received',
    time: 'Today, 08:20 AM',
    icon: Package,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400',
  },
  {
    title: 'Health inspection completed',
    description: 'Routine inspection for 25 cattle',
    time: 'Yesterday, 03:15 PM',
    icon: HeartPulse,
    color: 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400',
  },
  {
    title: 'Farm expense recorded',
    description: 'MWK 125,000 for veterinary supplies',
    time: 'Yesterday, 11:30 AM',
    icon: Wallet,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400',
  },
]

const healthSummary = [
  { label: 'Healthy Animals', value: 1180, color: 'bg-green-500' },
  { label: 'Under Observation', value: 48, color: 'bg-amber-500' },
  { label: 'Under Treatment', value: 20, color: 'bg-red-500' },
]

const formatMoney = (value: number) =>
  `MWK ${(value / 1000000).toFixed(2)}M`

function FarmOwnerDashboard() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')

  return (
    <div className="space-y-7">

      {/* Demo notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200
        bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-4">
        <AlertCircle size={20} className="text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
            Demonstration Dashboard
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
            The figures and activities displayed here are sample data for demonstration purposes.
          </p>
        </div>
      </div>

      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">
            Farm Owner Overview
          </p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {user.first_name || 'Farm Owner'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Here's how your farm is performing.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400
          bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800
          rounded-lg px-3 py-2 w-fit">
          <CalendarDays size={17} />
          <span>2026 Overview</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statistics.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-900 rounded-xl border
                border-gray-200 dark:border-gray-800 p-5"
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

              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4">
                {stat.value}
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stat.description}
              </p>

              <div className={`flex items-center gap-1 mt-4 text-xs font-medium
                ${stat.positive
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'}`}>
                {stat.positive
                  ? <ArrowUpRight size={15} />
                  : <ArrowDownRight size={15} />}
                {stat.trend}
                <span className="text-gray-400 dark:text-gray-500 font-normal">
                  vs previous year
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Financial Performance */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border
        border-gray-200 dark:border-gray-800 p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Financial Performance
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Monthly income and expenses throughout the year
          </p>
        </div>

        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={financialData}>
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

              <CartesianGrid strokeDasharray="3 3" stroke="#9ca3af" opacity={0.2} />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
              <YAxis
                stroke="#9ca3af"
                fontSize={11}
                tickFormatter={(value) => `${value / 1000000}M`}
              />
              <Tooltip
                formatter={(value) => [
                  `MWK ${Number(value).toLocaleString('en-US')}`,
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
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#ef4444"
                strokeWidth={2}
                fill="url(#expenseGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Livestock and Health */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Livestock Distribution */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Livestock Distribution
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Animals by species
          </p>

          <div className="h-[230px] mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={livestockData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {livestockData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3 mt-2">
            {livestockData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {item.name}
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Animal Health */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Animal Health
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Health status overview
              </p>
            </div>
            <HeartPulse className="text-red-500" size={22} />
          </div>

          <div className="mt-8 text-center">
            <p className="text-4xl font-bold text-gray-900 dark:text-gray-100">
              94.6%
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Overall healthy livestock
            </p>
          </div>

          <div className="flex h-3 overflow-hidden rounded-full mt-6 bg-gray-100 dark:bg-gray-800">
            {healthSummary.map((item) => (
              <div
                key={item.label}
                className={item.color}
                style={{ width: `${(item.value / 1248) * 100}%` }}
              />
            ))}
          </div>

          <div className="space-y-4 mt-6">
            {healthSummary.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {item.label}
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Farm Staff */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border
          border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Farm Workforce
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Staff overview
              </p>
            </div>
            <Users className="text-blue-600 dark:text-blue-400" size={22} />
          </div>

          <div className="mt-7">
            <p className="text-4xl font-bold text-gray-900 dark:text-gray-100">
              18
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Total registered staff
            </p>
          </div>

          <div className="space-y-4 mt-7">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Active staff
              </span>
              <span className="font-semibold text-green-600">16</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                On leave
              </span>
              <span className="font-semibold text-amber-600">2</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Tasks completed
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                86%
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
              <span>Task completion</span>
              <span>86%</span>
            </div>
            <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full w-[86%] bg-blue-500 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities and Farm Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Recent Activities */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 rounded-xl
          border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Recent Farm Activities
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Latest updates from your farm
              </p>
            </div>
            <Activity size={21} className="text-gray-400" />
          </div>

          <div className="space-y-5">
            {activities.map((activity, index) => {
              const Icon = activity.icon

              return (
                <div key={index} className="flex items-start gap-3">
                  <div className={`p-2.5 rounded-lg ${activity.color}`}>
                    <Icon size={19} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center gap-1">
                      <Clock size={12} />
                      {activity.time}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Farm Summary */}
        <div className="bg-white dark:bg-gray-900 rounded-xl
          border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Farm Summary
            </h2>
            <Sprout className="text-green-600 dark:text-green-400" size={22} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Your farm at a glance
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Farm Name
              </p>
              <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                Yakumudzi Animal Farm
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Location
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-1">
                Mpemba, Blantyre
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Farm Size
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-1">
                25 Hectares
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Farm Status
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs
                font-medium text-green-700 dark:text-green-400
                bg-green-50 dark:bg-green-900/30 px-2.5 py-1 rounded-full mt-1">
                <CheckCircle2 size={13} />
                Active
              </span>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Estimated livestock value
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                MWK 12.8M
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

export default FarmOwnerDashboard
