
import api from "./api";

export interface Shop {
  id: string;
  name: string;
    shop_code?: string | null;
  description?: string | null;
  location: string;
  district?: string | null;
  region?: string | null;
  contact_person?: string | null;
  phone?: string | null;
  email?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateShopData {
  name: string;
  description?: string;
  location: string;
  district?: string;
  region?: string;
  contact_person?: string;
  phone?: string;
  email?: string;
}

export type UpdateShopData = Partial<CreateShopData>;

export const getShops = async (): Promise<Shop[]> => {
  const response = await api.get("/shops");
  return response.data.data;
};

export const getShopById = async (id: string): Promise<Shop> => {
  const response = await api.get(`/shops/${id}`);
  return response.data.data;
};

export const createShop = async (
  shopData: CreateShopData
): Promise<Shop> => {
  const response = await api.post("/shops", shopData);
  return response.data.data;
};

export const updateShop = async (
  id: string,
  shopData: UpdateShopData
): Promise<Shop> => {
  const response = await api.put(`/shops/${id}`, shopData);
  return response.data.data;
};

export const deactivateShop = async (id: string): Promise<Shop> => {
  const response = await api.patch(`/shops/${id}/deactivate`);
  return response.data.data;
};
