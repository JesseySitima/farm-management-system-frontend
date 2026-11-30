
import { useCallback, useEffect, useState } from 'react'

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  type Product,
  type CreateProductData,
  type UpdateProductData,
} from '../services/product'

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getProducts()
      setProducts(data)
    } catch {
      setError('Failed to retrieve products.')
    } finally {
      setLoading(false)
    }
  }, [])

  const addProduct = async (productData: CreateProductData) => {
    await createProduct(productData)
    await fetchProducts()
  }

  const editProduct = async (
    id: string,
    productData: UpdateProductData
  ) => {
    await updateProduct(id, productData)
    await fetchProducts()
  }

  const removeProduct = async (id: string) => {
    await deleteProduct(id)
    await fetchProducts()
  }

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  return {
    products,
    loading,
    error,
    fetchProducts,
    addProduct,
    editProduct,
    removeProduct,
  }
}
