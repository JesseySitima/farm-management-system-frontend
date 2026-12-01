import api from "./api";

export interface ShopProductPrice {
  id: string;
  shop_id: string;
  product_id: string;
  selling_price: number;
  created_at: string;
  updated_at: string;
  product: {
    id: string;
    name: string;
    product_code?: string;
    description?: string | null;
    unit_of_measure?: string;
  };
  shop?: {
    id: string;
    name: string;
    shop_code?: string;
  };
}

export interface SetShopProductPriceData {
  shop_id: string;
  product_id: string;
  selling_price: number;
}

export const getPricesByShop = async (
  shopId: string,
): Promise<ShopProductPrice[]> => {
  const response = await api.get(`/shop-product-prices/shop/${shopId}`);

  return response.data.data;
};

export const setShopProductPrice = async (
  data: SetShopProductPriceData,
): Promise<ShopProductPrice> => {
  const response = await api.put("/shop-product-prices", data);

  return response.data.data;
};
