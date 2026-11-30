
import { useMemo, useState } from 'react'
import {
  Bird,
  Users,
  User,
  Plus,
  Search,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'

import { useSpecies } from '../../hooks/useSpecies'
import type { Species } from '../../services/species'

import CreateSpeciesModal from './components/CreateSpeciesModal'
import ViewSpeciesModal from './components/ViewSpeciesModal'
import EditSpeciesModal from './components/EditSpeciesModal'

import TableActions from '../../components/TableActions'
import ConfirmDialog from '../../components/ConfirmDialog'

function SpeciesPage() {
  const {
    species,
    loading,
    error,
    fetchSpecies,
    removeSpecies,
  } = useSpecies()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null)

  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const [deleting, setDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const individualCount = species.filter(
    (item) => item.management_type === 'individual'
  ).length

  const flockCount = species.filter(
    (item) => item.management_type === 'flock'
  ).length

  const filteredSpecies = useMemo(() => {
    return species.filter((item) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        item.name.toLowerCase().includes(search) ||
        item.code.toLowerCase().includes(search) ||
        item.management_type.toLowerCase().includes(search) ||
        (item.description || '').toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.is_active) ||
        (statusFilter === 'inactive' && !item.is_active)

      return matchesSearch && matchesStatus
    })
  }, [species, searchTerm, statusFilter])

  const handleView = (item: Species) => {
    setSelectedSpecies(item)
    setShowViewModal(true)
  }

  const handleEdit = (item: Species) => {
    setSelectedSpecies(item)
    setShowEditModal(true)
  }

  const handleDeleteClick = (item: Species) => {
    setSelectedSpecies(item)
    setShowDeleteDialog(true)
  }

  const handleDelete = async () => {
    if (!selectedSpecies) return

    try {
      setDeleting(true)

      await removeSpecies(selectedSpecies.id)

      toast.success('Species deleted successfully.')

      setShowDeleteDialog(false)
      setSelectedSpecies(null)
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to delete species. Please try again.'

      toast.error(message)
    } finally {
      setDeleting(false)
    }
  }

  const handleRefresh = async () => {
    await fetchSpecies()
    toast.success('Species list refreshed.')
  }

  const handleCreateSuccess = async () => {
    await fetchSpecies()
    setShowCreateModal(false)
  }

  const handleEditSuccess = async () => {
    await fetchSpecies()
    setShowEditModal(false)
    setSelectedSpecies(null)
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Species Management
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage the livestock species registered across your farms.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800"
        >
          <Plus size={18} />
          Add Species
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Species
            </p>
            <Bird className="text-green-700 dark:text-green-500" size={22} />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
            {loading ? '—' : species.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Individual Managed
            </p>
            <User className="text-blue-600 dark:text-blue-400" size={22} />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
            {loading ? '—' : individualCount}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Flock Managed
            </p>
            <Users className="text-orange-600 dark:text-orange-400" size={22} />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
            {loading ? '—' : flockCount}
          </p>
        </div>
      </div>

      {/* Species table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-5 py-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Registered Species
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              All livestock species currently registered in the system.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-5 dark:border-gray-800 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search species, code or management type..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading species...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-red-600 dark:text-red-400">
            {error}
            <button
              type="button"
              onClick={fetchSpecies}
              className="ml-2 font-medium underline"
            >
              Try again
            </button>
          </div>
        ) : filteredSpecies.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            {species.length === 0
              ? 'No species have been registered yet.'
              : 'No species match your search or selected filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Species</th>
                  <th className="px-5 py-3 font-semibold">Code</th>
                  <th className="px-5 py-3 font-semibold">Management</th>
                  <th className="px-5 py-3 font-semibold">Description</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredSpecies.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {item.name}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {item.code}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.management_type === 'flock'
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}
                      >
                        {item.management_type === 'flock'
                          ? 'Flock'
                          : 'Individual'}
                      </span>
                    </td>

                    <td className="max-w-xs truncate px-5 py-4 text-gray-600 dark:text-gray-300">
                      {item.description || '—'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.is_active
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <TableActions
                        onView={() => handleView(item)}
                        onEdit={() => handleEdit(item)}
                        onDelete={() => handleDeleteClick(item)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredSpecies.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Showing {filteredSpecies.length} of {species.length} species
          </div>
        )}
      </div>

      {/* Create Species Modal */}
      {showCreateModal && (
        <CreateSpeciesModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View Species Modal */}
      {showViewModal && selectedSpecies && (
        <ViewSpeciesModal
          species={selectedSpecies}
          onClose={() => {
            setShowViewModal(false)
            setSelectedSpecies(null)
          }}
        />
      )}

      {/* Edit Species Modal */}
      {showEditModal && selectedSpecies && (
        <EditSpeciesModal
          species={selectedSpecies}
          onClose={() => {
            setShowEditModal(false)
            setSelectedSpecies(null)
          }}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteDialog && selectedSpecies && (
        <ConfirmDialog
          title="Delete Species"
          message={`Are you sure you want to delete ${selectedSpecies.name}? This action cannot be undone.`}
          confirmText="Delete Species"
          variant="danger"
          loading={deleting}
          onCancel={() => {
            setShowDeleteDialog(false)
            setSelectedSpecies(null)
          }}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default SpeciesPage
