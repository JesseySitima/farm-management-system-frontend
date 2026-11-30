
import { useState } from 'react'
import {
  Package,
  Plus,
  RefreshCw,
  Search,
  AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'

import { useInventoryItems } from '../../hooks/useInventoryItems'
import type { InventoryItem } from '../../services/inventoryItems'

import CreateInventoryItemModal from './components/CreateInventoryItemModal'
import ViewInventoryItemModal from './components/ViewInventoryItemModal'
import EditInventoryItemModal from './components/EditInventoryItemModal'

import TableActions from '../../components/TableActions'
import ConfirmDialog from '../../components/ConfirmDialog'

const InventoryItems = () => {
  const {
    items,
    loading,
    error,
    fetchItems,
    removeItem,
  } = useInventoryItems()

  const [searchTerm, setSearchTerm] = useState('')

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)

  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const [deleting, setDeleting] = useState(false)

  // STATISTICS
  const activeItems = items.filter((item) => item.is_active).length
  const inactiveItems = items.length - activeItems

  // SEARCH
  const filteredItems = items.filter((item) => {
    const search = searchTerm.toLowerCase()

    return (
      item.name.toLowerCase().includes(search) ||
      item.item_code.toLowerCase().includes(search) ||
      item.inventory_categories?.name.toLowerCase().includes(search)
    )
  })

  // VIEW ITEM
  const handleView = (item: InventoryItem) => {
    setSelectedItem(item)
    setShowViewModal(true)
  }

  // EDIT ITEM
  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item)
    setShowEditModal(true)
  }

  // OPEN DELETE CONFIRMATION
  const handleDeleteClick = (item: InventoryItem) => {
    setSelectedItem(item)
    setShowDeleteDialog(true)
  }

  // DELETE ITEM
  const handleDelete = async () => {
    if (!selectedItem) return

    try {
      setDeleting(true)

      await removeItem(selectedItem.id)

      toast.success('Inventory item deleted successfully.')

      setShowDeleteDialog(false)
      setSelectedItem(null)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to delete inventory item.'

      toast.error(message)
    } finally {
      setDeleting(false)
    }
  }

  // CLOSE MODALS
  const closeViewModal = () => {
    setShowViewModal(false)
    setSelectedItem(null)
  }

  const closeEditModal = () => {
    setShowEditModal(false)
    setSelectedItem(null)
  }

  const closeDeleteDialog = () => {
    if (deleting) return

    setShowDeleteDialog(false)
    setSelectedItem(null)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div
        className="flex flex-col gap-4 sm:flex-row sm:items-center
        sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Inventory Items
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage farm supplies, feeds, medicines, and other inventory items.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchItems}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg
              border border-gray-300 bg-white px-4 py-2.5
              text-sm font-medium text-gray-700 hover:bg-gray-50
              disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800
              dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-lg
              bg-green-700 px-4 py-2.5 text-sm font-medium
              text-white hover:bg-green-800"
          >
            <Plus size={17} />
            Add Item
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Items */}
        <div
          className="rounded-xl border border-gray-200
          bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Items
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {items.length}
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/30">
              <Package
                className="text-blue-700 dark:text-blue-400"
                size={22}
              />
            </div>
          </div>
        </div>

        {/* Active Items */}
        <div
          className="rounded-xl border border-gray-200
          bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Active Items
              </p>

              <p className="mt-2 text-2xl font-bold text-green-700 dark:text-green-400">
                {activeItems}
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-3 dark:bg-green-900/30">
              <Package
                className="text-green-700 dark:text-green-400"
                size={22}
              />
            </div>
          </div>
        </div>

        {/* Inactive Items */}
        <div
          className="rounded-xl border border-gray-200
          bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Inactive Items
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-700 dark:text-gray-300">
                {inactiveItems}
              </p>
            </div>

            <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
              <Package
                className="text-gray-600 dark:text-gray-400"
                size={22}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Items Table */}
      <div
        className="overflow-hidden rounded-xl border
        border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        {/* Table Header */}
        <div
          className="flex flex-col gap-3 border-b
          border-gray-200 p-5 sm:flex-row sm:items-center
          sm:justify-between dark:border-gray-800"
        >
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              All Inventory Items
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View and manage your registered inventory items.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2
                -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search inventory items..."
              className="w-full rounded-lg border
                border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm
                text-gray-900 outline-none placeholder:text-gray-400
                focus:border-green-600 focus:ring-2 focus:ring-green-100
                dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100
                dark:placeholder:text-gray-500 dark:focus:ring-green-900/40"
            />
          </div>
        </div>

        {/* Error State */}
        {error ? (
          <div
            className="flex flex-col items-center
            justify-center px-6 py-12 text-center"
          >
            <AlertCircle size={32} className="text-red-500" />

            <p className="mt-3 text-sm font-medium text-gray-900 dark:text-gray-100">
              Unable to load inventory items
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchItems}
              className="mt-4 text-sm font-medium text-green-700
                hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          /* Loading State */
          <div className="flex items-center justify-center py-16">
            <RefreshCw
              size={22}
              className="animate-spin text-green-700 dark:text-green-400"
            />

            <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">
              Loading inventory items...
            </span>
          </div>
        ) : filteredItems.length === 0 ? (
          /* Empty State */
          <div className="px-6 py-16 text-center">
            <Package
              size={36}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <p className="mt-3 font-medium text-gray-900 dark:text-gray-100">
              No inventory items found
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm
                ? 'Try adjusting your search.'
                : 'Your registered inventory items will appear here.'}
            </p>
          </div>
        ) : (
          /* Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className="bg-gray-50 text-xs
                uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400"
              >
                <tr>
                  <th className="px-5 py-3 font-semibold">Item</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Unit</th>
                  <th className="px-5 py-3 font-semibold">Minimum Stock</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {item.item_code}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {item.inventory_categories?.name || '—'}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {item.unit_of_measure}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {Number(item.minimum_stock_level ?? 0).toLocaleString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full
                        px-2.5 py-1 text-xs font-medium ${
                          item.is_active
                            ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end">
                        <TableActions
                          onView={() => handleView(item)}
                          onEdit={() => handleEdit(item)}
                          onDelete={() => handleDeleteClick(item)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <CreateInventoryItemModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchItems}
        />
      )}

      {/* VIEW MODAL */}
      {showViewModal && selectedItem && (
        <ViewInventoryItemModal
          item={selectedItem}
          onClose={closeViewModal}
        />
      )}

      {/* EDIT MODAL */}
      {showEditModal && selectedItem && (
        <EditInventoryItemModal
          item={selectedItem}
          onClose={closeEditModal}
          onSuccess={fetchItems}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {showDeleteDialog && selectedItem && (
        <ConfirmDialog
          title="Delete Inventory Item"
          message={`Are you sure you want to delete "${selectedItem.name}" (${selectedItem.item_code})? This action cannot be undone.`}
          confirmText="Delete Item"
          variant="danger"
          loading={deleting}
          onCancel={closeDeleteDialog}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default InventoryItems
