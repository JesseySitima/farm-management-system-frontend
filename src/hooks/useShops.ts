
import { useCallback, useEffect, useState } from "react";
import {
  getShops,
  createShop,
  updateShop,
  deactivateShop,
  type Shop,
  type CreateShopData,
  type UpdateShopData,
} from "../services/shops";

export const useShops = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShops = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getShops();
      setShops(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch shops"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const addShop = async (data: CreateShopData) => {
    try {
      const newShop = await createShop(data);
      await fetchShops();
      return newShop;
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to create shop"
      );
    }
  };

  const editShop = async (id: string, data: UpdateShopData) => {
    try {
      const updatedShop = await updateShop(id, data);
      await fetchShops();
      return updatedShop;
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to update shop"
      );
    }
  };

  const disableShop = async (id: string) => {
    try {
      const updatedShop = await deactivateShop(id);
      await fetchShops();
      return updatedShop;
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to deactivate shop"
      );
    }
  };

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  return {
    shops,
    loading,
    error,
    fetchShops,
    addShop,
    editShop,
    disableShop,
  };
};
