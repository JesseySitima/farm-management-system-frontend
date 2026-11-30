import { useCallback, useEffect, useState } from 'react'

import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  type Supplier,
  type CreateSupplierData,
  type UpdateSupplierData,
} from '../services/suppliers'

export const useSuppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH SUPPLIERS
  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getSuppliers()
      setSuppliers(data)
    } catch {
      setError('Failed to retrieve suppliers.')
    } finally {
      setLoading(false)
    }
  }, [])

  // CREATE SUPPLIER
  const addSupplier = async (supplierData: CreateSupplierData) => {
    const newSupplier = await createSupplier(supplierData)
    await fetchSuppliers()
    return newSupplier
  }

  // UPDATE SUPPLIER
  const editSupplier = async (
    id: string,
    supplierData: UpdateSupplierData
  ) => {
    const updatedSupplier = await updateSupplier(id, supplierData)
    await fetchSuppliers()
    return updatedSupplier
  }

  // DELETE SUPPLIER
  const removeSupplier = async (id: string) => {
    const deletedSupplier = await deleteSupplier(id)
    await fetchSuppliers()
    return deletedSupplier
  }

  useEffect(() => {
    fetchSuppliers()
  }, [fetchSuppliers])

  return {
    suppliers,
    loading,
    error,
    fetchSuppliers,
    addSupplier,
    editSupplier,
    removeSupplier,
  }
}