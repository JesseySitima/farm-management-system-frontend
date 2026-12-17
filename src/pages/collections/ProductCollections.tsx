import { useMemo, useState } from "react";
import {
  RefreshCw,
  Plus,
  Package,
  CheckCircle,
  XCircle,
  SlidersHorizontal,
} from "lucide-react";

import { useProductCollections } from "../../hooks/useProductCollections";
import CreateProductCollectionModal from "./components/CreateProductCollectionModal";
import ViewProductCollectionModal from "./components/ViewProductCollectionModal";

import DataFilters, {
  type FilterDefinition,
} from "../../components/DataFilters";

import TableActions from "../../components/TableActions";

const ProductCollections = () => {
  const { collections, loading, error, fetchCollections } =
    useProductCollections();

  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedQuality, setSelectedQuality] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selectedCollection, setSelectedCollection] = useState<
    (typeof collections)[number] | null
  >(null);

  // BUILD FILTER OPTIONS
  const filterDefinitions: FilterDefinition[] = useMemo(() => {
    const farms = Array.from(
      new Map(
        collections
          .filter((item) => item.farm_id && item.farms?.name)
          .map((item) => [
            item.farm_id,
            {
              label: item.farms!.name,
              value: item.farm_id,
            },
          ]),
      ).values(),
    );

    const products = Array.from(
      new Map(
        collections
          .filter((item) => item.product_id && item.products?.name)
          .map((item) => [
            item.product_id,
            {
              label: item.products!.name,
              value: item.product_id,
            },
          ]),
      ).values(),
    );

    const qualities = Array.from(
      new Set(
        collections
          .map((item) => item.quality_grade)
          .filter((value): value is string => Boolean(value)),
      ),
    ).map((quality) => ({
      label: quality,
      value: quality,
    }));

    return [
      {
        key: "farm",
        label: "Farm",
        placeholder: "All farms",
        options: farms,
      },
      {
        key: "product",
        label: "Product",
        placeholder: "All products",
        options: products,
      },
      {
        key: "quality",
        label: "Quality",
        placeholder: "All grades",
        options: qualities,
      },
    ];
  }, [collections]);

  // SEARCH AND FILTER COLLECTIONS
  const filteredCollections = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return collections.filter((collection) => {
      const matchesSearch =
        !term ||
        [
          collection.products?.name,
          collection.products?.product_code,
          collection.farms?.name,
          collection.livestock?.animal_code,
          collection.livestock_flocks?.flock_code,
          collection.quality_grade,
          collection.species?.name,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));

      const matchesFarm = !selectedFarm || collection.farm_id === selectedFarm;

      const matchesProduct =
        !selectedProduct || collection.product_id === selectedProduct;

      const matchesQuality =
        !selectedQuality || collection.quality_grade === selectedQuality;

      const matchesDateFrom =
        !dateFrom || collection.collection_date >= dateFrom;

      const matchesDateTo = !dateTo || collection.collection_date <= dateTo;

      return (
        matchesSearch &&
        matchesFarm &&
        matchesProduct &&
        matchesQuality &&
        matchesDateFrom &&
        matchesDateTo
      );
    });
  }, [
    collections,
    searchTerm,
    selectedFarm,
    selectedProduct,
    selectedQuality,
    dateFrom,
    dateTo,
  ]);

  // DAILY STATISTICS
  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const todayCollections = collections.filter(
    (item) => item.collection_date === todayDate,
  );

  const todayTotalQuantity = todayCollections.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  const todayRejectedQuantity = todayCollections.reduce(
    (total, item) => total + Number(item.rejected_quantity || 0),
    0,
  );

  const todayAcceptedQuantity = todayTotalQuantity - todayRejectedQuantity;

  // ACTIVE FILTER COUNT
  const activeFilterCount = [
    selectedFarm,
    selectedProduct,
    selectedQuality,
    dateFrom,
    dateTo,
  ].filter(Boolean).length;

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedFarm("");
    setSelectedProduct("");
    setSelectedQuality("");
    setDateFrom("");
    setDateTo("");
  };

  // HANDLE FILTER CHANGES
  const handleFilterChange = (key: string, value: string) => {
    switch (key) {
      case "farm":
        setSelectedFarm(value);
        break;
      case "product":
        setSelectedProduct(value);
        break;
      case "quality":
        setSelectedQuality(value);
        break;
    }
  };

  // FORMAT DATE
  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString();

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Product Collections
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track and manage products collected across your farms.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchCollections}
            disabled={loading}
            title="Refresh collections"
            className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
          >
            <Plus size={17} />
            Record Collection
          </button>
        </div>
      </div>

      {/* TODAY'S SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* TOTAL COLLECTED */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Collected Today
              </p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {todayTotalQuantity.toLocaleString()}
              </h3>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
              <Package size={22} />
            </div>
          </div>
        </div>

        {/* ACCEPTED */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Accepted Today
              </p>

              <h3 className="mt-2 text-2xl font-bold text-green-600 dark:text-green-400">
                {todayAcceptedQuantity.toLocaleString()}
              </h3>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600 dark:bg-green-900/20 dark:text-green-400">
              <CheckCircle size={22} />
            </div>
          </div>
        </div>

        {/* REJECTED */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Rejected Today
              </p>

              <h3 className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
                {todayRejectedQuantity.toLocaleString()}
              </h3>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600 dark:bg-red-900/20 dark:text-red-400">
              <XCircle size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* COLLECTION HISTORY */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {/* TABLE HEADER AND FILTERS */}
        <div className="space-y-4 border-b border-gray-200 p-4 dark:border-gray-800">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Collection History
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Showing {filteredCollections.length} of {collections.length}{" "}
                records
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((previous) => !previous)}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                showFilters || activeFilterCount > 0
                  ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-900/20 dark:text-green-400"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              <SlidersHorizontal size={16} />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-xs text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <DataFilters
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search by product, farm or source..."
            filters={filterDefinitions}
            filterValues={{
              farm: selectedFarm,
              product: selectedProduct,
              quality: selectedQuality,
            }}
            onFilterChange={handleFilterChange}
            advancedFiltersOpen={showFilters}
            showDateRange
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onClear={clearFilters}
          />
        </div>

        {/* ERROR STATE */}
        {error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>

            <button
              type="button"
              onClick={fetchCollections}
              className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading collections...
          </div>
        ) : filteredCollections.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={30} className="mx-auto mb-3 text-gray-400" />

            <p className="font-medium text-gray-700 dark:text-gray-200">
              No collections found
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          /* COLLECTION TABLE */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Date
                  </th>

                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Product
                  </th>

                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Farm
                  </th>

                  <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">
                    Total
                  </th>

                  <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">
                    Accepted
                  </th>

                  <th className="hidden whitespace-nowrap px-5 py-3 text-right font-semibold lg:table-cell">
                    Rejected
                  </th>

                  <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredCollections.map((collection) => {
                  const total = Number(collection.quantity || 0);
                  const rejected = Number(collection.rejected_quantity || 0);
                  const accepted = total - rejected;
                 

                  return (
                    <tr
                      key={collection.id}
                      className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-800/40"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                        {formatDate(collection.collection_date)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {collection.products?.name || "—"}
                        </p>

                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                          {collection.species?.name || "—"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                        {collection.farms?.name || "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-900 dark:text-gray-100">
                        {total.toLocaleString()} 
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-green-600 dark:text-green-400">
                        {accepted.toLocaleString()} 
                      </td>

                      <td className="hidden whitespace-nowrap px-5 py-4 text-right font-medium text-red-600 dark:text-red-400 lg:table-cell">
                        {rejected.toLocaleString()} 
                      </td>

                      <td className="px-5 py-4">
                        <TableActions
                          onView={() => setSelectedCollection(collection)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        {!loading && !error && filteredCollections.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Displaying {filteredCollections.length} collection records
            </p>
          </div>
        )}
      </div>

      {/* CREATE COLLECTION MODAL */}
      {showCreateModal && (
        <CreateProductCollectionModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchCollections}
        />
      )}

      {/* VIEW COLLECTION MODAL */}
      {selectedCollection && (
        <ViewProductCollectionModal
          collection={selectedCollection}
          onClose={() => setSelectedCollection(null)}
        />
      )}
    </div>
  );
};

export default ProductCollections;
