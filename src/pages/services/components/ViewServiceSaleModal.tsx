
import { useEffect, useState } from "react";
import {
  X,
  Loader2,
  Receipt,
  User,
  MapPin,
  CalendarDays,
  Wallet,
  CreditCard,
  FileText,
  Phone,
} from "lucide-react";

import {
  getServiceSaleById,
  type ServiceSale,
  type ServiceSalePayment,
} from "../../../services/serviceSales";

interface ViewServiceSaleModalProps {
  sale: ServiceSale;
  onClose: () => void;
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-MW", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatDateTime = (date: string) =>
  new Date(date).toLocaleString("en-MW", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const paymentStyles: Record<string, string> = {
  paid: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  partial:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  unpaid:
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const saleStyles: Record<string, string> = {
  pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  completed:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cancelled:
    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const ViewServiceSaleModal = ({
  sale,
  onClose,
}: ViewServiceSaleModalProps) => {
  const [saleDetails, setSaleDetails] = useState<ServiceSale>(sale);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getServiceSaleById(sale.id);

        if (mounted) {
          setSaleDetails(data);
        }
      } catch (err: any) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load complete service sale details."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      mounted = false;
    };
  }, [sale.id]);

  const balance = Math.max(
    0,
    Number(saleDetails.total_amount || 0) -
      Number(saleDetails.amount_paid || 0)
  );

  const payments: ServiceSalePayment[] =
    saleDetails.service_sale_payments || [];

  const services = saleDetails.service_sale_items || [];

  const closeButtonClass =
    "rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
              <Receipt className="h-5 w-5 text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Service Sale Details
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                {sale.service_sale_code}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={closeButtonClass}
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">

          {loading && (
            <div className="flex items-center justify-center gap-2 py-3 text-sm text-gray-500">
              <Loader2 size={18} className="animate-spin" />
              Loading transaction details...
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-400">
              {error}
              <p className="mt-1 text-xs">
                Showing the available sale information instead.
              </p>
            </div>
          )}

          {/* SALE OVERVIEW */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Transaction Overview
              </h3>

              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    paymentStyles[saleDetails.payment_status] ||
                    paymentStyles.unpaid
                  }`}
                >
                  {saleDetails.payment_status.toUpperCase()}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    saleStyles[saleDetails.status] ||
                    saleStyles.pending
                  }`}
                >
                  {saleDetails.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Receipt size={15} />
                  Sale Reference
                </div>
                <p className="mt-2 break-all font-semibold text-gray-900 dark:text-white">
                  {saleDetails.service_sale_code}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <CalendarDays size={15} />
                  Sale Date
                </div>
                <p className="mt-2 font-semibold text-gray-900 dark:text-white">
                  {formatDate(saleDetails.sale_date)}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <MapPin size={15} />
                  Farm
                </div>
                <p className="mt-2 font-semibold text-gray-900 dark:text-white">
                  {saleDetails.farms?.name || "Unknown farm"}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {saleDetails.farms?.farm_code || ""}
                </p>
              </div>
            </div>
          </section>

          {/* CUSTOMER */}
          <section>
            <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
              Customer Information
            </h3>

            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <User size={18} className="mt-0.5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Customer Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                      {saleDetails.customer_name || "Walk-in customer"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Phone Number
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                      {saleDetails.customer_phone || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SERVICES */}
          <section>
            <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
              Services Provided
            </h3>

            <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Service</th>
                      <th className="px-4 py-3 text-right font-medium">Qty</th>
                      <th className="px-4 py-3 text-right font-medium">Unit Price</th>
                      <th className="px-4 py-3 text-right font-medium">Subtotal</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {services.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-8 text-center text-gray-500"
                        >
                          No service items found.
                        </td>
                      </tr>
                    ) : (
                      services.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3">
                            <p className="font-medium text-gray-900 dark:text-white">
                              {item.services?.name || "Unknown service"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {item.services?.service_code || ""}
                            </p>
                            {item.notes && (
                              <p className="mt-1 text-xs text-gray-500">
                                {item.notes}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                            {Number(item.quantity).toLocaleString()}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-right text-gray-700 dark:text-gray-300">
                            {formatPrice(Number(item.unit_price))}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                            {formatPrice(Number(item.subtotal))}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* AMOUNT SUMMARY */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                <Wallet size={18} className="text-green-600" />
                Payment Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Subtotal</span>
                  <span>{formatPrice(Number(saleDetails.subtotal))}</span>
                </div>

                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Discount</span>
                  <span>
                    - {formatPrice(Number(saleDetails.discount_amount))}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900 dark:border-gray-700 dark:text-white">
                  <span>Total Amount</span>
                  <span>{formatPrice(Number(saleDetails.total_amount))}</span>
                </div>

                <div className="flex justify-between text-green-700 dark:text-green-400">
                  <span>Amount Paid</span>
                  <span className="font-semibold">
                    {formatPrice(Number(saleDetails.amount_paid))}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-red-600 dark:border-gray-700 dark:text-red-400">
                  <span>Outstanding Balance</span>
                  <span>{formatPrice(balance)}</span>
                </div>
              </div>
            </div>

            {/* NOTES */}
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                <FileText size={18} className="text-green-600" />
                Transaction Notes
              </h3>

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {saleDetails.notes || "No additional notes recorded."}
              </p>
            </div>
          </section>

          {/* PAYMENT HISTORY */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                <CreditCard size={18} className="text-green-600" />
                Payment History
              </h3>

              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {payments.length} payment(s)
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
              {payments.length === 0 ? (
                <div className="p-8 text-center">
                  <Wallet
                    size={28}
                    className="mx-auto text-gray-300 dark:text-gray-600"
                  />
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    No payments have been recorded yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {formatPrice(Number(payment.amount))}
                        </p>

                        <p className="mt-1 text-xs capitalize text-gray-500 dark:text-gray-400">
                          {payment.payment_method.replace("_", " ")}
                        </p>

                        {payment.payment_reference && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Reference: {payment.payment_reference}
                          </p>
                        )}

                        {payment.users && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Received by: {payment.users.first_name}{" "}
                            {payment.users.last_name}
                          </p>
                        )}

                        {payment.notes && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {payment.notes}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-gray-500 dark:text-gray-400 sm:text-right">
                        {formatDateTime(payment.paid_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* CREATED BY */}
          <section className="text-xs text-gray-500 dark:text-gray-400">
            <p>
              Recorded by:{" "}
              {saleDetails.users
                ? `${saleDetails.users.first_name} ${saleDetails.users.last_name}`
                : "Unknown user"}
            </p>
            <p className="mt-1">
              Created: {formatDateTime(saleDetails.created_at)}
            </p>
          </section>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end border-t border-gray-200 p-4 dark:border-gray-800 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewServiceSaleModal;
