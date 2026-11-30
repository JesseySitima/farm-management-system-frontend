
import api from './api'

export interface FlockSpecies {
  id: string
  code: string
  name: string
  management_type: 'individual' | 'flock'
}

export interface FlockFarm {
  id: string
  name: string
  farm_code: string
}

export interface LivestockFlock {
  id: string
  farm_id: string
  species_id: string
  flock_code: string
  breed: string | null
  total_quantity: number
  male_quantity: number
  female_quantity: number
  purpose: string | null
  date_established: string | null
  status: string
  notes: string | null
  created_at: string
  updated_at: string
  species: FlockSpecies
  farms: FlockFarm
}

export interface CreateLivestockFlockData {
  farm_id: string
  species_id: string
  flock_code: string
  total_quantity: number
  breed?: string
  male_quantity?: number
  female_quantity?: number
  purpose?: string
  date_established?: string
  notes?: string
}

export type UpdateLivestockFlockData =
  Partial<CreateLivestockFlockData>

interface LivestockFlocksResponse {
  success: boolean
  message: string
  data: LivestockFlock[]
}

interface SingleLivestockFlockResponse {
  success: boolean
  message: string
  data: LivestockFlock
}

interface DeleteLivestockFlockResponse {
  success: boolean
  message: string
}

// GET ALL FLOCKS
export const getLivestockFlocks = async (): Promise<LivestockFlock[]> => {
  const response = await api.get<LivestockFlocksResponse>(
    '/livestock-flocks'
  )

  return response.data.data
}

// GET FLOCK BY ID
export const getLivestockFlockById = async (
  id: string
): Promise<LivestockFlock> => {
  const response = await api.get<SingleLivestockFlockResponse>(
    `/livestock-flocks/${id}`
  )

  return response.data.data
}

// CREATE FLOCK
export const createLivestockFlock = async (
  flockData: CreateLivestockFlockData
): Promise<LivestockFlock> => {
  const response = await api.post<SingleLivestockFlockResponse>(
    '/livestock-flocks',
    flockData
  )

  return response.data.data
}

// UPDATE FLOCK
export const updateLivestockFlock = async (
  id: string,
  flockData: UpdateLivestockFlockData
): Promise<LivestockFlock> => {
  const response = await api.put<SingleLivestockFlockResponse>(
    `/livestock-flocks/${id}`,
    flockData
  )

  return response.data.data
}

// DELETE FLOCK
export const deleteLivestockFlock = async (
  id: string
): Promise<DeleteLivestockFlockResponse> => {
  const response = await api.delete<DeleteLivestockFlockResponse>(
    `/livestock-flocks/${id}`
  )

  return response.data
}
