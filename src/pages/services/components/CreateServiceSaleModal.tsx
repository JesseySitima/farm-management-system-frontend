
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  X,
  Loader2,
  Receipt,
  Plus,
  Trash2,
  User,
  Phone,
  MapPin,
  BriefcaseBusiness,
} from "lucide-react";
import { toast } from "sonner";

import { useFarms } from "../../../hooks/useFarms";
import { useServices } from "../../../hooks/useServices";
import { createServiceSale } from "../../../services/serviceSales";
import type { ServiceSaleItemInput } from "../../../services/serviceSales";

interface CreateServiceSaleModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface SaleItem {
  service_id: string;
  quantity: number;
  unit_price: number;
}

const CreateServiceSaleModal = ({
  onClose,
  onSuccess,
}: CreateServiceSaleModalProps) => {
  const { farms, loading: farmsLoading } = useFarms("active");
  const { services, loading: servicesLoading } = useServices(false);

  const [farmId, setFarmId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");

  const [items, setItems] = useState<SaleItem[]>([
    { service_id: "", quantity: 1, unit_price: 0 },
  ]);

  const [submitting, setSubmitting] = useState(false);

  const activeServices = useMemo(
    () => services.filter((service) => service.is_active),
    [services]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.quantity * item.unit_price,
        0
      ),
    [items]
  );

  const discountAmount = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - discountAmount);

  useEffect(() => {
    if (!farmId && farms.length > 0) {
      setFarmId(farms[0].id);
    }
  }, [farms, farmId]);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { service_id: "", quantity: 1, unit_price: 0 },
    ]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItem = (
    index: number,
    field: keyof SaleItem,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;

        if (field === "service_id") {
          const selectedService = services.find(
            (service) => service.id === value
          );

          return {
            ...item,
            service_id: String(value),
            unit_price: selectedService
              ? Number(selectedService.default_price)
              : 0,
          };
        }

        return {
          ...item,
          [field]: Number(value),
        };
      })
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!farmId) {
      toast.error("Please select a farm.");
      return;
    }

    if (items.length === 0 || items.some((item) => !item.service_id)) {
      toast.error("Please select a service for every item.");
      return;
    }

    if (
      items.some(
        (item) =>
          item.quantity <= 0 ||
          item.unit_price < 0 ||
          !Number.isFinite(item.quantity) ||
          !Number.isFinite(item.unit_price)
      )
    ) {
      toast.error("Please enter valid quantities and prices.");
      return;
    }

    if (discountAmount > subtotal) {
      toast.error("Discount cannot exceed the subtotal.");
      return;
    }

    try {
      setSubmitting(true);

      const saleItems: ServiceSaleItemInput[] = items.map((item) => ({
        service_id: item.service_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
      }));

      await createServiceSale({
        farm_id: farmId,
        customer_name: customerName.trim() || null,
        customer_phone: customerPhone.trim() || null,
        discount_amount: discountAmount,
        notes: notes.trim() || null,
        items: saleItems,
      });

      toast.success("Service sale created successfully.");
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create service sale."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-MW", {
      style: "currency",
      currency: "MWK",
      maximumFractionDigits: 2,
    }).format(amount);

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-green-900";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

  const loading = farmsLoading || servicesLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
              <Receipt className="h-5 w-5 text-green-700 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                New Service Sale
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Record services provided to a customer
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-green-600" />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">

              {/* Farm */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                  <MapPin size={17} className="text-green-600" />
                  Farm Information
                </h3>

                <label className={labelClass}>
                  Select Farm <span className="text-red-500">*</span>
                </label>

                <select
                  value={farmId}
                  onChange={(e) => setFarmId(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="">Select a farm</option>
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name} 
                    </option>
                  ))}
                </select>

                {farms.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No active farms available. Please register or activate a farm first.
                  </p>
                )}
              </section>

              {/* Customer */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                  <User size={17} className="text-green-600" />
                  Customer Information
                  <span className="text-xs font-normal text-gray-400">
                    (Optional)
                  </span>
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Customer Name</label>
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter customer name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <input
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Enter phone number"
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Services */}
              <section>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                    <BriefcaseBusiness size={17} className="text-green-600" />
                    Services
                  </h3>

                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-1.5 rounded-lg bg-green-700 px-3 py-2 text-xs font-medium text-white hover:bg-green-800"
                  >
                    <Plus size={15} />
                    Add Service
                  </button>
                </div>

                {items.map((item, index) => (
                  <div
                    key={index}
                    className="mb-3 rounded-xl border border-gray-200 p-3 dark:border-gray-700 sm:p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500">
                        SERVICE {index + 1}
                      </span>

                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-3">
                        <label className={labelClass}>
                          Service <span className="text-red-500">*</span>
                        </label>

                        <select
                          value={item.service_id}
                          onChange={(e) =>
                            updateItem(index, "service_id", e.target.value)
                          }
                          required
                          className={inputClass}
                        >
                          <option value="">Select a service</option>
                          {activeServices.map((service) => (
                            <option key={service.id} value={service.id}>
                              {service.name} 
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelClass}>Quantity</label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(index, "quantity", e.target.value)
                          }
                          required
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Unit Price (MWK)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e) =>
                            updateItem(index, "unit_price", e.target.value)
                          }
                          required
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Line Total</label>
                        <div className={`${inputClass} bg-gray-50 font-semibold dark:bg-gray-800`}>
                          {formatCurrency(item.quantity * item.unit_price)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {activeServices.length === 0 && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
                    No active services available. Please create or activate a service first.
                  </p>
                )}
              </section>

              {/* Discount and notes */}
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Discount (MWK)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Notes</label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional information"
                    className={inputClass}
                  />
                </div>
              </section>

              {/* Summary */}
              <section className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/70">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>Discount</span>
                    <span>- {formatCurrency(discountAmount)}</span>
                  </div>

                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-white">
                    <span>Total</span>
                    <span className="text-green-700 dark:text-green-400">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse gap-2 border-t border-gray-200 p-4 sm:flex-row sm:justify-end sm:px-6 dark:border-gray-800">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loading ||
                  farms.length === 0 ||
                  activeServices.length === 0
                }
                className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Create Service Sale
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateServiceSaleModal;
