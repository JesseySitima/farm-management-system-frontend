
import { useCallback, useState } from "react";

import {
  getShopDailyReports,
  getShopDailyReportById,
  previewShopDailyReport,
  submitCompleteShopDailyReport,
  type ShopDailyReport,
  type PreviewShopDailyReport,
  type DailyReportFilters,
  type SubmitCompleteShopDailyReportData,
} from "../services/shopDailyReports";

export const useShopDailyReports = () => {
  const [reports, setReports] = useState<ShopDailyReport[]>([]);
  const [selectedReport, setSelectedReport] =
    useState<ShopDailyReport | null>(null);
  const [preview, setPreview] =
    useState<PreviewShopDailyReport | null>(null);

  const [loading, setLoading] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Fetch submitted reports
  const fetchReports = useCallback(
    async (filters?: DailyReportFilters) => {
      try {
        setLoading(true);
        setError(null);

        const data = await getShopDailyReports(filters);

        setReports(data);
        return data;
      } catch (err: any) {
        const message =
          err.response?.data?.message ||
          err.message ||
          "Failed to load daily reports";

        setError(message);
        throw new Error(message);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Fetch one submitted report with its details
 const fetchReportById = useCallback(async (reportId: string) => {
  try {
    setLoading(true);
    setError(null);

    const data = await getShopDailyReportById(reportId);
    setSelectedReport(data);

    return data;
  } catch (err: any) {
    const message =
      err.response?.data?.message ||
      err.message ||
      "Failed to load report details";

    setError(message);
    throw new Error(message);
  } finally {
    setLoading(false);
  }
}, []);

  // Generate a preview without creating a database record
  const generatePreview = async (
    shopId: string,
    reportDate?: string,
  ) => {
    try {
      setPreviewing(true);
      setError(null);

      const data = await previewShopDailyReport(shopId, reportDate);

      setPreview(data);
      return data;
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to generate report preview";

      setError(message);
      throw new Error(message);
    } finally {
      setPreviewing(false);
    }
  };

  // Submit the complete report in one request
  const submitReport = async (
    data: SubmitCompleteShopDailyReportData,
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const submittedReport =
        await submitCompleteShopDailyReport(data);

      // Add or update the submitted report in local state
      if (submittedReport?.id) {
        setReports((current) => {
          const existing = current.some(
            (report) => report.id === submittedReport.id,
          );

          if (existing) {
            return current.map((report) =>
              report.id === submittedReport.id
                ? submittedReport
                : report,
            );
          }

          return [submittedReport, ...current];
        });

        setSelectedReport(submittedReport);
      }

      setPreview(null);

      return submittedReport;
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to submit daily report";

      setError(message);
      throw new Error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const clearPreview = () => {
    setPreview(null);
  };

  const clearSelectedReport = useCallback(() => {
  setSelectedReport(null);
}, []);

  return {
    reports,
    selectedReport,
    preview,

    loading,
    previewing,
    submitting,
    error,

    fetchReports,
    fetchReportById,
    generatePreview,
    submitReport,

    clearPreview,
    clearSelectedReport,
  };
};
