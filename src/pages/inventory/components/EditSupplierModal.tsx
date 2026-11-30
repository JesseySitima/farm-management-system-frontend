import { useState, type FormEvent } from 'react'
import { X, Truck, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import {
  updateSupplier,
  type Supplier,
} from '../../../services/suppliers'

interface EditSupplierModalProps {
  supplier: Supplier
  onClose: () => void
  onSuccess: () => void | Promise<void>
}

const EditSupplierModal = ({
  supplier,
  onClose,
  onSuccess,
}: EditSupplierModalProps) => {
  const [name, setName] = useState(supplier.name)
  const [contactPerson, setContactPerson] = useState(
    supplier.contact_person || ''
  )
  const [phone, setPhone] = useState(supplier.phone || '')
  const [email, setEmail] = useState(supplier.email || '')
  const [address, setAddress] = useState(supplier.address || '')
  const [description, setDescription] = useState(
    supplier.description || ''
  )
  const [isActive, setIsActive] = useState(supplier.is_active)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim()) {
      toast.error('Please enter the supplier name.')
      return
    }

    try {
      setSaving(true)

      await updateSupplier(supplier.id, {
        name: name.trim(),
        contact_person: contactPerson.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        description: description.trim() || undefined,
        is_active: isActive,
      })

      toast.success('Supplier updated successfully.')

      await onSuccess()
      onClose()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update supplier.'

      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const inputClassName = `w-full rounded-lg border border-gray-300
    bg-white px-3 py-2.5 text-sm text-gray-900
    outline-none placeholder:text-gray-400
    focus:border-green-600 focus:ring-2 focus:ring-green-100
    disabled:bg-gray-50
    dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100
    dark:placeholder:text-gray-500 dark:focus:ring-green-900/40
    dark:disabled:bg-gray-800/50`

  const labelClassName =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={saving ? undefined : onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
              <Truck size={21} className="text-green-700 dark:text-green-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Edit Supplier
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Update supplier information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 dark:hover:text-gray-200"
          >
            <X size={21} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-5">
            <div>
              <label className={labelClassName}>
                Supplier Code
              </label>
              <input
                type="text"
                value={supplier.supplier_code}
                readOnly
                className={`${inputClassName} cursor-not-allowed bg-gray-50 dark:bg-gray-800/50`}
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Supplier codes are generated automatically and cannot be changed.
              </p>
            </div>

            <div>
              <label className={labelClassName}>
                Supplier Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter supplier name"
                maxLength={150}
                required
                disabled={saving}
                className={inputClassName}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClassName}>
                  Contact Person
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(event) => setContactPerson(event.target.value)}
                  placeholder="e.g. John Banda"
                  disabled={saving}
                  className={inputClassName}
                />
              </div>

              <div>
                <label className={labelClassName}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+265..."
                  disabled={saving}
                  className={inputClassName}
                />
              </div>
            </div>

            <div>
              <label className={labelClassName}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="supplier@example.com"
                disabled={saving}
                className={inputClassName}
              />
            </div>

            <div>
              <label className={labelClassName}>
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Supplier physical address"
                disabled={saving}
                className={inputClassName}
              />
            </div>

            <div>
              <label className={labelClassName}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the products or services supplied..."
                rows={3}
                maxLength={500}
                disabled={saving}
                className={`${inputClassName} resize-none`}
              />
            </div>

            {/* Supplier status */}
            <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Supplier Status
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Inactive suppliers will not be available for new transactions.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                onClick={() => setIsActive((current) => !current)}
                disabled={saving}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
                  isActive ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Current status: {isActive ? 'Active' : 'Inactive'}
            </p>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 rounded-b-xl border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-800/50">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditSupplierModal