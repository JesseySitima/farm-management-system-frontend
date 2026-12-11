
import { useMemo, useState } from "react";
import {
  Beef,
  Plus,
  Search,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import RegisterFlockModal from "./components/CreateFlockModal";
import ViewFlockModal from "./components/ViewFlockModal";
import EditFlockModal from "./components/EditFlockModal";

import { useLivestockFlocks } from "../../hooks/useLivestockFlocks";

import {
  deleteLivestockFlock,
  type LivestockFlock,
} from "../../services/livestockFlocks";

import TableActions from "../../components/TableActions";
import ConfirmDialog from "../../components/ConfirmDialog";

const Flocks = () => {
  const { flocks, loading, error, fetchFlocks } = useLivestockFlocks();

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [viewFlock, setViewFlock] = useState<LivestockFlock | null>(null);
  const [editFlock, setEditFlock] = useState<LivestockFlock | null>(null);
  const [deleteFlock, setDeleteFlock] = useState<LivestockFlock | null>(null);

  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [farmFilter, setFarmFilter] = useState("all");
  const [speciesFilter, setSpeciesFilter] = useState("all");

  // FILTER OPTIONS
  const farmOptions = useMemo(() => {
    const farms = new Map<string, string>();

    flocks.forEach((flock) => {
      if (flock.farm_id) {
        farms.set(flock.farm_id, flock.farms?.name || "Unknown Farm");
      }
    });

    return Array.from(farms.entries()).sort((a, b) =>
      a[1].localeCompare(b[1]),
    );
  }, [flocks]);

  const speciesOptions = useMemo(() => {
    const species = new Map<string, string>();

    flocks.forEach((flock) => {
      if (flock.species_id) {
        species.set(
          flock.species_id,
          flock.species?.name || "Unknown Species",
        );
      }
    });

    return Array.from(species.entries()).sort((a, b) =>
      a[1].localeCompare(b[1]),
    );
  }, [flocks]);

  // FILTERED ANIMAL GROUPS
  const filteredFlocks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return flocks.filter((flock) => {
      const matchesSearch =
        !query ||
        [
          flock.flock_code,
          flock.species?.name,
          flock.farms?.name,
          flock.breed,
          flock.purpose,
        ].some((value) => value?.toLowerCase().includes(query));

      const matchesFarm =
        farmFilter === "all" || flock.farm_id === farmFilter;

      const matchesSpecies =
        speciesFilter === "all" || flock.species_id === speciesFilter;

      return matchesSearch && matchesFarm && matchesSpecies;
    });
  }, [flocks, search, farmFilter, speciesFilter]);

  // DELETE GROUP
  const handleDeleteFlock = async () => {
    if (!deleteFlock) return;

    try {
      setActionLoading(true);

      await deleteLivestockFlock(deleteFlock.id);

      toast.success("Animal group deleted successfully.");

      setDeleteFlock(null);

      await fetchFlocks();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete animal group.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // REFRESH AFTER REGISTRATION
  const handleRegisterSuccess = () => {
    setShowRegisterModal(false);
    fetchFlocks();
  };

  // REFRESH AFTER UPDATE
  const handleEditSuccess = () => {
    setEditFlock(null);
    fetchFlocks();
  };

  // REFRESH PAGE
  const handleRefresh = async () => {
    try {
      await fetchFlocks();
      toast.success("Animal groups refreshed.");
    } catch {
      toast.error("Failed to refresh animal groups.");
    }
  };

  // SAFE NUMBER FORMATTING
  const formatQuantity = (quantity: number | null | undefined) => {
    return Number(quantity || 0).toLocaleString();
  };

  return (
    <div className="space-y-5 p-4 md:p-6">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Poutry Groups
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Register and manage animal groups across your farms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowRegisterModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
          >
            <Plus size={18} />
            Register Animal Group
          </button>
        </div>
      </div>

      {/* ANIMAL GROUPS TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">

        {/* SEARCH AND FILTERS */}
        <div className="grid grid-cols-1 gap-3 border-b border-gray-200 p-4 sm:grid-cols-2 xl:grid-cols-3 dark:border-gray-800">

          {/* SEARCH */}
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search animal groups..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900"
            />
          </div>

          {/* FARM FILTER */}
          <select
            value={farmFilter}
            onChange={(event) => setFarmFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <option value="all">All Farms</option>

            {farmOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          {/* SPECIES FILTER */}
          <select
            value={speciesFilter}
            onChange={(event) => setSpeciesFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <option value="all">All Species</option>

            {speciesOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {/* RESULTS COUNT */}
        {!loading && !error && (
          <div className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-semibold text-gray-800 dark:text-gray-200">
              {filteredFlocks.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800 dark:text-gray-200">
              {flocks.length}
            </span>{" "}
            Poutry groups
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12">
            <Loader2
              size={28}
              className="animate-spin text-green-600"
            />

            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Loading animal groups...
            </p>
          </div>
        ) : error ? (
          /* ERROR */
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : filteredFlocks.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="rounded-full bg-green-50 p-4 dark:bg-green-900/20">
              <Beef
                size={30}
                className="text-green-700 dark:text-green-400"
              />
            </div>

            <h3 className="mt-4 font-semibold text-gray-800 dark:text-gray-200">
              {flocks.length === 0
                ? "No animal groups registered"
                : "No matching groups found"}
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
              {flocks.length === 0
                ? "Register your first animal group to start managing your livestock."
                : "Try changing your search or filters to find animal groups."}
            </p>

            {flocks.length === 0 && (
              <button
                type="button"
                onClick={() => setShowRegisterModal(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
              >
                <Plus size={16} />
                Register First Group
              </button>
            )}
          </div>
        ) : (
          /* ANIMAL GROUPS TABLE */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    Poutry Group
                  </th>

                  <th className="px-4 py-3 font-semibold sm:px-5">
                    Farm
                  </th>

                 

                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    Male
                  </th>

                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    Female
                  </th>

                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    Total
                  </th>

                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredFlocks.map((flock) => (
                  <tr
                    key={flock.id}
                    className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/40"
                  >
                    {/* GROUP */}
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <Beef size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-gray-100">
                            {flock.species?.name || "Unknown Species"}
                          </p>

                          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                            {flock.flock_code}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* FARM */}
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 sm:px-5">
                      {flock.farms?.name || "—"}
                    </td>

                 

                    {/* MALE */}
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-gray-700 dark:text-gray-300 sm:px-5">
                      {formatQuantity(flock.male_quantity)}
                    </td>

                    {/* FEMALE */}
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-gray-700 dark:text-gray-300 sm:px-5">
                      {formatQuantity(flock.female_quantity)}
                    </td>

                    {/* TOTAL */}
                    <td className="px-4 py-3 text-right sm:px-5">
                      <span className="font-bold tabular-nums text-gray-900 dark:text-gray-100">
                        {formatQuantity(flock.total_quantity)}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="inline-flex justify-end">
                        <TableActions
                          onView={() => setViewFlock(flock)}
                          onEdit={() => setEditFlock(flock)}
                          onDelete={() => setDeleteFlock(flock)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        {!loading && !error && filteredFlocks.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-4 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800 dark:text-gray-400">
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <span>
                Male:{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {filteredFlocks
                    .reduce(
                      (total, flock) =>
                        total + Number(flock.male_quantity || 0),
                      0,
                    )
                    .toLocaleString()}
                </span>
              </span>

              <span>
                Female:{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {filteredFlocks
                    .reduce(
                      (total, flock) =>
                        total + Number(flock.female_quantity || 0),
                      0,
                    )
                    .toLocaleString()}
                </span>
              </span>

              <span>
                Total animals:{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {filteredFlocks
                    .reduce(
                      (total, flock) =>
                        total + Number(flock.total_quantity || 0),
                      0,
                    )
                    .toLocaleString()}
                </span>
              </span>
            </div>

            <span>Animal Group Management</span>
          </div>
        )}
      </div>

      {/* REGISTER GROUP MODAL */}
      {showRegisterModal && (
        <RegisterFlockModal
          onClose={() => setShowRegisterModal(false)}
          onSuccess={handleRegisterSuccess}
        />
      )}

      {/* VIEW GROUP MODAL */}
      {viewFlock && (
        <ViewFlockModal
          flock={viewFlock}
          onClose={() => setViewFlock(null)}
        />
      )}

      {/* EDIT GROUP MODAL */}
      {editFlock && (
        <EditFlockModal
          flock={editFlock}
          onClose={() => setEditFlock(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {deleteFlock && (
        <ConfirmDialog
          title="Delete Animal Group"
          message={`Are you sure you want to delete animal group "${deleteFlock.flock_code}"? This action cannot be undone.`}
          confirmText="Delete Group"
          variant="danger"
          loading={actionLoading}
          onCancel={() => setDeleteFlock(null)}
          onConfirm={handleDeleteFlock}
        />
      )}
    </div>
  );
};

export default Flocks;
