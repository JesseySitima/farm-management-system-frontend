
import { useMemo, useState } from "react";
import {
  Receipt,
  Wallet,
  TrendingUp,
  Plus,
  Search,
  RefreshCw,
  SlidersHorizontal,
  CreditCard,

  Ban,
} from "lucide-react";
import { toast } from "sonner";

import { useServiceSales } from "../../hooks/useServiceSales";
import { useFarms } from "../../hooks/useFarms";

import type { ServiceSale } from "../../services/serviceSales";

import CreateServiceSaleModal from "./components/CreateServiceSaleModal";
import ViewServiceSaleModal from "./components/ViewServiceSaleModal";
import RecordServicePaymentModal from "./components/RecordServicePaymentModal";

import TableActions from "../../components/TableActions";
import ConfirmDialog from "../../components/ConfirmDialog";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-MW", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const paymentStatusStyles: Record<string, string> = {
  paid: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  partial:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  unpaid:
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const saleStatusStyles: Record<string, string> = {
  pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  completed:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled:
    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const ServiceSales = () => {
  const {
    sales,
    loading,
    error,
    fetchSales,
    cancelSale,
  } = useServiceSales();

  const { farms } = useFarms("active");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const [selectedSale, setSelectedSale] =
    useState<ServiceSale | null>(null);

  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [farmFilter, setFarmFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // STATISTICS
  const totalSales = sales.length;

  const totalRevenue = sales
    .filter((sale) => sale.status !== "cancelled")
    .reduce((sum, sale) => sum + Number(sale.total_amount || 0), 0);

  const totalCollected = sales
    .filter((sale) => sale.status !== "cancelled")
    .reduce((sum, sale) => sum + Number(sale.amount_paid || 0), 0);

  const totalOutstanding = sales
    .filter((sale) => sale.status !== "cancelled")
    .reduce(
      (sum, sale) =>
        sum +
        Math.max(
          0,
          Number(sale.total_amount || 0) -
            Number(sale.amount_paid || 0)
        ),
      0
    );

  // FILTER SALES
  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const search = searchTerm.toLowerCase();

      const farmName = sale.farms?.name || "";
      const customerName = sale.customer_name || "";
      const saleCode = sale.service_sale_code || "";

      const serviceNames =
        sale.service_sale_items
          ?.map((item) => item.services?.name || "")
          .join(" ") || "";

      const matchesSearch =
        saleCode.toLowerCase().includes(search) ||
        farmName.toLowerCase().includes(search) ||
        customerName.toLowerCase().includes(search) ||
        serviceNames.toLowerCase().includes(search);

      const matchesFarm =
        farmFilter === "all" || sale.farm_id === farmFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        sale.payment_status === paymentFilter;

      const matchesStatus =
        statusFilter === "all" || sale.status === statusFilter;

      return (
        matchesSearch &&
        matchesFarm &&
        matchesPayment &&
        matchesStatus
      );
    });
  }, [sales, searchTerm, farmFilter, paymentFilter, statusFilter]);

  // OPEN VIEW MODAL
  const handleView = (sale: ServiceSale) => {
    setSelectedSale(sale);
    setShowViewModal(true);
  };

  // OPEN PAYMENT MODAL
  const handlePayment = (sale: ServiceSale) => {
    if (sale.status === "cancelled") {
      toast.error("Cannot record payment for a cancelled sale.");
      return;
    }

    if (sale.payment_status === "paid") {
      toast.info("This sale has already been fully paid.");
      return;
    }

    setSelectedSale(sale);
    setShowPaymentModal(true);
  };

  // OPEN CANCEL DIALOG
  const handleCancelClick = (sale: ServiceSale) => {
    setSelectedSale(sale);
    setShowCancelDialog(true);
  };

  // CANCEL SALE
  const handleCancelSale = async () => {
    if (!selectedSale) return;

    try {
      setUpdatingStatus(true);

      await cancelSale(selectedSale.id);

      toast.success("Service sale cancelled successfully.");

      setShowCancelDialog(false);
      setSelectedSale(null);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to cancel service sale.";

      toast.error(message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // CREATE SUCCESS
  const handleCreateSuccess = async () => {
    await fetchSales();
    setShowCreateModal(false);
  };

  // PAYMENT SUCCESS
  const handlePaymentSuccess = async () => {
    await fetchSales();
    setShowPaymentModal(false);
    setSelectedSale(null);
  };

  // STATISTICS CARDS
  const stats = [
    {
      label: "Total Service Sales",
      value: totalSales.toLocaleString(),
      icon: Receipt,
    },
    {
      label: "Total Revenue",
      value: formatPrice(totalRevenue),
      icon: TrendingUp,
    },
    {
      label: "Amount Collected",
      value: formatPrice(totalCollected),
      icon: Wallet,
    },
    {
      label: "Outstanding Balance",
      value: formatPrice(totalOutstanding),
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-6">
      {/* PAGE HEADING */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Service Sales
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage farm services, customer transactions, payments
            and outstanding balances.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          New Service Sale
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.label}
                </p>

                <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
                  <Icon
                    size={19}
                    className="text-green-700 dark:text-green-400"
                  />
                </div>
              </div>

              <p className="mt-3 break-words text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl">
                {loading ? "—" : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* SALES TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {/* TABLE HEADING */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Service Sales History
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View and manage recorded service transactions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchSales()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-5 dark:border-gray-800 xl:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search sale number, customer, farm or service..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:flex">
            {/* FARM FILTER */}
            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={farmFilter}
                onChange={(event) => setFarmFilter(event.target.value)}
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-8 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 xl:min-w-40"
              >
                <option value="all">All Farms</option>

                {farms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    {farm.name}
                  </option>
                ))}
              </select>
            </div>

            {/* PAYMENT FILTER */}
            <select
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="partial">Partially Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>

            {/* SALE STATUS FILTER */}
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              <option value="all">All Sale Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* TABLE CONTENT */}
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading service sales...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              type="button"
              onClick={() => fetchSales()}
              className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="p-10 text-center">
            <Receipt
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              {sales.length === 0
                ? "No service sales found."
                : "No sales match your search or selected filters."}
            </p>

            {sales.length === 0 && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Record your first service sale to get started.
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Sale</th>
                  <th className="px-5 py-3 font-medium">Farm</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 text-right font-medium">Total</th>
                  <th className="px-5 py-3 text-right font-medium">Paid</th>
                  <th className="px-5 py-3 text-right font-medium">Balance</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredSales.map((sale) => {
                  const balance = Math.max(
                    0,
                    Number(sale.total_amount) -
                      Number(sale.amount_paid)
                  );

                  return (
                    <tr
                      key={sale.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {sale.service_sale_code}
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {sale.service_sale_items?.length || 0} service(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {sale.farms?.name || "Unknown farm"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {sale.farms?.farm_code || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {sale.customer_name || "Walk-in customer"}
                        </p>

                        {sale.customer_phone && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {sale.customer_phone}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                        {formatDate(sale.sale_date)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-900 dark:text-gray-100">
                        {formatPrice(Number(sale.total_amount))}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-green-700 dark:text-green-400">
                        {formatPrice(Number(sale.amount_paid))}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-gray-900 dark:text-gray-100">
                        {formatPrice(balance)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            paymentStatusStyles[sale.payment_status] ||
                            paymentStatusStyles.unpaid
                          }`}
                        >
                          {sale.payment_status === "partial"
                            ? "Partial"
                            : sale.payment_status.charAt(0).toUpperCase() +
                              sale.payment_status.slice(1)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            saleStatusStyles[sale.status] ||
                            saleStatusStyles.pending
                          }`}
                        >
                          {sale.status.charAt(0).toUpperCase() +
                            sale.status.slice(1)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <TableActions
                            onView={() => handleView(sale)}
                          />

                          {sale.status !== "cancelled" &&
                            sale.payment_status !== "paid" && (
                              <button
                                type="button"
                                onClick={() => handlePayment(sale)}
                                title="Record payment"
                                className="rounded-lg p-2 text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20"
                              >
                                <CreditCard size={16} />
                              </button>
                            )}

                          {sale.status !== "cancelled" &&
                            Number(sale.amount_paid) === 0 && (
                              <button
                                type="button"
                                onClick={() => handleCancelClick(sale)}
                                title="Cancel sale"
                                className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <Ban size={16} />
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredSales.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Showing {filteredSales.length} of {sales.length} service sales
          </div>
        )}
      </div>

      {/* CREATE SERVICE SALE MODAL */}
      {showCreateModal && (
        <CreateServiceSaleModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* VIEW SERVICE SALE MODAL */}
      {showViewModal && selectedSale && (
        <ViewServiceSaleModal
          sale={selectedSale}
          onClose={() => {
            setShowViewModal(false);
            setSelectedSale(null);
          }}
        />
      )}

      {/* RECORD PAYMENT MODAL */}
      {showPaymentModal && selectedSale && (
        <RecordServicePaymentModal
          sale={selectedSale}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedSale(null);
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* CANCEL SALE CONFIRMATION */}
      {showCancelDialog && selectedSale && (
        <ConfirmDialog
          title="Cancel Service Sale"
          message={`Are you sure you want to cancel "${selectedSale.service_sale_code}"? This action cannot be undone.`}
          confirmText="Cancel Sale"
          variant="danger"
          loading={updatingStatus}
          onCancel={() => {
            setShowCancelDialog(false);
            setSelectedSale(null);
          }}
          onConfirm={handleCancelSale}
        />
      )}
    </div>
  );
};

export default ServiceSales;
