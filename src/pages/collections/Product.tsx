
import { useMemo, useState } from 'react'
import {
  Package,
  Plus,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'

import { useProducts } from '../../hooks/useProducts'
import type { Product } from '../../services/product'

import CreateProductModal from './components/CreateProductModal'
import ViewProductModal from './components/ViewProductModal'
import EditProductModal from './components/EditProductModal'

import TableActions from '../../components/TableActions'
import ConfirmDialog from '../../components/ConfirmDialog'

const Products = () => {
  const {
    products,
    loading,
    error,
    fetchProducts,
    removeProduct,
  } = useProducts()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)

  // FILTER PRODUCTS
  const filteredProducts = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.product_code,
        product.unit_of_measure,
        product.description,
      ].some((value) => value?.toLowerCase().includes(search))

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && product.is_active) ||
        (statusFilter === 'inactive' && !product.is_active)

      return matchesSearch && matchesStatus
    })
  }, [products, searchTerm, statusFilter])

  // STATISTICS
  const activeProducts = products.filter(
    (product) => product.is_active
  ).length

  const inactiveProducts = products.length - activeProducts

  // VIEW PRODUCT
  const handleView = (product: Product) => {
    setSelectedProduct(product)
    setShowViewModal(true)
  }

  // EDIT PRODUCT
  const handleEdit = (product: Product) => {
    setSelectedProduct(product)
    setShowEditModal(true)
  }

  // DELETE PROMPT
  const handleDeletePrompt = (product: Product) => {
    setSelectedProduct(product)
    setShowDeleteDialog(true)
  }

  // DELETE PRODUCT
  const handleDelete = async () => {
    if (!selectedProduct) return

    try {
      setDeleting(true)

      await removeProduct(selectedProduct.id)

      toast.success('Product deleted successfully.')

      setShowDeleteDialog(false)
      setSelectedProduct(null)
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || 'Failed to delete product.'
      )
    } finally {
      setDeleting(false)
    }
  }

  // REFRESH
  const handleRefresh = async () => {
    await fetchProducts()
    toast.success('Products refreshed.')
  }

  // CREATE SUCCESS
  const handleCreateSuccess = async () => {
    await fetchProducts()
    setShowCreateModal(false)
  }

  // EDIT SUCCESS
  const handleEditSuccess = async () => {
    await fetchProducts()
    setShowEditModal(false)
    setSelectedProduct(null)
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Products
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage the shared catalogue of farm products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Products"
          value={products.length}
          icon={<Package size={20} />}
        />

        <SummaryCard
          title="Active Products"
          value={activeProducts}
          icon={<CheckCircle size={20} />}
        />

        <SummaryCard
          title="Inactive Products"
          value={inactiveProducts}
          icon={<XCircle size={20} />}
        />
      </div>

      {/* PRODUCT TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">

        {/* SEARCH AND FILTERS */}
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Product Catalogue
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              All registered products.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 sm:w-56 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* ERROR */}
        {error ? (
          <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        ) : loading ? (
          <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-12 text-center">
            <Package
              size={32}
              className="mx-auto mb-3 text-gray-400 dark:text-gray-500"
            />

            <p className="font-medium text-gray-700 dark:text-gray-300">
              No products found
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <th className="px-5 py-3 font-medium">Product Code</th>
                  <th className="px-5 py-3 font-medium">Product Name</th>
                  <th className="px-5 py-3 font-medium">Unit of Measure</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  >
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {product.product_code}
                    </td>

                    <td className="px-5 py-4 text-gray-900 dark:text-gray-100">
                      {product.name}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {product.unit_of_measure}
                    </td>

                    <td className="max-w-xs truncate px-5 py-4 text-gray-600 dark:text-gray-300">
                      {product.description || '—'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          product.is_active
                            ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <TableActions
                        onView={() => handleView(product)}
                        onEdit={() => handleEdit(product)}
                        onDelete={() => handleDeletePrompt(product)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* FOOTER */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-3 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Showing {filteredProducts.length} of {products.length} products
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <CreateProductModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* VIEW MODAL */}
      {showViewModal && selectedProduct && (
        <ViewProductModal
          product={selectedProduct}
          onClose={() => {
            setShowViewModal(false)
            setSelectedProduct(null)
          }}
        />
      )}

      {/* EDIT MODAL */}
      {showEditModal && selectedProduct && (
        <EditProductModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => {
            setShowEditModal(false)
            setSelectedProduct(null)
          }}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {showDeleteDialog && selectedProduct && (
        <ConfirmDialog
          title="Delete Product"
          message={`Are you sure you want to delete ${selectedProduct.name} (${selectedProduct.product_code})? This action cannot be undone.`}
          confirmText="Delete Product"
          variant="danger"
          loading={deleting}
          onCancel={() => {
            if (!deleting) {
              setShowDeleteDialog(false)
              setSelectedProduct(null)
            }
          }}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

// SUMMARY CARD
const SummaryCard = ({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
        {title}
      </p>

      <div className="rounded-lg bg-green-50 p-2 text-green-700 dark:bg-green-900/30 dark:text-green-400">
        {icon}
      </div>
    </div>

    <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
      {value.toLocaleString('en-MW')}
    </p>
  </div>
)

export default Products
