
import { useState } from 'react'
import { toast } from 'sonner'
import {
  X,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  ShieldCheck,
  Mail,
  Phone,
  LockKeyhole,
  User,
} from 'lucide-react'

import { useRoles } from '../../../hooks/useRoles'
import { registerUser } from '../../../services/auth'

interface CreateUserModalProps {
  onClose: () => void
  onSuccess: () => void
}

function CreateUserModal({ onClose, onSuccess }: CreateUserModalProps) {
  const {
    roles,
    loading: rolesLoading,
    error: rolesError,
  } = useRoles()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    role_id: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (error) setError('')
  }

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError('')

    if (!formData.role_id) {
      setError('Please select a user role.')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    try {
      setSubmitting(true)

      await registerUser({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role_id: formData.role_id,
        ...(formData.phone.trim() && {
          phone: formData.phone.trim(),
        }),
      })

      toast.success('User created successfully.')
      onSuccess()
    } catch (err) {
      const apiError = err as {
        response?: {
          data?: {
            message?: string
          }
        }
      }

      const message =
        apiError.response?.data?.message ||
        'Failed to create user. Please try again.'

      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-green-500 dark:focus:ring-green-900/40'

  const labelClass =
    'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">

      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">

        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2.5 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <UserPlus size={21} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Create New User
              </h2>

              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                Add a user account and assign a system role.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM CONTENT */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto"
        >
          <div className="space-y-5 p-6">

            {/* PERSONAL INFORMATION */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Personal Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* FIRST NAME */}
                <div>
                  <label className={labelClass}>
                    First Name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      required
                      autoFocus
                      className={`${inputClass} pl-10`}
                      placeholder="Enter first name"
                    />
                  </div>
                </div>

                {/* LAST NAME */}
                <div>
                  <label className={labelClass}>
                    Last Name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-10`}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label className={labelClass}>
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-10`}
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                {/* PHONE */}
                <div>
                  <label className={labelClass}>
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={`${inputClass} pl-10`}
                      placeholder="+265..."
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800" />

            {/* ACCOUNT INFORMATION */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Account Information
              </h3>

              {/* PASSWORD */}
              <div>
                <label className={labelClass}>
                  Initial Password <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className={`${inputClass} pl-10 pr-11`}
                    placeholder="Enter initial password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />
                    }
                  </button>
                </div>

                <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                  Minimum 8 characters. The user should change this password on their first login.
                </p>
              </div>

            </div>

            <div className="border-t border-gray-100 dark:border-gray-800" />

            {/* ROLE ASSIGNMENT */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Role Assignment
              </h3>

              <label className={labelClass}>
                User Role <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <ShieldCheck
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <select
                  name="role_id"
                  value={formData.role_id}
                  onChange={handleChange}
                  required
                  disabled={rolesLoading}
                  className={`${inputClass} appearance-none pl-10`}
                >
                  <option value="">
                    {rolesLoading ? 'Loading roles...' : 'Select a role'}
                  </option>

                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>

              {rolesError && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                  {rolesError}
                </p>
              )}
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

          </div>

          {/* MODAL FOOTER */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || rolesLoading || !!rolesError}
              className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Creating User...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Create User
                </>
              )}
            </button>

          </div>
        </form>

      </div>
    </div>
  )
}

export default CreateUserModal
