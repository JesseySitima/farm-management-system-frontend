
import { useMemo, useState } from 'react'
import {
  Tags,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus,
  Search,
  Power,
  PowerOff,
} from 'lucide-react'
import { toast } from 'sonner'

import { useServiceCategories } from '../../hooks/useServiceCategories'

import type {
  ServiceCategory,
} from '../../services/serviceCategories'

import CreateServiceCategoryModal from './components/CreateServiceCategoryModal'
import ViewServiceCategoryModal from './components/ViewServiceCategoryModal'
import EditServiceCategoryModal from './components/EditServiceCategoryModal'

import TableActions from '../../components/TableActions'
import ConfirmDialog from '../../components/ConfirmDialog'

const ServiceCategories = () => {
  const {
    categories,
    loading,
    error,
    fetchCategories,
    deactivateCategory,
    reactivateCategory,
  } = useServiceCategories()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showStatusDialog, setShowStatusDialog] = useState(false)

  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory | null>(null)

  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const activeCategories = categories.filter(
    (category) => category.is_active
  ).length

  const inactiveCategories = categories.length - activeCategories

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        category.name.toLowerCase().includes(search) ||
        (category.description || '').toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && category.is_active) ||
        (statusFilter === 'inactive' && !category.is_active)

      return matchesSearch && matchesStatus
    })
  }, [categories, searchTerm, statusFilter])

  const handleView = (category: ServiceCategory) => {
    setSelectedCategory(category)
    setShowViewModal(true)
  }

  const handleEdit = (category: ServiceCategory) => {
    setSelectedCategory(category)
    setShowEditModal(true)
  }

  const handleStatusClick = (category: ServiceCategory) => {
    setSelectedCategory(category)
    setShowStatusDialog(true)
  }

  const handleStatusChange = async () => {
    if (!selectedCategory) return

    try {
      setUpdatingStatus(true)

      if (selectedCategory.is_active) {
        await deactivateCategory(selectedCategory.id)
        toast.success('Service category deactivated successfully.')
      } else {
        await reactivateCategory(selectedCategory.id)
        toast.success('Service category reactivated successfully.')
      }

      setShowStatusDialog(false)
      setSelectedCategory(null)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update service category status.'

      toast.error(message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleRefresh = async () => {
    await fetchCategories()
  }

  const handleCreateSuccess = async () => {
    await fetchCategories()
    setShowCreateModal(false)
  }

  const handleEditSuccess = async () => {
    await fetchCategories()
    setShowEditModal(false)
    setSelectedCategory(null)
  }

  const stats = [
    {
      label: 'Total Categories',
      value: categories.length,
      icon: Tags,
    },
    {
      label: 'Active Categories',
      value: activeCategories,
      icon: CheckCircle,
    },
    {
      label: 'Inactive Categories',
      value: inactiveCategories,
      icon: XCircle,
    },
  ]

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Service Categories
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Organise and manage the different categories of services offered by your farm.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon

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
                  <Icon
                    size={19}
                    className="text-green-700 dark:text-green-400"
                  />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {loading ? '—' : stat.value.toLocaleString()}
              </p>
            </div>
          )
        })}
      </div>

      {/* Categories table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">

        {/* Table heading */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              All Service Categories
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Service categories registered in the system.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={15}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {/* Search and filter */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-5 dark:border-gray-800 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search category name or description..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Table content */}
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading service categories...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-3 text-sm font-medium text-green-700 hover:underline dark:text-green-400"
            >
              Try again
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-10 text-center">
            <Tags
              size={32}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              {categories.length === 0
                ? 'No service categories found.'
                : 'No categories match your search or selected filter.'}
            </p>

            {categories.length === 0 && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add your first service category to get started.
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    Category Name
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Description
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Date Created
                  </th>

                  <th className="px-5 py-3 font-medium">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {category.name}
                    </td>

                    <td className="max-w-xs truncate px-5 py-4 text-gray-600 dark:text-gray-300">
                      {category.description || '—'}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {new Date(category.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          category.is_active
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <TableActions
                          onView={() => handleView(category)}
                          onEdit={() => handleEdit(category)}
                          onDelete={() => handleStatusClick(category)}
                        />

                        <button
                          type="button"
                          onClick={() => handleStatusClick(category)}
                          title={category.is_active ? 'Deactivate' : 'Reactivate'}
                          className={`rounded-lg p-2 transition ${
                            category.is_active
                              ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                              : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                          }`}
                        >
                          {category.is_active
                            ? <PowerOff size={16} />
                            : <Power size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredCategories.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Showing {filteredCategories.length} of {categories.length} categories
          </div>
        )}
      </div>

      {/* Create modal */}
      {showCreateModal && (
        <CreateServiceCategoryModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View modal */}
      {showViewModal && selectedCategory && (
        <ViewServiceCategoryModal
          category={selectedCategory}
          onClose={() => {
            setShowViewModal(false)
            setSelectedCategory(null)
          }}
        />
      )}

      {/* Edit modal */}
      {showEditModal && selectedCategory && (
        <EditServiceCategoryModal
          category={selectedCategory}
          onClose={() => {
            setShowEditModal(false)
            setSelectedCategory(null)
          }}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Status confirmation */}
      {showStatusDialog && selectedCategory && (
        <ConfirmDialog
          title={
            selectedCategory.is_active
              ? 'Deactivate Service Category'
              : 'Reactivate Service Category'
          }
          message={
            selectedCategory.is_active
              ? `Are you sure you want to deactivate "${selectedCategory.name}"? It will no longer be available when creating new services.`
              : `Are you sure you want to reactivate "${selectedCategory.name}"?`
          }
          confirmText={
            selectedCategory.is_active
              ? 'Deactivate Category'
              : 'Reactivate Category'
          }
          variant={selectedCategory.is_active ? 'danger' : 'success'}
          loading={updatingStatus}
          onCancel={() => {
            setShowStatusDialog(false)
            setSelectedCategory(null)
          }}
          onConfirm={handleStatusChange}
        />
      )}
    </div>
  )
}

export default ServiceCategories
