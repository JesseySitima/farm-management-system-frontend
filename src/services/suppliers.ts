import api from './api'

export interface Supplier {
  id: string
  supplier_code: string
  name: string
  contact_person: string | null
  phone: string | null
  email: string | null
  address: string | null
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateSupplierData {
  name: string
  address?: string
  contact_person?: string
  description?: string
  email?: string
  phone?: string
}

export type UpdateSupplierData = Partial<CreateSupplierData> & {
  is_active?: boolean
}

interface SuppliersResponse {
  success: boolean
  message: string
  data: Supplier[]
}

interface SupplierResponse {
  success: boolean
  message: string
  data: Supplier
}

interface DeleteSupplierResponse {
  success: boolean
  message: string
  data: { id: string }
}

// GET ALL SUPPLIERS
export const getSuppliers = async (): Promise<Supplier[]> => {
  const response = await api.get<SuppliersResponse>('/suppliers')
  return response.data.data
}

// GET SUPPLIER BY ID
export const getSupplierById = async (id: string): Promise<Supplier> => {
  const response = await api.get<SupplierResponse>(`/suppliers/${id}`)
  return response.data.data
}

// CREATE SUPPLIER
export const createSupplier = async (
  supplierData: CreateSupplierData
): Promise<Supplier> => {
  const response = await api.post<SupplierResponse>(
    '/suppliers',
    supplierData
  )

  return response.data.data
}

// UPDATE SUPPLIER
export const updateSupplier = async (
  id: string,
  supplierData: UpdateSupplierData
): Promise<Supplier> => {
  const response = await api.put<SupplierResponse>(
    `/suppliers/${id}`,
    supplierData
  )

  return response.data.data
}

// DELETE SUPPLIER
export const deleteSupplier = async (
  id: string
): Promise<{ id: string }> => {
  const response = await api.delete<DeleteSupplierResponse>(
    `/suppliers/${id}`
  )

  return response.data.data
}