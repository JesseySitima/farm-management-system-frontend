
import { useCallback, useEffect, useState } from 'react'

import {
  getFarmOwnerDashboard,
  getFarmOperationalStats,
} from '../services/farm-owner-dashboard'

import type {
  FarmOwnerDashboard,
  FarmOperationalStats,
} from '../services/farm-owner-dashboard'

export const useFarmOwnerDashboard = () => {
  const [dashboard, setDashboard] = useState<FarmOwnerDashboard | null>(null)
  const [farmStats, setFarmStats] = useState<FarmOperationalStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH DASHBOARD DATA
  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [dashboardData, farmData] = await Promise.all([
        getFarmOwnerDashboard(),
        getFarmOperationalStats(),
      ])

      setDashboard(dashboardData)
      setFarmStats(farmData)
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
          'Failed to retrieve dashboard information.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // REFRESH DASHBOARD
  const refreshDashboard = async () => {
    await fetchDashboard()
  }

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  return {
    dashboard,
    farmStats,
    loading,
    error,
    fetchDashboard,
    refreshDashboard,
  }
}
