
import api from "./api";

// ==========================================
// TYPES
// ==========================================

export type EmploymentType =
  | "permanent"
  | "contract"
  | "casual"
  | "temporary";

export type EmploymentStatus =
  | "active"
  | "on_leave"
  | "suspended"
  | "terminated";

export type EmployeeStatusFilter = EmploymentStatus | "all";

export interface EmployeeFarmAssignment {
  id: string;
  farm_id: string;
  farms: {
    id: string;
    name: string;
    farm_code: string;
  } | null;
}

export interface EmployeeShopAssignment {
  id: string;
  shop_id: string;
  shops: {
    id: string;
    name: string;
    shop_code: string;
  } | null;
}

export interface Employee {
  id: string;
  employee_number: string;
  first_name: string;
  last_name: string;
  gender: string | null;
  date_of_birth: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  national_id: string | null;
  department: string | null;
  job_title: string | null;
  employment_type: EmploymentType;
  employment_status: EmploymentStatus;
  hire_date: string;
  termination_date: string | null;
  basic_salary: number | null;
  salary_currency: string;
  user_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  employee_farms?: EmployeeFarmAssignment[];
  employee_shops?: EmployeeShopAssignment[];
}

// ==========================================
// CREATE EMPLOYEE DATA
// ==========================================

export interface CreateEmployeeData {
  first_name: string;
  last_name: string;
  gender?: string | null;
  date_of_birth?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  national_id?: string | null;
  department?: string | null;
  job_title?: string | null;
  employment_type?: EmploymentType;
  employment_status?: EmploymentStatus;
  hire_date: string;
  termination_date?: string | null;
  basic_salary?: number | null;
  salary_currency?: string;
  notes?: string | null;

  // Automatically create a login account.
  create_user?: boolean;

  // Selected system role for the new login account.
  role_id?: string;
}

// ==========================================
// UPDATE EMPLOYEE DATA
// ==========================================

export type UpdateEmployeeData = Partial<CreateEmployeeData> & {
  // Link an existing system account or unlink it.
  user_id?: string | null;
};

// ==========================================
// CREATED USER ACCOUNT
// ==========================================

export interface CreatedEmployeeUserAccount {
  id: string;
  email: string;
  role_id: string;
  role_name: string;
  temporary_password: string;
  must_change_password: boolean;
}

export interface CreateEmployeeResponse {
  employee: Employee;
  user_account: CreatedEmployeeUserAccount | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ==========================================
// GET EMPLOYEES
// ==========================================

export const getEmployees = async (
  status: EmployeeStatusFilter = "all",
  search?: string
): Promise<Employee[]> => {
  const response = await api.get<ApiResponse<Employee[]>>(
    "/employees",
    {
      params: {
        status,
        ...(search?.trim() ? { search: search.trim() } : {}),
      },
    }
  );

  return response.data.data;
};

// ==========================================
// GET ACTIVE EMPLOYEES FOR DROPDOWNS
// ==========================================

export const getActiveEmployees = async (): Promise<Employee[]> => {
  return getEmployees("active");
};

// ==========================================
// GET EMPLOYEE BY ID
// ==========================================

export const getEmployeeById = async (
  id: string
): Promise<Employee> => {
  const response = await api.get<ApiResponse<Employee>>(
    `/employees/${id}`
  );

  return response.data.data;
};

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const createEmployee = async (
  employeeData: CreateEmployeeData
): Promise<CreateEmployeeResponse> => {
  const response = await api.post<{
    success: boolean;
    message: string;
    data: Employee;
    user_account: CreatedEmployeeUserAccount | null;
  }>("/employees", employeeData);

  return {
    employee: response.data.data,
    user_account: response.data.user_account ?? null,
  };
};

// ==========================================
// UPDATE EMPLOYEE
// ==========================================

export const updateEmployee = async (
  id: string,
  employeeData: UpdateEmployeeData
): Promise<Employee> => {
  const response = await api.put<ApiResponse<Employee>>(
    `/employees/${id}`,
    employeeData
  );

  return response.data.data;
};

// ==========================================
// ASSIGN EMPLOYEE TO FARM
// ==========================================

export const assignEmployeeToFarm = async (
  employeeId: string,
  farmId: string,
  assignedBy?: string
): Promise<EmployeeFarmAssignment> => {
  const response = await api.post<ApiResponse<EmployeeFarmAssignment>>(
    `/employees/${employeeId}/farms`,
    {
      farm_id: farmId,
      ...(assignedBy ? { assigned_by: assignedBy } : {}),
    }
  );

  return response.data.data;
};

// ==========================================
// REMOVE EMPLOYEE FROM FARM
// ==========================================

export const removeEmployeeFromFarm = async (
  employeeId: string,
  farmId: string
): Promise<void> => {
  await api.delete(`/employees/${employeeId}/farms/${farmId}`);
};

// ==========================================
// ASSIGN EMPLOYEE TO SHOP
// ==========================================

export const assignEmployeeToShop = async (
  employeeId: string,
  shopId: string,
  assignedBy?: string
): Promise<EmployeeShopAssignment> => {
  const response = await api.post<ApiResponse<EmployeeShopAssignment>>(
    `/employees/${employeeId}/shops`,
    {
      shop_id: shopId,
      ...(assignedBy ? { assigned_by: assignedBy } : {}),
    }
  );

  return response.data.data;
};

// ==========================================
// REMOVE EMPLOYEE FROM SHOP
// ==========================================

export const removeEmployeeFromShop = async (
  employeeId: string,
  shopId: string
): Promise<void> => {
  await api.delete(`/employees/${employeeId}/shops/${shopId}`);
};
