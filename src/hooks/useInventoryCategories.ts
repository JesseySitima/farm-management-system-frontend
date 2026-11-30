
import { useCallback, useEffect, useState } from 'react'

import {
  getInventoryCategories,
  createInventoryCategory,
  updateInventoryCategory,
  deleteInventoryCategory,
  type InventoryCategory,
  type CreateInventoryCategoryData,
  type UpdateInventoryCategoryData,
} from '../services/inventoryCategories'

export const useInventoryCategories = () => {
  const [categories, setCategories] = useState<InventoryCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getInventoryCategories()
      setCategories(data)
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to retrieve inventory categories.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const addCategory = async (
    categoryData: CreateInventoryCategoryData
  ) => {
    const category = await createInventoryCategory(categoryData)
    await fetchCategories()
    return category
  }

  const editCategory = async (
    id: string,
    categoryData: UpdateInventoryCategoryData
  ) => {
    const category = await updateInventoryCategory(id, categoryData)
    await fetchCategories()
    return category
  }

  const removeCategory = async (id: string) => {
    await deleteInventoryCategory(id)
    await fetchCategories()
  }

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return {
    categories,
    loading,
    error,
    fetchCategories,
    addCategory,
    editCategory,
    removeCategory,
  }
}
