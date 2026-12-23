
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Package,
  RefreshCw,
  ShoppingBag,
 
  TrendingUp,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

import { useFarmOwnerDashboard } from '../../hooks/useFarmOwnerDashboard'

// ==============================
// HELPERS
// ==============================

const formatCurrency = (value: number | null | undefined) =>
  `MK ${Number(value ?? 0).toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`

const formatNumber = (value: number | null | undefined) =>
  Number(value ?? 0).toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })

const chartAxisFormatter = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`
  return `${value}`
}

const tooltipStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: '10px',
  fontSize: '12px',
}

const chartColors = [
  '#16a34a',
  '#2563eb',
  '#d97706',
  '#9333ea',
  '#0891b2',
  '#e11d48',
  '#65a30d',
  '#db2777',
  '#0d9488',
  '#7c3aed',
]

const cardClass =
  'rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5'

// ==============================
// EMPTY STATE
// ==============================

const EmptyState = ({
  message,
}: {
  message: string
}) => (
  <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
    <Package
      size={28}
      className="mb-3 text-gray-300 dark:text-gray-600"
    />

    <p className="text-sm text-gray-500 dark:text-gray-400">
      {message}
    </p>
  </div>
)

// ==============================
// COMPONENT
// ==============================

function FarmOwnerDashboard() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')

  const {
    dashboard,
    loading,
    error,
    refreshDashboard,
  } = useFarmOwnerDashboard()

  // ==============================
  // LOADING
  // ==============================

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <RefreshCw
          className="animate-spin text-green-600"
          size={32}
        />

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading your farm dashboard...
        </p>
      </div>
    )
  }

  // ==============================
  // ERROR
  // ==============================

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center px-4 text-center">

        <AlertCircle
          size={40}
          className="mb-3 text-red-500"
        />

        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Unable to load dashboard
        </h2>

        <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
          {error}
        </p>

        <button
          onClick={refreshDashboard}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

      </div>
    )
  }

  if (!dashboard) return null

  // ==============================
  // DATA
  // ==============================

  const {
    inventory,
    collections,
    sales,
  } = dashboard

  const todayProducts = collections.today_by_product || []

  const collectionProducts = collections.collection_products || []

  const dailyCollections = collections.daily_collections || []

  const weeklyShopData = sales.weekly_sales_by_shop || {
    shops: [],
    daily_sales: [],
  }

  const shopSeries = weeklyShopData.shops || []

  const dailyShopSales = weeklyShopData.daily_sales || []

  const lowStockItems = inventory.low_stock_items || []

  const hasShopSales = dailyShopSales.some((day) =>
    shopSeries.some(
      (shop) => Number(day[shop.data_key] ?? 0) > 0
    )
  )

  const hasCollectionData = dailyCollections.some((day) =>
    collectionProducts.some(
      (product) => Number(day[product.data_key] ?? 0) > 0
    )
  )

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 pb-8 sm:space-y-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="mb-1 text-sm font-medium text-green-600 dark:text-green-400">
            Farm Overview
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl">
            Welcome back, {user.first_name || 'Farm Owner'}
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Here's what's happening on your farms today.
          </p>
        </div>

        <button
          onClick={refreshDashboard}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 sm:w-auto"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />

          Refresh
        </button>

      </div>

      {/* REFRESH ERROR */}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* TODAY'S SALES */}

        <div className={`${cardClass} relative overflow-hidden`}>

          <div className="flex items-start justify-between gap-3">

            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Today's Shop Sales
              </p>

              <h2 className="mt-3 break-words text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">
                {formatCurrency(sales.today_revenue)}
              </h2>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {formatNumber(sales.today_sales)} completed sales today
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <ShoppingBag size={23} />
            </div>

          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-green-600 dark:border-gray-800 dark:text-green-400">
            <TrendingUp size={14} />
            Revenue from completed sales
          </div>

        </div>

        {/* TODAY'S COLLECTIONS */}

        <div className={cardClass}>

          <div className="flex items-start justify-between gap-3">

            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Today's Collections
              </p>

              <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">
                {formatNumber(collections.today_collections)}
              </h2>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Collection records today
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Package size={23} />
            </div>

          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-blue-600 dark:border-gray-800 dark:text-blue-400">
            <CheckCircle2 size={14} />
            Accepted quantities shown by product below
          </div>

        </div>

        {/* LOW STOCK */}

        <div className={`${cardClass} sm:col-span-2 xl:col-span-1`}>

          <div className="flex items-start justify-between gap-3">

            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Items Running Low
              </p>

              <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">
                {formatNumber(inventory.low_stock_count)}
              </h2>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Items that need restocking
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <AlertCircle size={23} />
            </div>

          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-amber-600 dark:border-gray-800 dark:text-amber-400">
            {inventory.low_stock_count > 0
              ? 'Some items need your attention'
              : 'Your tracked stock levels look good'}
          </div>

        </div>

      </div>

      {/* TODAY'S PRODUCT COLLECTIONS */}

      <section className={cardClass}>

        <div className="mb-5 flex items-center justify-between gap-3">

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Products Collected Today
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              See how much of each product has been collected.
            </p>
          </div>

          <div className="hidden rounded-lg bg-green-50 p-2.5 text-green-600 dark:bg-green-900/30 dark:text-green-400 sm:block">
            <Package size={20} />
          </div>

        </div>

        {todayProducts.length > 0 ? (

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

            {todayProducts.map((product) => (

              <div
                key={product.product_id}
                className="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40"
              >

                <div className="flex items-start justify-between gap-2">

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {product.product_name}
                    </p>

                    {product.product_code && (
                      <p className="mt-1 text-xs text-gray-400">
                        {product.product_code}
                      </p>
                    )}

                  </div>

                  <span className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-[10px] font-medium text-green-700 dark:bg-green-900/40 dark:text-green-400">
                    Collected
                  </span>

                </div>

                <div className="mt-5">

                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {formatNumber(product.today_quantity)}
                  </p>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {product.unit_of_measure}
                  </p>

                </div>

              </div>

            ))}

          </div>

        ) : (
          <EmptyState message="No products have been collected today yet." />
        )}

      </section>

      {/* WEEKLY SHOP SALES */}

      <section className={cardClass}>

        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Weekly Shop Sales
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Compare how much each shop sells every day.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CalendarDays size={15} />
            Last 7 days
          </div>

        </div>

        {shopSeries.length > 0 && hasShopSales ? (

          <div className="h-[300px] w-full sm:h-[360px]">

            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyShopSales}
                margin={{
                  top: 10,
                  right: 8,
                  left: -15,
                  bottom: 0,
                }}
                barGap={3}
                barCategoryGap="22%"
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#9ca3af"
                  opacity={0.2}
                />

                <XAxis
                  dataKey="day"
                  stroke="#9ca3af"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="#9ca3af"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={55}
                  tickFormatter={chartAxisFormatter}
                />

                <Tooltip
                  formatter={(value) =>
                    formatCurrency(Number(value ?? 0))
                  }
                  contentStyle={tooltipStyle}
                  cursor={{ fill: '#9ca3af', opacity: 0.08 }}
                />

                <Legend
                  wrapperStyle={{
                    fontSize: '11px',
                    paddingTop: '12px',
                  }}
                />

                {shopSeries.map((shop, index) => (

                  <Bar
                    key={shop.shop_id}
                    dataKey={shop.data_key}
                    name={shop.shop_name}
                    fill={chartColors[index % chartColors.length]}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={35}
                  />

                ))}

              </BarChart>
            </ResponsiveContainer>

          </div>

        ) : (
          <EmptyState message="Shop sales will appear here once completed sales are recorded." />
        )}

      </section>

      {/* DAILY PRODUCT COLLECTIONS */}

      <section className={cardClass}>

        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Daily Product Collections
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Compare daily collection quantities for each product.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CalendarDays size={15} />
            Last 7 days
          </div>

        </div>

        {collectionProducts.length > 0 && hasCollectionData ? (

          <div className="space-y-8">

            {collectionProducts.map((product, index) => {

              const color =
                chartColors[index % chartColors.length]

              return (

                <div key={product.product_id}>

                  {/* PRODUCT HEADING */}

                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                    <div>
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {product.product_name}
                      </h3>

                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {product.unit_of_measure}
                      </p>
                    </div>

                    <div className="text-right">

                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {formatNumber(product.weekly_quantity)}
                      </p>

                      <p className="text-[10px] text-gray-400">
                        Total this week
                      </p>

                    </div>

                  </div>

                  {/* PRODUCT BAR CHART */}

                  <div className="h-[210px] w-full">

                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={dailyCollections}
                        margin={{
                          top: 5,
                          right: 8,
                          left: -15,
                          bottom: 0,
                        }}
                      >

                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#9ca3af"
                          opacity={0.2}
                        />

                        <XAxis
                          dataKey="day"
                          stroke="#9ca3af"
                          fontSize={10}
                          tickLine={false}
                          axisLine={false}
                        />

                        <YAxis
                          stroke="#9ca3af"
                          fontSize={10}
                          tickLine={false}
                          axisLine={false}
                          width={45}
                          tickFormatter={chartAxisFormatter}
                        />

                        <Tooltip
                          formatter={(value) =>
                            `${formatNumber(Number(value ?? 0))} ${product.unit_of_measure}`
                          }
                          contentStyle={tooltipStyle}
                          cursor={{ fill: '#9ca3af', opacity: 0.08 }}
                        />

                        <Bar
                          dataKey={product.data_key}
                          name={product.product_name}
                          fill={color}
                          radius={[5, 5, 0, 0]}
                          maxBarSize={45}
                        />

                      </BarChart>
                    </ResponsiveContainer>

                  </div>

                </div>

              )
            })}

          </div>

        ) : (
          <EmptyState message="Product collection trends will appear here once collections are recorded." />
        )}

      </section>

      {/* LOW STOCK ITEMS */}

      <section className={cardClass}>

        <div className="mb-5 flex items-center justify-between gap-3">

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Items Running Low
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              These items may need restocking.
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
            <AlertCircle size={20} />
          </div>

        </div>

        {lowStockItems.length > 0 ? (

          <div className="space-y-3">

            {lowStockItems.map((item) => {

              const minimum = Number(item.minimum_stock_level || 0)

              const current = Number(item.current_quantity || 0)

              const percentage =
                minimum > 0
                  ? Math.min((current / minimum) * 100, 100)
                  : 0

              return (

                <div
                  key={`${item.inventory_item_id}-${item.farm_id}`}
                  className="rounded-xl border border-gray-100 p-4 dark:border-gray-800"
                >

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {item.item_name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        {item.item_code}
                      </p>

                    </div>

                    <div className="flex items-center gap-6">

                      <div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Available
                        </p>

                        <p className="mt-1 text-sm font-bold text-red-600 dark:text-red-400">
                          {formatNumber(current)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Minimum level
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-200">
                          {formatNumber(minimum)}
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* STOCK LEVEL */}

                  <div className="mt-4">

                    <div className="mb-1.5 flex items-center justify-between text-[10px] text-gray-400">
                      <span>Stock level</span>

                      <span>
                        {Math.round(percentage)}% of minimum
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">

                      <div
                        className="h-full rounded-full bg-amber-500 transition-all"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />

                    </div>

                  </div>

                </div>

              )
            })}

          </div>

        ) : (

          <div className="flex min-h-[150px] flex-col items-center justify-center text-center">

            <CheckCircle2
              size={32}
              className="mb-3 text-green-500"
            />

            <p className="font-medium text-gray-800 dark:text-gray-200">
              No low-stock items
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              There are no tracked items below their minimum stock levels.
            </p>

          </div>

        )}

      </section>

      {/* FOOTER */}


    </div>
  )
}

export default FarmOwnerDashboard
