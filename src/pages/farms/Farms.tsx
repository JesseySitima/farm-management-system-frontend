
import { useMemo, useState } from 'react'
import {
  Building2,
  MapPin,
  Plus,
  Pencil,
  Eye,
  Search,
  CheckCircle,
  XCircle,
  RefreshCw,
  Filter,
} from 'lucide-react'

import { useFarms } from '../../hooks/useFarms'
import type { Farm, FarmStatus } from '../../services/farms'

import CreateFarmModal from './components/CreateFarmModal'
import EditFarmModal from './components/EditFarmModal'
import ViewFarmModal from './components/ViewFarmModal'
import ConfirmDialog from '../../components/ConfirmDialog'

function FarmsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null)
  const [viewFarm, setViewFarm] = useState<Farm | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<FarmStatus>('all')

  const [confirmAction, setConfirmAction] = useState<{
    farm: Farm
    action: 'deactivate' | 'reactivate'
  } | null>(null)

  const [actionLoading, setActionLoading] = useState(false)

  const {
    farms,
    loading,
    error,
    fetchFarms,
    deactivateFarm,
    reactivateFarm,
  } = useFarms(statusFilter)

  // SEARCH FARMS
  const filteredFarms = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    if (!search) return farms

    return farms.filter((farm) =>
      [
        farm.name,
        farm.farm_code,
        farm.location,
        farm.district,
        farm.region,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(search))
    )
  }, [farms, searchTerm])

  // STATISTICS
  const totalFarms = farms.length
  const activeFarms = farms.filter((farm) => farm.is_active).length
  const inactiveFarms = farms.filter((farm) => !farm.is_active).length

  // CHANGE FARM STATUS
  const handleStatusChange = async () => {
    if (!confirmAction) return

    try {
      setActionLoading(true)

      if (confirmAction.action === 'deactivate') {
        await deactivateFarm(confirmAction.farm.id)
      } else {
        await reactivateFarm(confirmAction.farm.id)
      }

      setConfirmAction(null)
    } catch (err) {
      const apiError = err as {
        response?: { data?: { message?: string } }
      }

      // The service hook may expose the backend error through the API.
      // Show a clear fallback if no message is available.
      console.error('Farm status update failed:', err)
      window.alert(
        apiError.response?.data?.message ||
        'Unable to update the farm status.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADING */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Farm Administration
          </p>

          <h1 className="text-2xl font-bold text-gray-900">
            Farms
          </h1>

          <p className="mt-1 text-gray-500">
            Manage registered farms and their information.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add New Farm
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Farms</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">
                {totalFarms}
              </h3>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <Building2 size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Farms</p>
              <h3 className="mt-2 text-2xl font-bold text-green-700">
                {activeFarms}
              </h3>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <CheckCircle size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inactive Farms</p>
              <h3 className="mt-2 text-2xl font-bold text-red-600">
                {inactiveFarms}
              </h3>
            </div>

            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <XCircle size={22} />
            </div>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row">

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by farm name, code, location or district..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-500" />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as FarmStatus)
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
          >
            <option value="all">All Farms</option>
            <option value="active">Active Farms</option>
            <option value="inactive">Inactive Farms</option>
          </select>
        </div>

        <button
          onClick={() => fetchFarms()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>

      </div>

      {/* FARMS TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Registered Farms
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Showing {filteredFarms.length} of {farms.length} farms
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading farms...
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={() => fetchFarms()}
              className="mt-3 text-sm font-medium text-green-700 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : filteredFarms.length === 0 ? (
          <div className="py-16 text-center">
            <Building2 size={36} className="mx-auto text-gray-300" />

            <h3 className="mt-3 font-medium text-gray-800">
              No farms found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {searchTerm
                ? 'Try changing your search term.'
                : 'Start by registering your first farm.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                    Farm Name
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                    Farm Code
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                    Location
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                    District
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                    Size
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredFarms.map((farm) => (
                  <tr key={farm.id} className="hover:bg-gray-50">

                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-900">
                        {farm.name}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {farm.farm_code}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={15} className="text-gray-400" />
                        {farm.location}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {farm.district || '—'}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {farm.size
                        ? `${farm.size} ${farm.size_unit || ''}`
                        : '—'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          farm.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {farm.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">

                        <button
                          title="View farm"
                          onClick={() => setViewFarm(farm)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit farm"
                          onClick={() => setSelectedFarm(farm)}
                          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Pencil size={17} />
                        </button>

                        {farm.is_active ? (
                          <button
                            title="Deactivate farm"
                            onClick={() =>
                              setConfirmAction({
                                farm,
                                action: 'deactivate',
                              })
                            }
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <XCircle size={17} />
                          </button>
                        ) : (
                          <button
                            title="Reactivate farm"
                            onClick={() =>
                              setConfirmAction({
                                farm,
                                action: 'reactivate',
                              })
                            }
                            className="rounded-lg p-2 text-green-700 hover:bg-green-50"
                          >
                            <RefreshCw size={17} />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

      {/* CREATE FARM MODAL */}
      {showCreateModal && (
        <CreateFarmModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false)
            fetchFarms()
          }}
        />
      )}

      {/* EDIT FARM MODAL */}
      {selectedFarm && (
        <EditFarmModal
          farm={selectedFarm}
          onClose={() => setSelectedFarm(null)}
          onSuccess={() => {
            setSelectedFarm(null)
            fetchFarms()
          }}
        />
      )}

      {/* VIEW FARM MODAL */}
      {viewFarm && (
        <ViewFarmModal
          farm={viewFarm}
          onClose={() => setViewFarm(null)}
        />
      )}

      {/* CONFIRM STATUS CHANGE */}
      {confirmAction && (
        <ConfirmDialog
          title={
            confirmAction.action === 'deactivate'
              ? 'Deactivate Farm'
              : 'Reactivate Farm'
          }
          message={
            confirmAction.action === 'deactivate'
              ? `Are you sure you want to deactivate "${confirmAction.farm.name}"? It will no longer be available for new operational activities, but its historical records will be retained.`
              : `Are you sure you want to reactivate "${confirmAction.farm.name}"?`
          }
          confirmText={
            confirmAction.action === 'deactivate'
              ? 'Deactivate Farm'
              : 'Reactivate Farm'
          }
          variant={
            confirmAction.action === 'deactivate'
              ? 'danger'
              : 'success'
          }
          loading={actionLoading}
          onCancel={() => setConfirmAction(null)}
          onConfirm={handleStatusChange}
        />
      )}

    </div>
  )
}

export default FarmsPage
