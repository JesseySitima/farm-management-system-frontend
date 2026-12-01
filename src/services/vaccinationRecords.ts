
import api from './api'

export interface VaccinationRecord {
  id: string
  farm_id: string
  inventory_item_id: string
  livestock_id: string | null
  livestock_flock_id: string | null
  vaccination_date: string
  animals_vaccinated: number
  quantity_used: number
  dosage: string | null
  administration_method: string | null
  batch_number: string | null
  expiry_date: string | null
  administered_by: string | null
  next_due_date: string | null
  notes: string | null
  created_at: string

  farms?: {
    id: string
    name: string
    farm_code: string
  } | null

  inventory_items?: {
    id: string
    item_code: string
    name: string
    unit_of_measure: string
  } | null

  livestock?: {
    id: string
    animal_code: string
    breed: string | null
    sex: string
  } | null

  livestock_flocks?: {
    id: string
    flock_code: string
    breed: string | null
    total_quantity: number
  } | null
}

export interface CreateVaccinationRecordData {
  farm_id: string
  inventory_item_id: string
  livestock_id?: string
  livestock_flock_id?: string
  vaccination_date?: string
  animals_vaccinated: number
  quantity_used: number
  dosage?: string
  administration_method?: string
  batch_number?: string
  expiry_date?: string
  administered_by?: string
  next_due_date?: string
  notes?: string
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

// GET ALL VACCINATION RECORDS
export const getVaccinationRecords = async (): Promise<VaccinationRecord[]> => {
  const response = await api.get<ApiResponse<VaccinationRecord[]>>(
    '/vaccination-records'
  )

  return response.data.data
}

// CREATE VACCINATION RECORD
export const createVaccinationRecord = async (
  data: CreateVaccinationRecordData
): Promise<VaccinationRecord> => {
  const response = await api.post<ApiResponse<VaccinationRecord>>(
    '/vaccination-records',
    data
  )

  return response.data.data
}
