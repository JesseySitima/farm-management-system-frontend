
import api from './api'

export interface InventoryItemCategory {
  id: string
  name: string
}

export interface InventoryItem {
  id: string
  item_code: string
  name: string
  category_id: string
  unit_of_measure: string
  minimum_stock_level: number
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  inventory_categories: InventoryItemCategory
}

export interface CreateInventoryItemData {
  category_id: string
  name: string
  unit_of_measure: string
  description?: string
  minimum_stock_level?: number
}

export type UpdateInventoryItemData = Partial<CreateInventoryItemData>

interface InventoryItemsResponse {
  success: boolean
  message: string
  data: InventoryItem[]
}

interface InventoryItemResponse {
  success: boolean
  message: string
  data: InventoryItem
}

interface DeleteInventoryItemResponse {
  success: boolean
  message: string
  data: {
    id: string
  }
}

// GET ALL INVENTORY ITEMS
export const getInventoryItems = async (): Promise<InventoryItem[]> => {
  const response = await api.get<InventoryItemsResponse>(
    '/inventory-items'
  )

  return response.data.data
}

// GET INVENTORY ITEM BY ID
export const getInventoryItemById = async (
  id: string
): Promise<InventoryItem> => {
  const response = await api.get<InventoryItemResponse>(
    `/inventory-items/${id}`
  )

  return response.data.data
}

// CREATE INVENTORY ITEM
export const createInventoryItem = async (
  itemData: CreateInventoryItemData
): Promise<InventoryItem> => {
  const response = await api.post<InventoryItemResponse>(
    '/inventory-items',
    itemData
  )

  return response.data.data
}

// UPDATE INVENTORY ITEM
export const updateInventoryItem = async (
  id: string,
  itemData: UpdateInventoryItemData
): Promise<InventoryItem> => {
  const response = await api.put<InventoryItemResponse>(
    `/inventory-items/${id}`,
    itemData
  )

  return response.data.data
}

// DELETE INVENTORY ITEM
export const deleteInventoryItem = async (
  id: string
): Promise<{ id: string }> => {
  const response = await api.delete<DeleteInventoryItemResponse>(
    `/inventory-items/${id}`
  )

  return response.data.data
}
