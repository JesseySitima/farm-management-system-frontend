
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FilePlus2,
  RefreshCw,
  Search,
  AlertCircle,
  Eye,
  ClipboardList,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

import { useSalesPersonStock } from "../../hooks/useSalesPersonStock";
import { useShopDailyReports } from "../../hooks/useShopDailyReports";

import type { ShopDailyReport } from "../../services/shopDailyReports";

import CreateDailyShopReportModal from "./components/CreateDailyShopReportModal";
import ViewDailyShopReportModal from "./components/ViewDailyShopReportModal";

import TableActions from "../../components/TableActions";

const getTodayDate = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Blantyre",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
};

const MySalesReports = () => {
  const {
    shop,
    loading: shopLoading,
    error: shopError,
  } = useSalesPersonStock();

  const {
    reports,
    preview,
    loading,
    previewing,
    fetchReports,
    generatePreview,
    clearPreview,
  } = useShopDailyReports();

  const [hasLoaded, setHasLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [selectedReport, setSelectedReport] =
    useState<ShopDailyReport | null>(null);

  const [showViewModal, setShowViewModal] = useState(false);

  const today = getTodayDate();

  // Load submitted reports for the assigned shop.
  const loadReports = useCallback(async () => {
    if (!shop?.id) return;

    try {
      await fetchReports({ shop_id: shop.id });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setHasLoaded(true);
    }
  }, [shop?.id, fetchReports]);

  useEffect(() => {
    if (!shopLoading && shop?.id) {
      loadReports();
    } else if (!shopLoading) {
      setHasLoaded(true);
    }
  }, [shopLoading, shop?.id, loadReports]);

  // Find today's submitted report.
  const todayReport = useMemo(
    () =>
      reports.find(
        (report) =>
          report.report_date === today &&
          report.status === "submitted",
      ) || null,
    [reports, today],
  );

  // Search report history.
  const filteredReports = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) return reports;

    return reports.filter((report) =>
      [
        report.report_date,
        report.status,
        report.notes,
      ].some((value) =>
        value?.toLowerCase().includes(search),
      ),
    );
  }, [reports, searchTerm]);

  const totalReports = reports.length;

  const totalSales = reports.reduce(
    (total, report) =>
      total + Number(report.total_sales || 0),
    0,
  );

  const handleView = (report: ShopDailyReport) => {
    setSelectedReport(report);
    setShowViewModal(true);
  };

  // Generate an unsaved preview before opening the report form.
  const handleCreate = async () => {
    if (!shop?.id) {
      toast.error("No shop has been assigned to your account.");
      return;
    }

    // A report already submitted for today can only be viewed.
    if (todayReport) {
      handleView(todayReport);
      return;
    }

    try {
      clearPreview();

      await generatePreview(shop.id, today);

      setShowCreateModal(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadReports();
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateSuccess = async () => {
    setShowCreateModal(false);
    clearPreview();

    await loadReports();
  };

  // Closing the form discards its locally entered data.
  const handleCloseCreate = () => {
    setShowCreateModal(false);
    clearPreview();
  };

  const handleCloseView = () => {
    setShowViewModal(false);
    setSelectedReport(null);
  };

  if (shopLoading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <RefreshCw
          className="animate-spin text-green-600"
          size={24}
        />
      </div>
    );
  }

  if (shopError || !shop) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-900/20">
        <AlertCircle
          className="mx-auto mb-3 text-red-500"
          size={28}
        />

        <p className="font-medium text-red-700 dark:text-red-400">
          {shopError || "No shop has been assigned to your account."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Daily Shop Reports
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Prepare daily closing reports and view your submitted reports.
          </p>

          <p className="mt-1 text-sm font-medium text-green-700 dark:text-green-400">
            {shop.name}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={previewing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {previewing ? (
            <RefreshCw size={18} className="animate-spin" />
          ) : todayReport ? (
            <Eye size={18} />
          ) : (
            <FilePlus2 size={18} />
          )}

          {previewing
            ? "Loading..."
            : todayReport
              ? "View Today's Report"
              : "Create Daily Report"}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Submitted Reports
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {totalReports}
              </p>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <ClipboardList size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Sales Reported
              </p>

              <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalSales)}
              </p>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <CheckCircle2 size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {/* Search and Refresh */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Report History
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View your previously submitted daily reports.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search reports..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Report Date</th>
                <th className="px-6 py-4 font-semibold">Total Sales</th>
                <th className="px-6 py-4 font-semibold">Expenses</th>
                <th className="px-6 py-4 font-semibold">Cash Handed Over</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading || !hasLoaded ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    <RefreshCw
                      size={20}
                      className="mx-auto mb-3 animate-spin text-green-600"
                    />
                    Loading daily reports...
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    {reports.length === 0
                      ? "No daily reports have been submitted yet."
                      : "No reports match your search."}
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-gray-400"
                        />
                        {formatDate(report.report_date)}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      {formatCurrency(Number(report.total_sales || 0))}
                    </td>

                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      {formatCurrency(Number(report.total_expenses || 0))}
                    </td>

                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      {formatCurrency(Number(report.cash_handed_over || 0))}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        <CheckCircle2 size={13} />
                        Submitted
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <TableActions
                        onView={() => handleView(report)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {!loading && hasLoaded && (
          <div className="border-t border-gray-200 px-6 py-3 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            Showing {filteredReports.length} of {reports.length} reports
          </div>
        )}
      </div>

      {/* Create Report Modal */}
      {showCreateModal && preview && (
        <CreateDailyShopReportModal
          preview={preview}
          onClose={handleCloseCreate}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View Report Modal */}
      {showViewModal && selectedReport && (
        <ViewDailyShopReportModal
          report={selectedReport}
          onClose={handleCloseView}
        />
      )}
    </div>
  );
};

export default MySalesReports;
