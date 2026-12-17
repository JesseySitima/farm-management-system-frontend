
import api from './api'

// ======================================================
// RELATED TYPES
// ======================================================

export interface CollectionFarm {
  id: string
  name: string
  farm_code: string
}

export interface CollectionProduct {
  id: string
  name: string
  product_code: string
  unit_of_measure: string
}

export interface CollectionSpecies {
  id: string
  name: string
  code: string
  management_type: 'individual' | 'flock'
}

export interface CollectionLivestock {
  id: string
  animal_code: string
  breed: string | null
}

export interface CollectionFlock {
  id: string
  breed: string | null
  flock_code: string
  total_quantity: number
}

export interface CollectionRecorder {
  id: string
  first_name: string
  last_name: string
}

// ======================================================
// PRODUCT COLLECTION
// ======================================================

export interface ProductCollection {
  id: string
  farm_id: string
  product_id: string
  species_id: string
  livestock_id: string | null
  livestock_flock_id: string | null
  recorded_by: string | null
  collection_date: string
  quantity: number
  rejected_quantity: number
  quality_grade: string | null
  notes: string | null
  created_at: string
  updated_at: string

  farms: CollectionFarm
  products: CollectionProduct
  species: CollectionSpecies

  livestock: CollectionLivestock | null
  livestock_flocks: CollectionFlock | null

  recorder: CollectionRecorder | null
}

// ======================================================
// CREATE PRODUCT COLLECTION
// ======================================================

export interface CreateProductCollectionData {
  farm_id: string
  product_id: string
  species_id: string
  quantity: number
  collection_date?: string
  notes?: string
  quality_grade?: string
  rejected_quantity?: number

  // Optional automatic packaging deduction
  tray_inventory_item_id?: string | null
  trays_to_deduct?: number
}

// ======================================================
// API RESPONSE TYPES
// ======================================================

interface ProductCollectionsResponse {
  data: ProductCollection[]
}

// ======================================================
// GET ALL PRODUCT COLLECTIONS
// ======================================================

export const getProductCollections = async (): Promise<ProductCollection[]> => {
  const response = await api.get<ProductCollectionsResponse>(
    '/product-collections'
  )

  return response.data.data
}

// ======================================================
// CREATE PRODUCT COLLECTION
// ======================================================

export const createProductCollection = async (
  collectionData: CreateProductCollectionData
): Promise<void> => {
  await api.post('/product-collections', collectionData)
}
