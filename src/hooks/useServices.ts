
import { useCallback, useEffect, useState } from "react";
import {
  getServices,
  createService,
  updateService,
  deactivateService,
  reactivateService,
  type Service,
  type CreateServiceData,
  type UpdateServiceData,
} from "../services/services";

export const useServices = (
  includeInactive = true,
  categoryId?: string
) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getServices(includeInactive, categoryId);
      setServices(data);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to fetch services.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [includeInactive, categoryId]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const addService = async (data: CreateServiceData) => {
    const result = await createService(data);
    await fetchServices();
    return result;
  };

  const editService = async (
    id: string,
    data: UpdateServiceData
  ) => {
    const result = await updateService(id, data);
    await fetchServices();
    return result;
  };

  const deactivate = async (id: string) => {
    const result = await deactivateService(id);
    await fetchServices();
    return result;
  };

  const reactivate = async (id: string) => {
    const result = await reactivateService(id);
    await fetchServices();
    return result;
  };

  return {
    services,
    loading,
    error,
    fetchServices,
    addService,
    editService,
    deactivateService: deactivate,
    reactivateService: reactivate,
  };
};
