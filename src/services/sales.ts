
import api from "./api";

export type PaymentMethod =
  | "cash"
  | "mobile_money"
  | "bank_transfer"
  | "card";

export interface CreateSaleItem {
  product_id: string;
  selling_unit_id: string;
  quantity: number;
}

export interface CreateSaleData {
  shop_id: string;
  items: CreateSaleItem[];
  payment_method: PaymentMethod;
  discount_amount?: number;
  notes?: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: {
    id: string;
    name: string;
    product_code: string;
    unit_of_measure: string;
  };
}

export interface Sale {
  id: string;
  sale_code: string;
  shop_id: string;
  sold_by: string;
  sale_date: string;
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  payment_method: PaymentMethod;
  notes: string | null;
  shop?: {
    id: string;
    name: string;
    shop_code: string;
  };
  seller?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  items: SaleItem[];
}

export const createSale = async (
  data: CreateSaleData
): Promise<Sale> => {
  const response = await api.post("/sales", data);
  return response.data.data;
};

export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get("/sales");
  return response.data.data;
};

export const getSaleById = async (
  saleId: string
): Promise<Sale> => {
  const response = await api.get(`/sales/${saleId}`);
  return response.data.data;
};
