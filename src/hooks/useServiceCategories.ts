
import { useCallback, useEffect, useState } from 'react'

import {
  getServiceCategories,
  createServiceCategory,
  updateServiceCategory,
  deactivateServiceCategory,
  reactivateServiceCategory,
  type ServiceCategory,
  type CreateServiceCategoryData,
  type UpdateServiceCategoryData,
} from '../services/serviceCategories'

export const useServiceCategories = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getServiceCategories(true)
      setCategories(data)
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to retrieve service categories.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const addCategory = async (
    categoryData: CreateServiceCategoryData
  ) => {
    const category = await createServiceCategory(categoryData)
    await fetchCategories()
    return category
  }

  const editCategory = async (
    id: string,
    categoryData: UpdateServiceCategoryData
  ) => {
    const category = await updateServiceCategory(id, categoryData)
    await fetchCategories()
    return category
  }

  const deactivateCategory = async (id: string) => {
    const category = await deactivateServiceCategory(id)
    await fetchCategories()
    return category
  }

  const reactivateCategory = async (id: string) => {
    const category = await reactivateServiceCategory(id)
    await fetchCategories()
    return category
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
    deactivateCategory,
    reactivateCategory,
  }
}
