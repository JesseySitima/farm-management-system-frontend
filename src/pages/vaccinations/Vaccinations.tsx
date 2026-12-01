
import { useMemo, useState } from 'react'
import {
  Syringe,
  Plus,
  Search,
  RefreshCw,
  CalendarDays,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
} from 'lucide-react'
import { toast } from 'sonner'

import { useVaccinationRecords } from '../../hooks/useVaccinationRecords'
import type { VaccinationRecord } from '../../services/vaccinationRecords'

import CreateVaccinationModal from './components/CreatevaccinationModal'
import ViewVaccinationModal from './components/ViewVaccinationModal'

function Vaccinations() {
  const {
    records,
    loading,
    error,
    fetchRecords,
  } = useVaccinationRecords()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedRecord, setSelectedRecord] =
    useState<VaccinationRecord | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const getVaccinationStatus = (record: VaccinationRecord) => {
    if (!record.next_due_date) return 'completed'

    const dueDate = new Date(`${record.next_due_date}T00:00:00`)
    
    if (dueDate < today) return 'overdue'
    if (dueDate.getTime() <= today.getTime() + 30 * 24 * 60 * 60 * 1000) {
      return 'upcoming'
    }

    return 'completed'
  }

  const stats = useMemo(() => {
    const totalAnimals = records.reduce(
      (sum, record) => sum + Number(record.animals_vaccinated || 0),
      0
    )

    const upcoming = records.filter(
      (record) => getVaccinationStatus(record) === 'upcoming'
    ).length

    const overdue = records.filter(
      (record) => getVaccinationStatus(record) === 'overdue'
    ).length

    return {
      totalRecords: records.length,
      totalAnimals,
      upcoming,
      overdue,
    }
  }, [records])

  const filteredRecords = records.filter((record) => {
    const target = record.livestock
      ? record.livestock.animal_code
      : record.livestock_flocks?.flock_code || ''

    const search = searchTerm.toLowerCase()

    const matchesSearch =
      record.farms?.name?.toLowerCase().includes(search) ||
      record.inventory_items?.name?.toLowerCase().includes(search) ||
      target.toLowerCase().includes(search) ||
      record.batch_number?.toLowerCase().includes(search) ||
      record.administered_by?.toLowerCase().includes(search)

    const status = getVaccinationStatus(record)

    const matchesStatus =
      statusFilter === 'all' || status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleView = (record: VaccinationRecord) => {
    setSelectedRecord(record)
    setShowViewModal(true)
  }

  const handleCreateSuccess = async () => {
    await fetchRecords()
  }

  const formatDate = (date?: string | null) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      completed:
        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      upcoming:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      overdue:
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    }

    const labels: Record<string, string> = {
      completed: 'On Schedule',
      upcoming: 'Due Soon',
      overdue: 'Overdue',
    }

    return (
      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    )
  }

  const statCards = [
    {
      title: 'Vaccination Records',
      value: stats.totalRecords,
      description: 'Total recorded vaccinations',
      icon: Syringe,
      color: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/30',
    },
    {
      title: 'Animals Vaccinated',
      value: stats.totalAnimals.toLocaleString(),
      description: 'Total animals covered',
      icon: CheckCircle2,
      color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30',
    },
    {
      title: 'Upcoming Vaccinations',
      value: stats.upcoming,
      description: 'Due within 30 days',
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/30',
    },
    {
      title: 'Overdue Vaccinations',
      value: stats.overdue,
      description: 'Past their due date',
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30',
    },
  ]

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">
            Livestock Health
          </p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Vaccination Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Record vaccinations and monitor upcoming vaccination schedules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
        >
          <Plus size={18} />
          Record Vaccination
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.title}
                </p>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-gray-900 dark:text-gray-100">
                {stat.value}
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {stat.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* Records */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">

        <div className="flex flex-col gap-4 border-b border-gray-200 dark:border-gray-800 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Vaccination Records
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              View and monitor all recorded vaccinations
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search vaccinations..."
                className="w-full sm:w-64 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 py-2.5 pl-9 pr-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Statuses</option>
              <option value="completed">On Schedule</option>
              <option value="upcoming">Due Soon</option>
              <option value="overdue">Overdue</option>
            </select>

            <button
              type="button"
              onClick={fetchRecords}
              disabled={loading}
              title="Refresh records"
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
            {error}
            <button
              type="button"
              onClick={fetchRecords}
              className="ml-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/70 text-xs uppercase text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-5 py-4 font-medium">Farm</th>
                <th className="px-5 py-4 font-medium">Vaccine</th>
                <th className="px-5 py-4 font-medium">Animal / Flock</th>
                <th className="px-5 py-4 font-medium">Animals</th>
                <th className="px-5 py-4 font-medium">Vaccination Date</th>
                <th className="px-5 py-4 font-medium">Next Due</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-gray-500 dark:text-gray-400">
                    Loading vaccination records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <Syringe size={32} className="mx-auto text-gray-300 dark:text-gray-600" />
                    <p className="mt-3 font-medium text-gray-600 dark:text-gray-300">
                      No vaccination records found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Record a vaccination or adjust your search filters.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => {
                  const status = getVaccinationStatus(record)

                  return (
                    <tr
                      key={record.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {record.farms?.name || '—'}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {record.farms?.farm_code || ''}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {record.inventory_items?.name || '—'}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {record.batch_number || 'No batch number'}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600 dark:text-gray-400">
                        {record.livestock?.animal_code ||
                          record.livestock_flocks?.flock_code ||
                          '—'}
                      </td>

                      <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                        {record.animals_vaccinated}
                      </td>

                      <td className="px-5 py-4 text-gray-600 dark:text-gray-400">
                        {formatDate(record.vaccination_date)}
                      </td>

                      <td className="px-5 py-4 text-gray-600 dark:text-gray-400">
                        {formatDate(record.next_due_date)}
                      </td>

                      <td className="px-5 py-4">
                        {statusBadge(status)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleView(record)}
                          title="View details"
                          className="inline-flex items-center justify-center rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredRecords.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-800 px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
            Showing {filteredRecords.length} of {records.length} vaccination records
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateVaccinationModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {showViewModal && selectedRecord && (
        <ViewVaccinationModal
          record={selectedRecord}
          onClose={() => {
            setShowViewModal(false)
            setSelectedRecord(null)
          }}
        />
      )}
    </div>
  )
}

export default Vaccinations
