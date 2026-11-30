import { useMemo, useState } from "react";
import {
  Activity,
  Mars,
  PawPrint,
  Plus,
  RefreshCw,
  Search,
  Venus,
} from "lucide-react";

import { useLivestock } from "../../hooks/useLivestock";
import type { Livestock } from "../../services/livestock";
import RegisterLivestockModal from "./components/CreateLivestockModal";
import EditLivestockModal from "./components/EditLivestockModal";
import ViewLivestockModal from "./components/ViewLivestockModal";
import TableActions from "../../components/TableActions";
import { toast } from "sonner";
import { deleteLivestock } from "../../services/livestock";
import ConfirmDialog from "../../components/ConfirmDialog";

function LivestockPage() {
  const { livestock, loading, error, fetchLivestock } = useLivestock();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Livestock | null>(null);
  const [animalToEdit, setAnimalToEdit] = useState<Livestock | null>(null);
  const [animalToDelete, setAnimalToDelete] = useState<Livestock | null>(null);
  const [deleting, setDeleting] = useState(false);
  const filteredLivestock = useMemo(() => {
    return livestock.filter((animal) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        animal.animal_code.toLowerCase().includes(search) ||
        animal.species?.name?.toLowerCase().includes(search) ||
        animal.breed?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" || animal.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [livestock, searchTerm, statusFilter]);

  const totalAnimals = livestock.length;
  const activeAnimals = livestock.filter(
    (animal) => animal.status === "active",
  ).length;
  const maleAnimals = livestock.filter(
    (animal) => animal.sex === "male",
  ).length;
  const femaleAnimals = livestock.filter(
    (animal) => animal.sex === "female",
  ).length;

  const formatDate = (date: string | null) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString();
  };

  const handleDeleteAnimal = async () => {
    if (!animalToDelete) return;

    try {
      setDeleting(true);

      await deleteLivestock(animalToDelete.id);

      toast.success("Animal deleted successfully.");

      setAnimalToDelete(null);
      await fetchLivestock();
    } catch (err) {
      const error = err as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      toast.error(
        error.response?.data?.message ||
          "Failed to delete animal. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Livestock Management
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Register and manage individually tracked farm animals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRegisterModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700"
        >
          <Plus size={18} />
          Register Animal
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Animals
              </p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {totalAnimals}
              </h3>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <PawPrint size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Active Animals
              </p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {activeAnimals}
              </h3>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <Activity size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Male Animals
              </p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {maleAnimals}
              </h3>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Mars size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Female Animals
              </p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {femaleAnimals}
              </h3>
            </div>

            <div className="rounded-lg bg-pink-100 p-3 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400">
              <Venus size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* LIVESTOCK TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        {/* TABLE FILTERS */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search animal code, species or breed..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              onClick={() => fetchLivestock()}
              title="Refresh livestock"
              className="rounded-lg border border-gray-300 p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4">Animal Code</th>
                <th className="px-6 py-4">Species</th>
                <th className="px-6 py-4">Breed</th>
                <th className="px-6 py-4">Sex</th>
                <th className="px-6 py-4">Date of Birth</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-gray-500 dark:text-gray-400"
                  >
                    Loading livestock...
                  </td>
                </tr>
              ) : filteredLivestock.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-gray-500 dark:text-gray-400"
                  >
                    No livestock found.
                  </td>
                </tr>
              ) : (
                filteredLivestock.map((animal) => (
                  <tr
                    key={animal.id}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {animal.animal_code}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-700 dark:text-gray-300">
                      {animal.species?.name || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600 dark:text-gray-400">
                      {animal.breed || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 capitalize text-gray-600 dark:text-gray-400">
                      {animal.sex}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-gray-600 dark:text-gray-400">
                      {formatDate(animal.date_of_birth)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                          animal.status === "active"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {animal.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <TableActions
                        onView={() => setSelectedAnimal(animal)}
                        onEdit={() => setAnimalToEdit(animal)}
                        onDelete={() => setAnimalToDelete(animal)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div className="border-t border-gray-200 px-6 py-4 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          Showing {filteredLivestock.length} of {totalAnimals} animals
        </div>
      </div>

      {/* REGISTER MODAL */}
      {showRegisterModal && (
        <RegisterLivestockModal
          onClose={() => setShowRegisterModal(false)}
          onSuccess={() => {
            setShowRegisterModal(false);
            fetchLivestock();
          }}
        />
      )}

      {/* VIEW MODAL */}
      {selectedAnimal && (
        <ViewLivestockModal
          animal={selectedAnimal}
          onClose={() => setSelectedAnimal(null)}
        />
      )}

      {/* EDIT MODAL */}
      {animalToEdit && (
        <EditLivestockModal
          animal={animalToEdit}
          onClose={() => setAnimalToEdit(null)}
          onSuccess={() => {
            setAnimalToEdit(null);
            fetchLivestock();
          }}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {animalToDelete && (
        <ConfirmDialog
          title="Delete Animal"
          message={`Are you sure you want to delete animal ${animalToDelete.animal_code}? This action cannot be undone.`}
          confirmText="Delete Animal"
          variant="danger"
          loading={deleting}
          onCancel={() => setAnimalToDelete(null)}
          onConfirm={handleDeleteAnimal}
        />
      )}
    </div>
  );
}

export default LivestockPage;
