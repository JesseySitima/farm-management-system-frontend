
import api from './api'

export interface Product {
  id: string
  product_code: string
  name: string
  unit_of_measure: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateProductData {
  name: string
  unit_of_measure: string
  description?: string
}

export type UpdateProductData = Partial<CreateProductData> & {
  is_active?: boolean
}

interface ProductsResponse {
  success?: boolean
  message?: string
  data: Product[]
}

interface ProductResponse {
  success?: boolean
  message?: string
  data: Product
}

interface DeleteProductResponse {
  success?: boolean
  message?: string
  data: { id: string }
}

// GET ALL PRODUCTS
export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<ProductsResponse>('/products')
  return response.data.data
}

// GET PRODUCT BY ID
export const getProductById = async (id: string): Promise<Product> => {
  const response = await api.get<ProductResponse>(`/products/${id}`)
  return response.data.data
}

// CREATE PRODUCT
export const createProduct = async (
  productData: CreateProductData
): Promise<Product> => {
  const response = await api.post<ProductResponse>('/products', productData)
  return response.data.data
}

// UPDATE PRODUCT
export const updateProduct = async (
  id: string,
  productData: UpdateProductData
): Promise<Product> => {
  const response = await api.put<ProductResponse>(
    `/products/${id}`,
    productData
  )

  return response.data.data
}

// DELETE PRODUCT
export const deleteProduct = async (id: string): Promise<{ id: string }> => {
  const response = await api.delete<DeleteProductResponse>(`/products/${id}`)
  return response.data.data
}
