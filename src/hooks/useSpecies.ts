
import { useCallback, useEffect, useState } from 'react'

import {
  getSpecies,
  createSpecies,
  updateSpecies,
  deleteSpecies,
  type Species,
  type CreateSpeciesData,
  type UpdateSpeciesData,
} from '../services/species'

export const useSpecies = () => {
  const [species, setSpecies] = useState<Species[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH SPECIES
  const fetchSpecies = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getSpecies()
      setSpecies(data)
    } catch (err) {
      const apiError = err as {
        response?: {
          data?: {
            message?: string
          }
        }
      }

      setError(
        apiError.response?.data?.message ||
          'Failed to retrieve species.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // CREATE SPECIES
  const addSpecies = async (speciesData: CreateSpeciesData) => {
    await createSpecies(speciesData)
    await fetchSpecies()
  }

  // UPDATE SPECIES
  const editSpecies = async (
    id: string,
    speciesData: UpdateSpeciesData
  ) => {
    await updateSpecies(id, speciesData)
    await fetchSpecies()
  }

  // DELETE SPECIES
  const removeSpecies = async (id: string) => {
    await deleteSpecies(id)
    await fetchSpecies()
  }

  useEffect(() => {
    fetchSpecies()
  }, [fetchSpecies])

  return {
    species,
    loading,
    error,
    fetchSpecies,
    addSpecies,
    editSpecies,
    removeSpecies,
  }
}
