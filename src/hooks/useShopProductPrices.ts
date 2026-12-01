
import { useCallback, useEffect, useState } from "react";
import {
  getPricesByShop,
  setShopProductPrice,
  type ShopProductPrice,
  type SetShopProductPriceData,
} from "../services/shopProductPrices";

export const useShopProductPrices = (shopId: string) => {
  const [prices, setPrices] = useState<ShopProductPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getPricesByShop(shopId);
      setPrices(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to retrieve shop product prices"
      );
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  const savePrice = async (data: SetShopProductPriceData) => {
    try {
      const savedPrice = await setShopProductPrice(data);
      await fetchPrices();
      return savedPrice;
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to save product price"
      );
    }
  };

  useEffect(() => {
    if (shopId) {
      fetchPrices();
    }
  }, [shopId, fetchPrices]);

  return {
    prices,
    loading,
    error,
    fetchPrices,
    savePrice,
  };
};
