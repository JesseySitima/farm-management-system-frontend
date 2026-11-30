
import { useMemo, useState } from 'react'
import {
  Truck,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus,
  Mail,
  Phone,
  Search,
  Filter,
} from 'lucide-react'
import { toast } from 'sonner'

import { useSuppliers } from '../../hooks/useSuppliers'
import type { Supplier } from '../../services/suppliers'

import CreateSupplierModal from './components/CreateSupplierModal'
import ViewSupplierModal from './components/ViewSuppliersModal'
import EditSupplierModal from './components/EditSupplierModal'

import TableActions from '../../components/TableActions'
import ConfirmDialog from '../../components/ConfirmDialog'

function Suppliers() {
  const {
    suppliers,
    loading,
    error,
    fetchSuppliers,
    removeSupplier,
  } = useSuppliers()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)

  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.is_active,
  ).length

  const inactiveSuppliers = suppliers.length - activeSuppliers

  const filteredSuppliers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return suppliers.filter((supplier) => {
      const matchesSearch = [
        supplier.name,
        supplier.supplier_code,
        supplier.contact_person,
        supplier.phone,
        supplier.email,
        supplier.address,
      ].some((value) => value?.toLowerCase().includes(search))

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && supplier.is_active) ||
        (statusFilter === 'inactive' && !supplier.is_active)

      return matchesSearch && matchesStatus
    })
  }, [suppliers, searchTerm, statusFilter])

  const handleView = (supplier: Supplier) => {
    setSelectedSupplier(supplier)
    setShowViewModal(true)
  }

  const handleEdit = (supplier: Supplier) => {
    setSelectedSupplier(supplier)
    setShowEditModal(true)
  }

  const handleDeletePrompt = (supplier: Supplier) => {
    setSelectedSupplier(supplier)
    setShowDeleteDialog(true)
  }

  const handleDelete = async () => {
    if (!selectedSupplier) return

    try {
      setDeleting(true)

      await removeSupplier(selectedSupplier.id)

      toast.success('Supplier deleted successfully.')

      setShowDeleteDialog(false)
      setSelectedSupplier(null)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to delete supplier.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const handleRefresh = async () => {
    await fetchSuppliers()
    toast.success('Suppliers refreshed.')
  }

  const handleCreateSuccess = async () => {
    await fetchSuppliers()
    setShowCreateModal(false)
  }

  const handleEditSuccess = async () => {
    await fetchSuppliers()
    setShowEditModal(false)
    setSelectedSupplier(null)
  }

  const statCards = [
    {
      title: 'Total Suppliers',
      value: suppliers.length,
      icon: Truck,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    },
    {
      title: 'Active Suppliers',
      value: activeSuppliers,
      icon: CheckCircle,
      color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
    },
    {
      title: 'Inactive Suppliers',
      value: inactiveSuppliers,
      icon: XCircle,
      color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Suppliers
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your farm suppliers and their contact information.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
        >
          <Plus size={18} />
          Add Supplier
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>

                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Suppliers Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {/* Search and Filters */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search suppliers..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2">
              <Filter size={17} className="text-gray-400" />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
              >
                <option value="all">All Suppliers</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <button
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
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
                <th className="px-6 py-4 font-semibold">Supplier</th>
                <th className="px-6 py-4 font-semibold">Contact Person</th>
                <th className="px-6 py-4 font-semibold">Contact Details</th>
                <th className="px-6 py-4 font-semibold">Address</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    Loading suppliers...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    {suppliers.length === 0
                      ? 'No suppliers have been registered yet.'
                      : 'No suppliers match your search or filter.'}
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <tr
                    key={supplier.id}
                    className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {supplier.name}
                      </div>
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {supplier.supplier_code}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      {supplier.contact_person || '—'}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Phone size={14} className="text-gray-400" />
                        {supplier.phone || '—'}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-gray-500 dark:text-gray-400">
                        <Mail size={14} className="text-gray-400" />
                        {supplier.email || '—'}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      {supplier.address || '—'}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          supplier.is_active
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {supplier.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <TableActions
                        onView={() => handleView(supplier)}
                        onEdit={() => handleEdit(supplier)}
                        onDelete={() => handleDeletePrompt(supplier)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {!loading && !error && (
          <div className="border-t border-gray-200 px-6 py-3 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateSupplierModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View Modal */}
      {showViewModal && selectedSupplier && (
        <ViewSupplierModal
          supplier={selectedSupplier}
          onClose={() => {
            setShowViewModal(false)
            setSelectedSupplier(null)
          }}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedSupplier && (
        <EditSupplierModal
          key={selectedSupplier.id}
          supplier={selectedSupplier}
          onClose={() => {
            setShowEditModal(false)
            setSelectedSupplier(null)
          }}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteDialog && selectedSupplier && (
        <ConfirmDialog
          title="Delete Supplier"
          message={`Are you sure you want to delete ${selectedSupplier.name} (${selectedSupplier.supplier_code})? This action cannot be undone.`}
          confirmText="Delete Supplier"
          variant="danger"
          loading={deleting}
          onCancel={() => {
            if (!deleting) {
              setShowDeleteDialog(false)
              setSelectedSupplier(null)
            }
          }}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default Suppliers
