
import api from "./api";
import type { ProductStockBalance } from "./productStock";

export interface ShopAssistantDashboard {
  shop: {
    id: string;
    name: string;
    shop_code: string;
  };

  summary: {
    today_revenue: number;
    today_transactions: number;
    available_products: number;
  };

  stock: ProductStockBalance[];

  recent_sales: {
  id: string;
  sale_date: string;
  total_amount: number;
  payment_method: "cash" | "mobile_money" | "bank_transfer" | "card";
  seller: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
}[];
}

interface DashboardResponse {
  success: boolean;
  message?: string;
  data: ShopAssistantDashboard;
}

export const getShopAssistantDashboard =
  async (): Promise<ShopAssistantDashboard> => {
    const response = await api.get<DashboardResponse>(
      "/shop-assistant/dashboard"
    );

    return response.data.data;
  };
