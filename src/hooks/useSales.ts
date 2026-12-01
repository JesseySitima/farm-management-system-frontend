
import { useCallback, useState } from "react";
import {
  createSale,
  getSales,
  type CreateSaleData,
  type Sale,
} from "../services/sales";

export const useSales = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSales = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getSales();
      setSales(data);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to load sales";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addSale = async (data: CreateSaleData) => {
    try {
      setSubmitting(true);
      setError(null);

      const sale = await createSale(data);

      setSales((current) => [sale, ...current]);

      return sale;
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to complete sale";

      setError(message);
      throw new Error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    sales,
    loading,
    submitting,
    error,
    fetchSales,
    addSale,
  };
};
