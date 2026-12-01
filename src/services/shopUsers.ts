
import api from "./api";

export interface ShopUser {
  id: string;
  shop_id: string;
  user_id: string;
  assigned_by?: string | null;
  assigned_at: string;

  shop?: {
    id: string;
    name: string;
    shop_code?: string;
    location?: string;
    is_active?: boolean;
  };

  user?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    is_active?: boolean;
  };
}

export interface AssignShopUserData {
  shop_id: string;
  user_id: string;
}

// GET ALL SHOP ASSIGNMENTS
export const getShopUsers = async (): Promise<ShopUser[]> => {
  const response = await api.get("/shop-users");
  return response.data.data;
};

// GET USERS ASSIGNED TO A SHOP
export const getUsersByShop = async (
  shopId: string
): Promise<ShopUser[]> => {
  const response = await api.get(`/shop-users/shop/${shopId}`);
  return response.data.data;
};

// GET SHOP ASSIGNED TO A USER
export const getShopByUser = async (
  userId: string
): Promise<ShopUser | null> => {
  const response = await api.get(`/shop-users/user/${userId}`);
  return response.data.data;
};

// ASSIGN USER TO SHOP
export const assignShopUser = async (
  data: AssignShopUserData
): Promise<ShopUser> => {
  const response = await api.post("/shop-users", data);
  return response.data.data;
};

// REMOVE USER FROM SHOP
export const removeShopUser = async (id: string): Promise<void> => {
  await api.delete(`/shop-users/${id}`);
};
