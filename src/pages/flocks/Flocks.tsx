
import { useState } from "react";
import RegisterFlockModal from "./components/CreateFlockModal";
import { useLivestockFlocks } from "../../hooks/useLivestockFlocks";
import { Beef, Activity, Users, Mars, Venus, Plus } from "lucide-react";

const Flocks = () => {
  const { flocks, loading, error, fetchFlocks } = useLivestockFlocks();
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const totalFlocks = flocks.length;

  const activeFlocks = flocks.filter(
    (flock) => flock.status === "active",
  ).length;

  const totalAnimals = flocks.reduce(
    (total, flock) => total + flock.total_quantity,
    0,
  );

  const totalMales = flocks.reduce(
    (total, flock) => total + (flock.male_quantity || 0),
    0,
  );

  const totalFemales = flocks.reduce(
    (total, flock) => total + (flock.female_quantity || 0),
    0,
  );

  const stats = [
    {
      label: "Total Flocks",
      value: totalFlocks,
      icon: Beef,
    },
    {
      label: "Active Flocks",
      value: activeFlocks,
      icon: Activity,
    },
    {
      label: "Total Animals",
      value: totalAnimals,
      icon: Users,
    },
    {
      label: "Male Animals",
      value: totalMales,
      icon: Mars,
    },
    {
      label: "Female Animals",
      value: totalFemales,
      icon: Venus,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Livestock Flocks
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage poultry and other flock-managed livestock.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRegisterModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800"
        >
          <Plus size={18} />
          Register Flock
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.label}
                </p>
                <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
                  <Icon size={19} className="text-green-700 dark:text-green-400" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {loading ? "—" : stat.value.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      {/* Flocks table */}
      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Registered Flocks
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              All flock-managed livestock across your farms.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchFlocks}
            disabled={loading}
            className="text-sm font-medium text-green-700 hover:text-green-800 disabled:opacity-50 dark:text-green-400 dark:hover:text-green-300"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading livestock flocks...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            <button
              type="button"
              onClick={fetchFlocks}
              className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : flocks.length === 0 ? (
          <div className="p-10 text-center">
            <Beef size={32} className="mx-auto text-gray-300 dark:text-gray-600" />
            <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              No livestock flocks registered yet.
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Register your first flock to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Flock Code</th>
                  <th className="px-5 py-3 font-medium">Species</th>
                  <th className="px-5 py-3 font-medium">Farm</th>
                  <th className="px-5 py-3 font-medium">Breed</th>
                  <th className="px-5 py-3 font-medium">Purpose</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Males</th>
                  <th className="px-5 py-3 font-medium">Females</th>
                  <th className="px-5 py-3 font-medium">Date Established</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {flocks.map((flock) => (
                  <tr
                    key={flock.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {flock.flock_code}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.species?.name || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.farms?.name || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.breed || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.purpose || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.total_quantity.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.male_quantity.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.female_quantity.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {flock.date_established
                        ? new Date(flock.date_established).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          flock.status === "active"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {flock.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Register Flock Modal */}
      {showRegisterModal && (
        <RegisterFlockModal
          onClose={() => setShowRegisterModal(false)}
          onSuccess={() => {
            setShowRegisterModal(false);
            fetchFlocks();
          }}
        />
      )}
    </div>
  );
};

export default Flocks;
