
import api from "./api";

export type ReportStatus = "submitted";

export type ReportPaymentMethod =
  | "cash"
  | "mobile_money"
  | "bank_transfer"
  | "card";

export type ExpensePaymentMethod = Exclude<
  ReportPaymentMethod,
  "card"
>;

export interface DailyReportItem {
  id?: string;
  report_id?: string;
  product_id: string;

  opening_quantity: number;
  received_quantity: number;
  pos_sold_quantity: number;
  manual_sold_quantity: number;
  prepaid_collected_quantity: number;
  expected_closing_quantity: number;

  actual_closing_quantity: number | null;
  stock_variance: number | null;
  notes: string | null;

  product?: {
    id: string;
    name: string;
    product_code: string;
    unit_of_measure: string;
  };
}

export interface DailyReportExpense {
  id?: string;
  report_id?: string;
  expense_description: string;
  amount: number;
  recipient_name: string | null;
  payment_method: ExpensePaymentMethod;
  notes: string | null;
  recorded_by?: string;
  created_at?: string;
}

export interface ShopDailyReport {
  id: string;
  shop_id: string;
  report_date: string;
  prepared_by: string;
  status: ReportStatus;

  total_pos_sales: number;
  total_manual_sales: number;
  total_sales: number;
  total_expenses: number;

  expected_cash: number;
  actual_cash_counted: number | null;
  cash_handed_over: number | null;
  cash_difference: number | null;

  mobile_money_received: number;
  bank_transfer_received: number;
  card_received: number;

  notes: string | null;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;

  shop?: {
    id: string;
    name: string;
    shop_code: string;
  };

  items?: DailyReportItem[];
  expenses?: DailyReportExpense[];
}

/**
 * Report preview
 * This data is calculated by the backend but is not saved
 * as a report until the user submits.
 */
export interface PreviewShopDailyReport {
  shop_id: string;
  report_date: string;

  total_pos_sales: number;
  total_manual_sales: number;
  total_sales: number;
  total_expenses: number;

  expected_cash: number;

  mobile_money_received: number;
  bank_transfer_received: number;
  card_received: number;

  total_products: number;
  items: DailyReportItem[];
}

/**
 * Expense entered locally before report submission.
 */
export interface CreateDailyExpenseData {
  expense_description: string;
  amount: number;
  recipient_name?: string | null;
  payment_method?: ExpensePaymentMethod;
  notes?: string | null;
}

/**
 * Physical closing stock entered locally before submission.
 */
export interface DailyReportStockCount {
  product_id: string;
  actual_closing_quantity: number;
  notes?: string | null;
}

/**
 * Complete report submission.
 * All report information is submitted in one request.
 */
export interface SubmitCompleteShopDailyReportData {
  shop_id: string;
  report_date?: string;

  items: DailyReportStockCount[];
  expenses: CreateDailyExpenseData[];

  actual_cash_counted: number;
  cash_handed_over?: number | null;
  notes?: string | null;
}

export interface DailyReportFilters {
  shop_id?: string;
  report_date?: string;
}

/**
 * Preview today's shop report.
 *
 * This does not create a draft or save anything to the database.
 */
export const previewShopDailyReport = async (
  shop_id: string,
  report_date?: string
): Promise<PreviewShopDailyReport> => {
  const response = await api.post("/shop-daily-reports/preview", {
    shop_id,
    report_date,
  });

  return response.data.data;
};

/**
 * Submit the complete daily report.
 *
 * Stock counts, expenses and cash reconciliation are
 * saved together in one backend operation.
 */
export const submitCompleteShopDailyReport = async (
  data: SubmitCompleteShopDailyReportData
) => {
  const response = await api.post(
    "/shop-daily-reports/submit",
    data
  );

  return response.data.data;
};

/**
 * Get submitted daily reports.
 * Draft reports are no longer part of the workflow.
 */
export const getShopDailyReports = async (
  filters?: DailyReportFilters
): Promise<ShopDailyReport[]> => {
  const response = await api.get("/shop-daily-reports", {
    params: filters,
  });

  return response.data.data;
};

/**
 * Get one previously submitted report with its
 * stock counts and expenses.
 */
export const getShopDailyReportById = async (
  reportId: string
): Promise<ShopDailyReport> => {
  const response = await api.get(
    `/shop-daily-reports/${reportId}`
  );

  return response.data.data;
};
