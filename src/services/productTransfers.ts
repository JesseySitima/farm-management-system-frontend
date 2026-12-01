
import api from "./api";

// TRANSFER PRODUCT
export interface TransferProduct {
  id: string;
  name: string;
  product_code: string;
  unit_of_measure: string;
}

// TRANSFER ITEM
export interface ProductTransferItem {
  id: string;
  transfer_id: string;
  product_id: string;
  quantity_dispatched: number;
  quantity_received: number | null;
  discrepancy_quantity: number | null;
  notes: string | null;
  created_at: string;
  product?: TransferProduct;
}

// FARM
export interface TransferFarm {
  id: string;
  name: string;
  farm_code: string;
}

// SHOP
export interface TransferShop {
  id: string;
  name: string;
  shop_code: string;
}

// PRODUCT TRANSFER
export interface ProductTransfer {
  id: string;
  transfer_code: string;
  farm_id: string;
  shop_id: string;
  status: string;
  notes: string | null;
  created_by: string;
  dispatched_by: string | null;
  received_by: string | null;
  created_at: string;
  dispatched_at: string | null;
  received_at: string | null;
  updated_at: string;

  farm?: TransferFarm;
  shop?: TransferShop;
  items: ProductTransferItem[];
}

// CREATE TRANSFER ITEM
export interface CreateProductTransferItem {
  product_id: string;
  quantity_dispatched: number;
  notes?: string;
}

// CREATE TRANSFER
export interface CreateProductTransferData {
  farm_id: string;
  shop_id: string;
  notes?: string;
  items: CreateProductTransferItem[];
}

// RECEIVE TRANSFER ITEM
export interface ReceiveProductTransferItem {
  product_id: string;
  quantity_received: number;
}

// GET ALL TRANSFERS
export const getProductTransfers = async (): Promise<ProductTransfer[]> => {
  const response = await api.get("/product-transfers");
  return response.data.data;
};

// GET TRANSFER BY ID
export const getProductTransferById = async (
  id: string
): Promise<ProductTransfer> => {
  const response = await api.get(`/product-transfers/${id}`);
  return response.data.data;
};

// CREATE TRANSFER
export const createProductTransfer = async (
  data: CreateProductTransferData
): Promise<ProductTransfer> => {
  const response = await api.post("/product-transfers", data);
  return response.data.data;
};

// DISPATCH TRANSFER
export const dispatchProductTransfer = async (
  transferId: string
): Promise<ProductTransfer> => {
  const response = await api.post(
    `/product-transfers/${transferId}/dispatch`
  );
  return response.data.data;
};

// RECEIVE TRANSFER
export const receiveProductTransfer = async (
  transferId: string,
  items: ReceiveProductTransferItem[]
): Promise<ProductTransfer> => {
  const response = await api.post(
    `/product-transfers/${transferId}/receive`,
    { items }
  );
  return response.data.data;
};
