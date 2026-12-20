
import api from "./api";

export type ServicePaymentMethod =
  | "cash"
  | "mobile_money"
  | "bank_transfer"
  | "card";

export type ServicePaymentStatus =
  | "unpaid"
  | "partial"
  | "paid";

export type ServiceSaleStatus =
  | "pending"
  | "completed"
  | "cancelled";

export interface ServiceSaleItemInput {
  service_id: string;
  quantity: number;
  unit_price: number;
  notes?: string | null;
}

export interface CreateServiceSaleData {
  farm_id: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  discount_amount?: number;
  notes?: string | null;
  items: ServiceSaleItemInput[];
}

export interface ServiceSaleItem {
  id: string;
  service_sale_id: string;
  service_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  notes: string | null;
  services?: {
    id: string;
    service_code: string;
    name: string;
    pricing_type: string;
  };
}

export interface ServiceSalePayment {
  id: string;
  service_sale_id: string;
  amount: number;
  payment_method: ServicePaymentMethod;
  payment_reference: string | null;
  received_by: string;
  paid_at: string;
  notes: string | null;
  users?: {
    id: string;
    first_name: string;
    last_name: string;
  };
}

export interface ServiceSale {
  id: string;
  service_sale_code: string;
  farm_id: string;
  sold_by: string;
  customer_name: string | null;
  customer_phone: string | null;
  sale_date: string;
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  payment_status: ServicePaymentStatus;
  status: ServiceSaleStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;

  farms?: {
    id: string;
    name: string;
    farm_code: string;
  };

  users?: {
    id: string;
    first_name: string;
    last_name: string;
  };

  service_sale_items?: ServiceSaleItem[];
  service_sale_payments?: ServiceSalePayment[];
}

export interface CreateServicePaymentData {
  service_sale_id: string;
  amount: number;
  payment_method: ServicePaymentMethod;
  payment_reference?: string | null;
  notes?: string | null;
}

export interface ServiceSaleFilters {
  farm_id?: string;
  status?: ServiceSaleStatus;
  payment_status?: ServicePaymentStatus;
  start_date?: string;
  end_date?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// GET ALL SERVICE SALES
export const getServiceSales = async (
  filters: ServiceSaleFilters = {}
): Promise<ServiceSale[]> => {
  const response = await api.get<ApiResponse<ServiceSale[]>>(
    "/service-sales",
    { params: filters }
  );

  return response.data.data;
};

// GET SERVICE SALE BY ID
export const getServiceSaleById = async (
  id: string
): Promise<ServiceSale> => {
  const response = await api.get<ApiResponse<ServiceSale>>(
    `/service-sales/${id}`
  );

  return response.data.data;
};

// CREATE SERVICE SALE
export const createServiceSale = async (
  data: CreateServiceSaleData
): Promise<ServiceSale> => {
  const response = await api.post<ApiResponse<ServiceSale>>(
    "/service-sales",
    data
  );

  return response.data.data;
};

// CANCEL SERVICE SALE
export const cancelServiceSale = async (
  id: string
): Promise<ServiceSale> => {
  const response = await api.patch<ApiResponse<ServiceSale>>(
    `/service-sales/${id}/cancel`
  );

  return response.data.data;
};

// RECORD SERVICE PAYMENT
export const recordServicePayment = async (
  data: CreateServicePaymentData
): Promise<ServiceSalePayment> => {
  const response = await api.post<ApiResponse<ServiceSalePayment>>(
    "/service-sale-payments",
    data
  );

  return response.data.data;
};

// GET PAYMENTS FOR A SERVICE SALE
export const getServiceSalePayments = async (
  serviceSaleId: string
): Promise<ServiceSalePayment[]> => {
  const response = await api.get<ApiResponse<ServiceSalePayment[]>>(
    `/service-sale-payments/sale/${serviceSaleId}`
  );

  return response.data.data;
};

// GET PAYMENT BY ID
export const getServicePaymentById = async (
  id: string
): Promise<ServiceSalePayment> => {
  const response = await api.get<ApiResponse<ServiceSalePayment>>(
    `/service-sale-payments/${id}`
  );

  return response.data.data;
};
