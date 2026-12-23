
import {
  X,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Copy,
  Mail,
  MessageCircle,
 
  UserRound,
  Check,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import type { CreatedEmployeeUserAccount } from "../../../services/employees";

interface EmployeeCredentialsModalProps {
  account: CreatedEmployeeUserAccount;
  employeeName: string;
  onClose: () => void;
}

const inputClass =
  "min-w-0 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

const EmployeeCredentialsModal = ({
  account,
  employeeName,
  onClose,
}: EmployeeCredentialsModalProps) => {
  const [copiedField, setCopiedField] = useState("");

  const credentialsMessage = `Hello ${employeeName},

Your employee account has been successfully created.

Login details:
Email: ${account.email}
Temporary Password: ${account.temporary_password}
Assigned Role: ${account.role_name}

Please log in using these credentials and change your temporary password immediately after your first login.

Keep your login details secure.`;

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      toast.success(`${label} copied successfully`);

      window.setTimeout(() => {
        setCopiedField((current) =>
          current === label ? "" : current
        );
      }, 2000);
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}`);
    }
  };

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(
      credentialsMessage
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleEmailShare = () => {
    const subject = "Your Employee System Login Credentials";

    const url =
      `mailto:${encodeURIComponent(account.email)}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(credentialsMessage)}`;

    window.location.href = url;
  };

  const handleCopyAll = () => {
    handleCopy(credentialsMessage, "All credentials");
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-5 dark:border-gray-800 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
              <CheckCircle2 size={23} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Employee Registered!
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Login account created successfully.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Close credentials modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="space-y-5">
            {/* Success message */}
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/60 dark:bg-green-900/20">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-green-700 dark:text-green-400"
                />

                <div>
                  <p className="text-sm font-semibold text-green-900 dark:text-green-300">
                    Login account is ready
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-green-800 dark:text-green-400">
                    {employeeName} has been assigned the{" "}
                    <strong>{account.role_name}</strong> role. They
                    must change their temporary password after their
                    first login.
                  </p>
                </div>
              </div>
            </div>

            {/* Employee */}
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                <UserRound size={19} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                  {employeeName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {account.role_name}
                </p>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className={labelClass}>Login Email</label>

              <div className="flex gap-2">
                <input
                  readOnly
                  value={account.email}
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(account.email, "Email")
                  }
                  className="flex shrink-0 items-center justify-center rounded-lg border border-gray-300 px-3 text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  title="Copy email"
                >
                  {copiedField === "Email" ? (
                    <Check size={17} className="text-green-600" />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className={labelClass}>
                Temporary Password
              </label>

              <div className="flex gap-2">
                <input
                  readOnly
                  value={account.temporary_password}
                  className={`${inputClass} font-mono`}
                />

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      account.temporary_password,
                      "Password"
                    )
                  }
                  className="flex shrink-0 items-center justify-center rounded-lg border border-gray-300 px-3 text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  title="Copy temporary password"
                >
                  {copiedField === "Password" ? (
                    <Check size={17} className="text-green-600" />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* Copy all */}
            <button
              type="button"
              onClick={handleCopyAll}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              {copiedField === "All credentials" ? (
                <Check size={17} className="text-green-600" />
              ) : (
                <Copy size={17} />
              )}
              Copy All Credentials
            </button>

            {/* Sharing */}
            <div>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Share Login Details
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Send the credentials directly to the employee.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1DA851]"
                >
                  <MessageCircle size={18} />
                  Share via WhatsApp
                </button>

                <button
                  type="button"
                  onClick={handleEmailShare}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Mail size={18} />
                  Send via Email
                </button>
              </div>
            </div>

            {/* Security warning */}
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-900/20 dark:text-amber-400">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />

              <p>
                These credentials are displayed only once. Share them
                securely with the employee. They must change the
                temporary password after their first login.
              </p>
            </div>

            {/* Footer */}
            <button
              type="button"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              <CheckCircle2 size={17} />
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeCredentialsModal;
