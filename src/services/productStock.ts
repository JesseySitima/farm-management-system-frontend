
import api from "./api";

// PRODUCT STOCK BALANCE
export interface ProductStockBalance {
  product_id: string;
  product_name: string;
  unit_of_measure: string;
  location_type: string;
  farm_id: string | null;
  farm_name: string | null;
  shop_id: string | null;
  shop_name: string | null;
  transfer_id: string | null;
  current_stock: number;
}

// PRODUCT STOCK MOVEMENT
export interface ProductStockMovement {
  id: string;
  product_id: string;
  location_type: string;
  farm_id: string | null;
  shop_id: string | null;
  transfer_id: string | null;
  movement_type: string;
  quantity_change: number;
  reference_type: string | null;
  reference_id: string | null;
  notes: string | null;
  created_at: string;

  product?: {
    id: string;
    name: string;
    product_code: string;
  };

  farm?: {
    id: string;
    name: string;
    farm_code: string;
  } | null;

  shop?: {
    id: string;
    name: string;
    shop_code: string;
  } | null;
}

// GET ALL PRODUCT STOCK BALANCES
export const getProductStockBalances = async (): Promise<
  ProductStockBalance[]
> => {
  const response = await api.get("/product-stock/balances");
  return response.data.data;
};

// GET PRODUCT STOCK FOR A FARM
export const getFarmProductStock = async (
  farmId: string
): Promise<ProductStockBalance[]> => {
  const response = await api.get(`/product-stock/farm/${farmId}`);
  return response.data.data;
};

// GET PRODUCT STOCK FOR A SHOP
export const getShopProductStock = async (
  shopId: string
): Promise<ProductStockBalance[]> => {
  const response = await api.get(`/product-stock/shop/${shopId}`);
  return response.data.data;
};

// GET PRODUCT STOCK IN TRANSIT
export const getProductStockInTransit = async (): Promise<
  ProductStockBalance[]
> => {
  const response = await api.get("/product-stock/in-transit");
  return response.data.data;
};

// GET PRODUCT STOCK MOVEMENT HISTORY
export const getProductStockMovements = async (): Promise<
  ProductStockMovement[]
> => {
  const response = await api.get("/product-stock/movements");
  return response.data.data;
};
