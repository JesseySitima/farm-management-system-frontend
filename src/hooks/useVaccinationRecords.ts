
import { useCallback, useEffect, useState } from 'react'

import {
  getVaccinationRecords,
  createVaccinationRecord,
  type VaccinationRecord,
  type CreateVaccinationRecordData,
} from '../services/vaccinationRecords'

export const useVaccinationRecords = () => {
  const [records, setRecords] = useState<VaccinationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // FETCH VACCINATION RECORDS
  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await getVaccinationRecords()
      setRecords(data)
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Failed to fetch vaccination records'

      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  // CREATE VACCINATION RECORD
  const addRecord = async (data: CreateVaccinationRecordData) => {
    try {
      const newRecord = await createVaccinationRecord(data)

      await fetchRecords()

      return newRecord
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
        err.message ||
        'Failed to record vaccination'
      )
    }
  }

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  return {
    records,
    loading,
    error,
    fetchRecords,
    addRecord,
  }
}
