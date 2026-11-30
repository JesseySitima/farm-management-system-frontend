
import { useCallback, useEffect, useState } from 'react'

import {
  getLivestockFlocks,
  createLivestockFlock,
  updateLivestockFlock,
  deleteLivestockFlock,
  type LivestockFlock,
  type CreateLivestockFlockData,
  type UpdateLivestockFlockData,
} from '../services/livestockFlocks'

export const useLivestockFlocks = () => {
  const [flocks, setFlocks] = useState<LivestockFlock[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH ALL FLOCKS
  const fetchFlocks = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getLivestockFlocks()
      setFlocks(data)
    } catch {
      setError('Failed to retrieve livestock flocks.')
    } finally {
      setLoading(false)
    }
  }, [])

  // CREATE FLOCK
  const addFlock = async (
    flockData: CreateLivestockFlockData
  ) => {
    const newFlock = await createLivestockFlock(flockData)

    await fetchFlocks()

    return newFlock
  }

  // UPDATE FLOCK
  const editFlock = async (
    id: string,
    flockData: UpdateLivestockFlockData
  ) => {
    const updatedFlock = await updateLivestockFlock(id, flockData)

    await fetchFlocks()

    return updatedFlock
  }

  // DELETE FLOCK
  const removeFlock = async (id: string) => {
    const response = await deleteLivestockFlock(id)

    await fetchFlocks()

    return response
  }

  useEffect(() => {
    fetchFlocks()
  }, [fetchFlocks])

  return {
    flocks,
    loading,
    error,
    fetchFlocks,
    addFlock,
    editFlock,
    removeFlock,
  }
}
