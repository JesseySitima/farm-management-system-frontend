
import { useCallback, useEffect, useState } from 'react'

import {
  getFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm,
  activateFarm,
} from '../services/farms'

import type {
  Farm,
  FarmStatus,
  CreateFarmData,
  UpdateFarmData,
} from '../services/farms'

export const useFarms = (status: FarmStatus = 'all') => {
  const [farms, setFarms] = useState<Farm[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH FARMS
  const fetchFarms = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getFarms(status)

      setFarms(data)
    } catch (err) {
      const apiError = err as {
        response?: { data?: { message?: string } }
      }

      setError(
        apiError.response?.data?.message ||
        'Failed to retrieve farms.'
      )
    } finally {
      setLoading(false)
    }
  }, [status])

  // GET SINGLE FARM
  const fetchFarmById = async (id: string) => {
    return await getFarmById(id)
  }

  // CREATE FARM
  const addFarm = async (farmData: CreateFarmData) => {
    const farm = await createFarm(farmData)

    await fetchFarms()

    return farm
  }

  // UPDATE FARM
  const editFarm = async (
    id: string,
    farmData: UpdateFarmData
  ) => {
    const farm = await updateFarm(id, farmData)

    await fetchFarms()

    return farm
  }

  // DEACTIVATE FARM
  const deactivateFarm = async (id: string) => {
    const farm = await deleteFarm(id)

    await fetchFarms()

    return farm
  }

  // REACTIVATE FARM
  const reactivateFarm = async (id: string) => {
    const farm = await activateFarm(id)

    await fetchFarms()

    return farm
  }

  useEffect(() => {
    fetchFarms()
  }, [fetchFarms])

  return {
    farms,
    loading,
    error,
    fetchFarms,
    fetchFarmById,
    addFarm,
    editFarm,
    deactivateFarm,
    reactivateFarm,
  }
}
