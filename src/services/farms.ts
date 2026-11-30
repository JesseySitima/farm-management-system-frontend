
import api from './api'

export interface Farm {
  id: string
  name: string
  farm_code: string
  description: string | null
  location: string
  district: string | null
  region: string | null
  size: number | null
  size_unit: string | null
  contact_person: string | null
  phone: string | null
  email: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateFarmData {
  name: string
  farm_code: string
  location: string
  description?: string
  district?: string
  region?: string
  size?: number
  size_unit?: string
  contact_person?: string
  phone?: string
  email?: string
}

export type UpdateFarmData = Partial<
  Omit<
    CreateFarmData,
    | 'description'
    | 'district'
    | 'region'
    | 'size'
    | 'size_unit'
    | 'contact_person'
    | 'phone'
    | 'email'
  >
> & {
  description?: string | null
  district?: string | null
  region?: string | null
  size?: number | null
  size_unit?: string | null
  contact_person?: string | null
  phone?: string | null
  email?: string | null
}

export type FarmStatus = 'active' | 'inactive' | 'all'

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

// GET FARMS BY STATUS
export const getFarms = async (
  status: FarmStatus = 'active'
): Promise<Farm[]> => {
  const response = await api.get<ApiResponse<Farm[]>>(
    '/farms',
    {
      params: { status },
    }
  )

  return response.data.data
}

// GET ACTIVE FARMS FOR DROPDOWNS
export const getActiveFarms = async (): Promise<Farm[]> => {
  return getFarms('active')
}

// GET FARM BY ID
export const getFarmById = async (id: string): Promise<Farm> => {
  const response = await api.get<ApiResponse<Farm>>(
    `/farms/${id}`
  )

  return response.data.data
}

// CREATE FARM
export const createFarm = async (
  farmData: CreateFarmData
): Promise<Farm> => {
  const response = await api.post<ApiResponse<Farm>>(
    '/farms',
    farmData
  )

  return response.data.data
}

// UPDATE FARM
export const updateFarm = async (
  id: string,
  farmData: UpdateFarmData
): Promise<Farm> => {
  const response = await api.put<ApiResponse<Farm>>(
    `/farms/${id}`,
    farmData
  )

  return response.data.data
}

// DEACTIVATE FARM
export const deleteFarm = async (id: string): Promise<Farm> => {
  const response = await api.delete<ApiResponse<Farm>>(
    `/farms/${id}`
  )

  return response.data.data
}

// REACTIVATE FARM
export const activateFarm = async (id: string): Promise<Farm> => {
  const response = await api.patch<ApiResponse<Farm>>(
    `/farms/${id}/reactivate`
  )

  return response.data.data
}
