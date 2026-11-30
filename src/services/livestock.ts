
import api from './api'

export interface LivestockSpecies {
  id: string
  code: string
  name: string
  management_type: 'individual' | 'flock'
}

export type LivestockStatus = 'active' | 'inactive' | 'all'

export interface Livestock {
  id: string
  farm_id: string
  animal_code: string
  breed: string | null
  sex: 'male' | 'female' | 'unknown'
  date_of_birth: string | null
  acquisition_date: string | null
  acquisition_type: string | null
  status: string
  notes: string | null
  created_at: string
  updated_at: string
  species_id: string
  species: LivestockSpecies
}

export interface RegisterLivestockData {
  farm_id: string
  species_id: string
  animal_code: string
  breed?: string
  sex?: 'male' | 'female' | 'unknown'
  date_of_birth?: string
  acquisition_date?: string
  acquisition_type?: string
  notes?: string
}

export type UpdateLivestockData = Partial<RegisterLivestockData>

interface LivestockResponse {
  success: boolean
  message: string
  data: Livestock[]
}

interface SingleLivestockResponse {
  success: boolean
  message: string
  data: Livestock
}

interface DeleteLivestockResponse {
  success: boolean
  message: string
}

// GET ALL LIVESTOCK
export const getLivestock = async (): Promise<Livestock[]> => {
  const response = await api.get<LivestockResponse>('/livestock')

  return response.data.data
}

// GET LIVESTOCK BY ID
export const getLivestockById = async (
  id: string
): Promise<Livestock> => {
  const response = await api.get<SingleLivestockResponse>(
    `/livestock/${id}`
  )

  return response.data.data
}

// REGISTER LIVESTOCK
export const registerLivestock = async (
  livestockData: RegisterLivestockData
): Promise<Livestock> => {
  const response = await api.post<SingleLivestockResponse>(
    '/livestock',
    livestockData
  )

  return response.data.data
}

// UPDATE LIVESTOCK
export const updateLivestock = async (
  id: string,
  livestockData: UpdateLivestockData
): Promise<Livestock> => {
  const response = await api.put<SingleLivestockResponse>(
    `/livestock/${id}`,
    livestockData
  )

  return response.data.data
}

// DELETE LIVESTOCK
export const deleteLivestock = async (
  id: string
): Promise<DeleteLivestockResponse> => {
  const response = await api.delete<DeleteLivestockResponse>(
    `/livestock/${id}`
  )

  return response.data
}
