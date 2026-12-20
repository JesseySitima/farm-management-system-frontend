
import { useCallback, useEffect, useState } from "react";

import {
  getServiceSales,
  getServiceSaleById,
  createServiceSale,
  cancelServiceSale,
  recordServicePayment,
  getServiceSalePayments,
  type ServiceSale,
  type ServiceSaleFilters,
  type CreateServiceSaleData,
  type CreateServicePaymentData,
  type ServiceSalePayment,
} from "../services/serviceSales";

// Keep the default filters reference stable between renders.
const EMPTY_FILTERS: ServiceSaleFilters = {};

export const useServiceSales = (
  initialFilters: ServiceSaleFilters = EMPTY_FILTERS
) => {
  const [sales, setSales] = useState<ServiceSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSales = useCallback(
    async (filters?: ServiceSaleFilters) => {
      try {
        setLoading(true);
        setError(null);

        const data = await getServiceSales(
          filters ?? initialFilters
        );

        setSales(data);
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch service sales.";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [initialFilters]
  );

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const addSale = async (data: CreateServiceSaleData) => {
    const result = await createServiceSale(data);
    await fetchSales();
    return result;
  };

  const getSaleDetails = async (id: string) => {
    return await getServiceSaleById(id);
  };

  const cancelSale = async (id: string) => {
    const result = await cancelServiceSale(id);
    await fetchSales();
    return result;
  };

  const addPayment = async (data: CreateServicePaymentData) => {
    const result = await recordServicePayment(data);
    await fetchSales();
    return result;
  };

  const getSalePayments = async (
    serviceSaleId: string
  ): Promise<ServiceSalePayment[]> => {
    return await getServiceSalePayments(serviceSaleId);
  };

  return {
    sales,
    loading,
    error,
    fetchSales,
    addSale,
    getSaleDetails,
    cancelSale,
    addPayment,
    getSalePayments,
  };
};
