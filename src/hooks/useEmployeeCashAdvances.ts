
import { useCallback, useEffect, useState } from "react";

import {
  getEmployeeCashAdvances,
  getEmployeeCashAdvanceSummary,
  getEmployeeCashAdvanceById,
  createEmployeeCashAdvance,
  updateEmployeeCashAdvance,
  deleteEmployeeCashAdvance,
} from "../services/employeeCashAdvances";

import type {
  EmployeeCashAdvance,
  EmployeeCashAdvanceFilters,
  EmployeeCashAdvanceSummary,
  CreateEmployeeCashAdvanceData,
  UpdateEmployeeCashAdvanceData,
} from "../services/employeeCashAdvances";

export const useEmployeeCashAdvances = (
  filters: EmployeeCashAdvanceFilters = {}
) => {
  const [advances, setAdvances] = useState<EmployeeCashAdvance[]>([]);
  const [summary, setSummary] =
    useState<EmployeeCashAdvanceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ADVANCES AND SUMMARY
  const fetchAdvances = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [advancesData, summaryData] = await Promise.all([
        getEmployeeCashAdvances(filters),
        getEmployeeCashAdvanceSummary(),
      ]);

      setAdvances(advancesData);
      setSummary(summaryData);
    } catch (err) {
      const apiError = err as {
        response?: { data?: { message?: string } };
      };

      setError(
        apiError.response?.data?.message ||
          "Failed to retrieve employee cash advances."
      );
    } finally {
      setLoading(false);
    }
  }, [
    filters.employee_id,
    filters.category,
    filters.payment_status,
  ]);

  // GET SINGLE ADVANCE
  const fetchAdvanceById = async (
    id: string
  ): Promise<EmployeeCashAdvance> => {
    return await getEmployeeCashAdvanceById(id);
  };

  // CREATE ADVANCE
  const addAdvance = async (
    advanceData: CreateEmployeeCashAdvanceData
  ): Promise<EmployeeCashAdvance> => {
    const advance = await createEmployeeCashAdvance(advanceData);

    await fetchAdvances();

    return advance;
  };

  // UPDATE ADVANCE OR RECORD PAYMENT
  const editAdvance = async (
    id: string,
    advanceData: UpdateEmployeeCashAdvanceData
  ): Promise<EmployeeCashAdvance> => {
    const advance = await updateEmployeeCashAdvance(id, advanceData);

    await fetchAdvances();

    return advance;
  };

  // DELETE ADVANCE
  const removeAdvance = async (id: string): Promise<void> => {
    await deleteEmployeeCashAdvance(id);

    await fetchAdvances();
  };

  // INITIAL FETCH AND FILTER CHANGES
  useEffect(() => {
    fetchAdvances();
  }, [fetchAdvances]);

  return {
    advances,
    summary,
    loading,
    error,
    fetchAdvances,
    fetchAdvanceById,
    addAdvance,
    editAdvance,
    removeAdvance,
  };
};
