
import { useCallback, useEffect, useState } from "react";

import {
  getProductStockBalances,
  getProductStockMovements,
  type ProductStockBalance,
  type ProductStockMovement,
} from "../services/productStock";

export const useProductStock = () => {
  const [balances, setBalances] = useState<ProductStockBalance[]>([]);
  const [movements, setMovements] = useState<ProductStockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStock = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [balanceData, movementData] = await Promise.all([
        getProductStockBalances(),
        getProductStockMovements(),
      ]);

      setBalances(balanceData);
      setMovements(movementData);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to retrieve product stock"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  const farmStock = balances.filter(
    (item) => item.location_type === "farm"
  );

  const shopStock = balances.filter(
    (item) => item.location_type === "shop"
  );

  const transitStock = balances.filter(
    (item) => item.location_type === "transit"
  );

  const totalStock = balances.reduce(
    (total, item) => total + Number(item.current_stock || 0),
    0
  );

  return {
    balances,
    farmStock,
    shopStock,
    transitStock,
    movements,
    totalStock,
    loading,
    error,
    fetchStock,
  };
};
