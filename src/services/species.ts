
import api from './api'

export interface SpeciesProduct {
  id: string
  name: string
  product_code: string
  unit_of_measure?: string
  association_id?: string
  associated_at?: string
}

export interface Species {
  id: string
  name: string
  code: string
  management_type: 'individual' | 'flock'
  description: string | null
  products: SpeciesProduct[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateSpeciesData {
  name: string
  code: string
  management_type: 'individual' | 'flock'
  description?: string
  product_ids?: string[]
}

export type UpdateSpeciesData = Partial<CreateSpeciesData> & {
  is_active?: boolean
}

interface SpeciesListResponse {
  success: boolean
  message: string
  data: Species[]
}

interface SpeciesResponse {
  success: boolean
  message: string
  data: Species
}

interface DeleteSpeciesResponse {
  success: boolean
  message: string
  data: { id: string }
}

// GET ALL SPECIES
export const getSpecies = async (): Promise<Species[]> => {
  const response = await api.get<SpeciesListResponse>('/species')
  return response.data.data
}

// GET SPECIES BY ID
export const getSpeciesById = async (id: string): Promise<Species> => {
  const response = await api.get<SpeciesResponse>(`/species/${id}`)
  return response.data.data
}

// CREATE SPECIES
export const createSpecies = async (
  speciesData: CreateSpeciesData
): Promise<Species> => {
  const response = await api.post<SpeciesResponse>('/species', speciesData)
  return response.data.data
}

// UPDATE SPECIES
export const updateSpecies = async (
  id: string,
  speciesData: UpdateSpeciesData
): Promise<Species> => {
  const response = await api.put<SpeciesResponse>(
    `/species/${id}`,
    speciesData
  )

  return response.data.data
}

// DELETE SPECIES
export const deleteSpecies = async (id: string): Promise<{ id: string }> => {
  const response = await api.delete<DeleteSpeciesResponse>(`/species/${id}`)
  return response.data.data
}
