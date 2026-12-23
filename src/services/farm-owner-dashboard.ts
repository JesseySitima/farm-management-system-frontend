
import api from './api'

// ==============================
// API RESPONSE
// ==============================

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

// ==============================
// DASHBOARD OVERVIEW
// ==============================

export interface DashboardOverview {
  total_farms: number
  active_farms: number
  total_users: number
  active_users: number
  total_shops: number
  active_shops: number
  total_livestock: number
  individual_animals: number
  flock_animals: number
  total_flocks: number
  total_suppliers: number
  total_inventory_items: number
  total_products: number
  total_vaccination_records: number
  total_animals_vaccinated: number
}

// ==============================
// FINANCIAL DATA
// ==============================

export interface FinancialPerformance {
  month: string
  income: number
  expenses: number | null
}

export interface FinancialSummary {
  today_sales: number
  monthly_sales: number
  total_sales: number
  today_revenue: number
  monthly_revenue: number
  total_revenue: number
  total_inventory_purchases: number
  expenses: number | null
  farm_balance: number | null
  income_description: string
  expense_description: string
}

// ==============================
// LIVESTOCK
// ==============================

export interface LivestockDistribution {
  species: string
  quantity: number
}

// ==============================
// ANIMAL HEALTH
// ==============================

export interface AnimalHealthSummary {
  vaccination_records: number
  animals_vaccinated: number
  vaccination_records_this_year: number
  animals_vaccinated_this_year: number
  health_status_tracking_available: boolean
  message: string
}

// ==============================
// WORKFORCE
// ==============================

export interface WorkforceSummary {
  total_users: number
  active_users: number
  inactive_users: number
  by_role: Record<string, number>
}

// ==============================
// INVENTORY
// ==============================

export interface LowStockItem {
  inventory_item_id: string
  item_code: string
  item_name: string
  farm_id: string
  current_quantity: number
  minimum_stock_level: number
}

export interface InventorySummary {
  low_stock_items: LowStockItem[]
  low_stock_count: number
  total_inventory_balances: number
}

// ==============================
// COLLECTIONS
// ==============================

export interface ProductCollectionChartProduct {
  product_id: string
  product_name: string
  product_code: string | null
  unit_of_measure: string
  data_key: string
  today_quantity: number
  weekly_quantity: number
}

export interface DailyCollectionChartRow {
  date: string
  day: string
  [key: string]: string | number
}

export interface CollectionSummary {
  total_collections: number
  total_quantity: number
  rejected_quantity: number
  accepted_quantity: number

  // Today's collection figures
  today_collections: number
  today_accepted_quantity: number
  today_by_product: ProductCollectionChartProduct[]

  // Weekly collection chart data
  daily_collections: DailyCollectionChartRow[]
  collection_products: ProductCollectionChartProduct[]
}

// ==============================
// TRANSFERS
// ==============================

export interface TransferSummary {
  total: number
  draft: number
  dispatched: number
  received: number
  cancelled: number
}

// ==============================
// SALES
// ==============================

export interface ShopSalesSummary {
  shop_id: string
  shop_name: string
  location: string | null
  is_active: boolean
  total_sales: number
  total_revenue: number
  today_sales: number
  today_revenue: number
  monthly_sales: number
  monthly_revenue: number
}

export interface WeeklyShopSeries {
  shop_id: string
  shop_name: string
  data_key: string
}

export interface DailyShopSalesRow {
  date: string
  day: string
  [key: string]: string | number
}

export interface WeeklyShopSales {
  shops: WeeklyShopSeries[]
  daily_sales: DailyShopSalesRow[]
}

export interface SalesSummary {
  total_sales: number
  today_sales: number
  monthly_sales: number
  today_revenue: number
  monthly_revenue: number
  total_revenue: number
  sales_by_shop: ShopSalesSummary[]

  // Weekly sales comparison by shop
  weekly_sales_by_shop: WeeklyShopSales
}

// ==============================
// RECENT ACTIVITIES
// ==============================

export interface RecentActivity {
  id: string
  type: string
  title: string
  description: string
  date: string
  farm_id: string | null
  farm_name: string | null
  amount?: number
}

// ==============================
// DATA AVAILABILITY
// ==============================

export interface DashboardDataAvailability {
  financial_expenses: boolean
  animal_health_status: boolean
  livestock_valuation: boolean
  workforce_tasks: boolean
  workforce_leave: boolean
}

// ==============================
// FARM OWNER DASHBOARD
// ==============================

export interface FarmOwnerDashboard {
  overview: DashboardOverview
  financial_performance: FinancialPerformance[]
  financial_summary: FinancialSummary
  livestock_distribution: LivestockDistribution[]
  animal_health: AnimalHealthSummary
  workforce: WorkforceSummary
  inventory: InventorySummary
  collections: CollectionSummary
  transfers: TransferSummary
  sales: SalesSummary
  recent_activities: RecentActivity[]
  data_availability: DashboardDataAvailability
}

// ==============================
// FARM OPERATIONAL STATISTICS
// ==============================

export interface FarmDetails {
  id: string
  name: string
  farm_code: string
  location: string
  district: string | null
  region: string | null
  size: number | null
  size_unit: string | null
  is_active: boolean
}

export interface FarmLivestockStats {
  total_animals: number
  individual_animals: number
  flock_animals: number
  by_species: Record<string, number>
  individual_by_species: Record<string, number>
  flock_animals_by_species: Record<string, number>
}

export interface FarmFlockStats {
  total_flocks: number
  total_animals: number
}

export interface FarmOperationalStats {
  farm: FarmDetails
  livestock: FarmLivestockStats
  flocks: FarmFlockStats
  total_livestock_records: number
}

// ==============================
// GET FARM OWNER DASHBOARD
// ==============================

export const getFarmOwnerDashboard = async (): Promise<FarmOwnerDashboard> => {
  const response = await api.get<ApiResponse<FarmOwnerDashboard>>(
    '/farm-owner-dashboard/summary'
  )

  return response.data.data
}

// ==============================
// GET FARM OPERATIONAL STATS
// ==============================

export const getFarmOperationalStats = async (): Promise<FarmOperationalStats[]> => {
  const response = await api.get<ApiResponse<FarmOperationalStats[]>>(
    '/farm-owner-dashboard/farms'
  )

  return response.data.data
}
