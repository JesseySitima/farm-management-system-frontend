
import api from './api'

export interface ServiceCategory {
  id: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateServiceCategoryData {
  name: string
  description?: string
}

export type UpdateServiceCategoryData =
  Partial<CreateServiceCategoryData> & {
    is_active?: boolean
  }

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

// GET ALL SERVICE CATEGORIES
export const getServiceCategories = async (
  includeInactive = false
): Promise<ServiceCategory[]> => {
  const response = await api.get<ApiResponse<ServiceCategory[]>>(
    '/service-categories',
    {
      params: includeInactive
        ? { include_inactive: true }
        : undefined,
    }
  )

  return response.data.data
}

// GET SERVICE CATEGORY BY ID
export const getServiceCategoryById = async (
  id: string
): Promise<ServiceCategory> => {
  const response = await api.get<ApiResponse<ServiceCategory>>(
    `/service-categories/${id}`
  )

  return response.data.data
}

// CREATE SERVICE CATEGORY
export const createServiceCategory = async (
  categoryData: CreateServiceCategoryData
): Promise<ServiceCategory> => {
  const response = await api.post<ApiResponse<ServiceCategory>>(
    '/service-categories',
    categoryData
  )

  return response.data.data
}

// UPDATE SERVICE CATEGORY
export const updateServiceCategory = async (
  id: string,
  categoryData: UpdateServiceCategoryData
): Promise<ServiceCategory> => {
  const response = await api.patch<ApiResponse<ServiceCategory>>(
    `/service-categories/${id}`,
    categoryData
  )

  return response.data.data
}

// DEACTIVATE SERVICE CATEGORY
export const deactivateServiceCategory = async (
  id: string
): Promise<ServiceCategory> => {
  const response = await api.patch<ApiResponse<ServiceCategory>>(
    `/service-categories/${id}/deactivate`
  )

  return response.data.data
}

// REACTIVATE SERVICE CATEGORY
export const reactivateServiceCategory = async (
  id: string
): Promise<ServiceCategory> => {
  const response = await api.patch<ApiResponse<ServiceCategory>>(
    `/service-categories/${id}/reactivate`
  )

  return response.data.data
}
