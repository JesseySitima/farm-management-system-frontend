
import api from "./api";

export type ServicePricingType =
  | "fixed"
  | "per_unit"
  | "per_batch"
  | "both"
  | "custom";

export interface Service {
  id: string;
  category_id: string | null;
  service_code: string;
  name: string;
  description: string | null;
  pricing_type: ServicePricingType;
  default_price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateServiceData {
  category_id?: string | null;
  service_code: string;
  name: string;
  description?: string | null;
  pricing_type: ServicePricingType;
  default_price?: number;
}

export type UpdateServiceData = Partial<CreateServiceData> & {
  is_active?: boolean;
};

interface ServiceResponse {
  success: boolean;
  message?: string;
  data: Service;
}

interface ServicesResponse {
  success: boolean;
  message?: string;
  data: Service[];
}

// GET ALL SERVICES
export const getServices = async (
  includeInactive = false,
  categoryId?: string
): Promise<Service[]> => {
  const params: Record<string, string> = {};

  if (includeInactive) {
    params.include_inactive = "true";
  }

  if (categoryId) {
    params.category_id = categoryId;
  }

  const response = await api.get<ServicesResponse>("/services", {
    params,
  });

  return response.data.data;
};

// GET SERVICE BY ID
export const getServiceById = async (
  id: string
): Promise<Service> => {
  const response = await api.get<ServiceResponse>(
    `/services/${id}`
  );

  return response.data.data;
};

// CREATE SERVICE
export const createService = async (
  data: CreateServiceData
): Promise<Service> => {
  const response = await api.post<ServiceResponse>(
    "/services",
    data
  );

  return response.data.data;
};

// UPDATE SERVICE
export const updateService = async (
  id: string,
  data: UpdateServiceData
): Promise<Service> => {
  const response = await api.patch<ServiceResponse>(
    `/services/${id}`,
    data
  );

  return response.data.data;
};

// DEACTIVATE SERVICE
export const deactivateService = async (
  id: string
): Promise<Service> => {
  const response = await api.patch<ServiceResponse>(
    `/services/${id}/deactivate`
  );

  return response.data.data;
};

// REACTIVATE SERVICE
export const reactivateService = async (
  id: string
): Promise<Service> => {
  const response = await api.patch<ServiceResponse>(
    `/services/${id}/reactivate`
  );

  return response.data.data;
};
