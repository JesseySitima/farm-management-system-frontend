
import { useMemo, useState } from 'react'
import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  RefreshCw,
  Filter,
} from 'lucide-react'
import { toast } from 'sonner'

import CreateUserModal from './components/CreateUserModal'
import { useUsers } from '../../hooks/useUsers'
import { useRoles } from '../../hooks/useRoles'

function UsersPage() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

  const {
    users,
    pagination,
    loading,
    error,
    fetchUsers,
  } = useUsers()

  const { roles } = useRoles()

  // Filter users locally
  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        !search ||
        [
          user.first_name,
          user.last_name,
          user.email,
          user.phone,
          user.role_name,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(search))

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && user.is_active) ||
        (statusFilter === 'inactive' && !user.is_active)

      return matchesSearch && matchesStatus
    })
  }, [users, searchTerm, statusFilter])

  const handleRefresh = async () => {
    try {
      await fetchUsers()
    } catch {
      toast.error('Unable to refresh users.')
    }
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADING */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700 dark:text-green-400">
            User Administration
          </p>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Users
          </h1>

          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Manage system users, accounts and role assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
        >
          <UserPlus size={18} />
          Add New User
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        {/* TOTAL USERS */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Users
              </p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {pagination?.total ?? '—'}
              </h3>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Registered system users
              </p>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              <Users size={22} />
            </div>
          </div>
        </div>

        {/* AVAILABLE ROLES */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Available Roles
              </p>

              <h3 className="mt-2 text-2xl font-bold text-green-700 dark:text-green-400">
                {roles.length || '—'}
              </h3>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Active system roles
              </p>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <ShieldCheck size={22} />
            </div>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:flex-row">

        {/* SEARCH */}
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, phone or role..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900/40"
          />
        </div>

        {/* STATUS FILTER */}
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-500 dark:text-gray-400" />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-green-500"
          >
            <option value="all">All Users</option>
            <option value="active">Active Users</option>
            <option value="inactive">Inactive Users</option>
          </select>
        </div>

        {/* REFRESH */}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>

      </div>

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">

        {/* TABLE HEADER */}
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Registered Users
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredUsers.length} of {pagination?.total ?? users.length} users
          </p>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-gray-500 dark:text-gray-400">
            <RefreshCw size={20} className="animate-spin" />
            Loading users...
          </div>
        ) : error ? (
          <div className="py-12 text-center">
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
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <Users
              size={36}
              className="mx-auto text-gray-300 dark:text-gray-600"
            />

            <h3 className="mt-3 font-medium text-gray-800 dark:text-gray-200">
              No users found
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm || statusFilter !== 'all'
                ? 'Try changing your search or filter.'
                : 'Start by creating your first system user.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                    Name
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                    Email
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                    Phone
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                    Role
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {user.first_name} {user.last_name}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {user.email}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                      {user.phone || '—'}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {user.role_name}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.is_active
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right text-sm text-gray-400 dark:text-gray-500">
                      —
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {/* PAGINATION INFORMATION */}
        {!loading && !error && pagination && (
          <div className="border-t border-gray-200 px-5 py-4 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
            Showing {filteredUsers.length} of {pagination.total} users
          </div>
        )}

      </div>

      {/* CREATE USER MODAL */}
      {showCreateModal && (
        <CreateUserModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false)
            toast.success('User created successfully.')
            fetchUsers()
          }}
        />
      )}

    </div>
  )
}

export default UsersPage
