
import api from "./api";

export interface ProductSellingUnit {
  id: string;
  product_id: string;
  unit_name: string;
  conversion_factor: number;
  is_default: boolean;
  is_active?: boolean;
}

export interface ShopProductPrice {
  id: string;
  shop_id: string;
  product_id: string;
  selling_unit_id: string;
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

  selling_unit: {
    id: string;
    unit_name: string;
    conversion_factor: number;
    is_default: boolean;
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
  selling_unit_id: string;
  selling_price: number;
}

// GET PRODUCT PRICES FOR A SHOP
export const getPricesByShop = async (
  shopId: string,
): Promise<ShopProductPrice[]> => {
  const response = await api.get(
    `/shop-product-prices/shop/${shopId}`,
  );

  return response.data.data;
};

// GET SELLING UNITS FOR A PRODUCT
export const getSellingUnitsByProduct = async (
  productId: string,
): Promise<ProductSellingUnit[]> => {
  const response = await api.get(
    `/shop-product-prices/product/${productId}/selling-units`,
  );

  return response.data.data;
};

// CREATE OR UPDATE A SHOP PRODUCT PRICE
export const setShopProductPrice = async (
  data: SetShopProductPriceData,
): Promise<ShopProductPrice> => {
  const response = await api.put(
    "/shop-product-prices",
    data,
  );

  return response.data.data;
};
