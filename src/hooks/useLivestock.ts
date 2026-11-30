
import { useCallback, useEffect, useState } from 'react'

import {
  getLivestock,
  registerLivestock,
  updateLivestock,
  deleteLivestock,
} from '../services/livestock'

import type {
  Livestock,
  RegisterLivestockData,
  UpdateLivestockData,
} from '../services/livestock'

export const useLivestock = () => {
  const [livestock, setLivestock] = useState<Livestock[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH LIVESTOCK
  const fetchLivestock = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getLivestock()

      setLivestock(data)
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
        'Failed to retrieve livestock.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // CREATE LIVESTOCK
  const createLivestock = async (
    livestockData: RegisterLivestockData
  ) => {
    const livestock = await registerLivestock(livestockData)

    await fetchLivestock()

    return livestock
  }

  // UPDATE LIVESTOCK
  const editLivestock = async (
    id: string,
    livestockData: UpdateLivestockData
  ) => {
    const livestock = await updateLivestock(id, livestockData)

    await fetchLivestock()

    return livestock
  }

  // DELETE LIVESTOCK
  const removeLivestock = async (id: string) => {
    await deleteLivestock(id)

    await fetchLivestock()
  }

  useEffect(() => {
    fetchLivestock()
  }, [fetchLivestock])

  return {
    livestock,
    loading,
    error,
    fetchLivestock,
    createLivestock,
    editLivestock,
    removeLivestock,
  }
}
