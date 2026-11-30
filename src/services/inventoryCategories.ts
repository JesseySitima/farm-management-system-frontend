
import api from './api'

export interface InventoryCategory {
  id: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateInventoryCategoryData {
  name: string
  description?: string
}

export type UpdateInventoryCategoryData =
  Partial<CreateInventoryCategoryData> & {
    is_active?: boolean
  }

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

// GET ALL CATEGORIES
export const getInventoryCategories = async (): Promise<InventoryCategory[]> => {
  const response = await api.get<ApiResponse<InventoryCategory[]>>(
    '/inventory-categories'
  )

  return response.data.data
}

// GET CATEGORY BY ID
export const getInventoryCategoryById = async (
  id: string
): Promise<InventoryCategory> => {
  const response = await api.get<ApiResponse<InventoryCategory>>(
    `/inventory-categories/${id}`
  )

  return response.data.data
}

// CREATE CATEGORY
export const createInventoryCategory = async (
  categoryData: CreateInventoryCategoryData
): Promise<InventoryCategory> => {
  const response = await api.post<ApiResponse<InventoryCategory>>(
    '/inventory-categories',
    categoryData
  )

  return response.data.data
}

// UPDATE CATEGORY
export const updateInventoryCategory = async (
  id: string,
  categoryData: UpdateInventoryCategoryData
): Promise<InventoryCategory> => {
  const response = await api.put<ApiResponse<InventoryCategory>>(
    `/inventory-categories/${id}`,
    categoryData
  )

  return response.data.data
}

// DELETE CATEGORY
export const deleteInventoryCategory = async (
  id: string
): Promise<void> => {
  await api.delete(`/inventory-categories/${id}`)
}
