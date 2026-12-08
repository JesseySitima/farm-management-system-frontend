
import api from "./api";
import type { Employee } from "./employees";

export type EmployeeCashAdvanceCategory =
  | "cash_advance"
  | "farm_products"
  | "damaged_products"
  | "other";

export type EmployeeCashAdvancePaymentStatus =
  | "unpaid"
  | "partially_paid"
  | "paid";

export interface EmployeeCashAdvance {
  id: string;
  employee_id: string;
  amount: number;
  amount_paid: number;
  payment_status: EmployeeCashAdvancePaymentStatus;
  category: EmployeeCashAdvanceCategory;
  reason: string | null;
  advance_date: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;

  employees?: Pick<
    Employee,
    | "id"
    | "employee_number"
    | "first_name"
    | "last_name"
    | "department"
    | "job_title"
  > | null;
}

export interface CreateEmployeeCashAdvanceData {
  employee_id: string;
  amount: number;
  category: EmployeeCashAdvanceCategory;
  reason?: string | null;
  advance_date?: string;
}

export interface UpdateEmployeeCashAdvanceData {
  amount?: number;
  amount_paid?: number;
  category?: EmployeeCashAdvanceCategory;
  reason?: string | null;
  advance_date?: string;
}

export interface EmployeeCashAdvanceFilters {
  employee_id?: string;
  category?: EmployeeCashAdvanceCategory;
  payment_status?: EmployeeCashAdvancePaymentStatus;
}

export interface EmployeeCashAdvanceSummary {
  total_advances: number;
  total_paid: number;
  outstanding_balance: number;
  total_records: number;
  employees_with_advances: number;
  unpaid_records: number;
  partially_paid_records: number;
  paid_records: number;
  employee_totals: {
    employee_id: string;
    total_amount: number;
  }[];
}

export interface EmployeeCashAdvanceEmployeeSummary {
  employee_id: string;
  total_amount: number;
  total_paid: number;
  outstanding_balance: number;
  total_records: number;
  unpaid_records: number;
  partially_paid_records: number;
  paid_records: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// GET ALL EMPLOYEE CASH ADVANCES
export const getEmployeeCashAdvances = async (
  filters: EmployeeCashAdvanceFilters = {}
): Promise<EmployeeCashAdvance[]> => {
  const response = await api.get<ApiResponse<EmployeeCashAdvance[]>>(
    "/employee-cash-advances",
    {
      params: {
        ...(filters.employee_id
          ? { employee_id: filters.employee_id }
          : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.payment_status
          ? { payment_status: filters.payment_status }
          : {}),
      },
    }
  );

  return response.data.data;
};

// GET EMPLOYEE CASH ADVANCE SUMMARY
export const getEmployeeCashAdvanceSummary =
  async (): Promise<EmployeeCashAdvanceSummary> => {
    const response = await api.get<
      ApiResponse<EmployeeCashAdvanceSummary>
    >("/employee-cash-advances/summary");

    return response.data.data;
  };

// GET CASH ADVANCE SUMMARY FOR ONE EMPLOYEE
export const getEmployeeCashAdvanceSummaryByEmployeeId = async (
  employeeId: string
): Promise<EmployeeCashAdvanceEmployeeSummary> => {
  const response = await api.get<
    ApiResponse<EmployeeCashAdvanceEmployeeSummary>
  >(`/employee-cash-advances/employee/${employeeId}/summary`);

  return response.data.data;
};

// GET SINGLE EMPLOYEE CASH ADVANCE
export const getEmployeeCashAdvanceById = async (
  id: string
): Promise<EmployeeCashAdvance> => {
  const response = await api.get<ApiResponse<EmployeeCashAdvance>>(
    `/employee-cash-advances/${id}`
  );

  return response.data.data;
};

// CREATE EMPLOYEE CASH ADVANCE
export const createEmployeeCashAdvance = async (
  advanceData: CreateEmployeeCashAdvanceData
): Promise<EmployeeCashAdvance> => {
  const response = await api.post<ApiResponse<EmployeeCashAdvance>>(
    "/employee-cash-advances",
    advanceData
  );

  return response.data.data;
};

// UPDATE EMPLOYEE CASH ADVANCE
export const updateEmployeeCashAdvance = async (
  id: string,
  advanceData: UpdateEmployeeCashAdvanceData
): Promise<EmployeeCashAdvance> => {
  const response = await api.put<ApiResponse<EmployeeCashAdvance>>(
    `/employee-cash-advances/${id}`,
    advanceData
  );

  return response.data.data;
};

// DELETE EMPLOYEE CASH ADVANCE
export const deleteEmployeeCashAdvance = async (
  id: string
): Promise<void> => {
  await api.delete(`/employee-cash-advances/${id}`);
};
