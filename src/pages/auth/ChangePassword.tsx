
import { useState } from "react";
import {
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { changePassword } from "../../services/auth";

function ChangePassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Simple password rule: at least 4 characters.
  const isPasswordValid = newPassword.length >= 4;

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!isPasswordValid) {
      setError("Your new password must have at least 4 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match. Please try again.");
      return;
    }

    setLoading(true);

    try {
      const response = await changePassword({
        new_password: newPassword,
      });

      if (response.success) {
        // Save the new authentication token
        sessionStorage.setItem("access_token", response.data.token);

        // Update stored user information
        const storedUser = sessionStorage.getItem("user");

        if (storedUser) {
          try {
            const user = JSON.parse(storedUser);
            user.must_change_password = false;

            sessionStorage.setItem("user", JSON.stringify(user));
          } catch {
            sessionStorage.removeItem("user");
          }
        }

        // Continue to the application
        window.location.href = "/dashboard";
      } else {
        setError(response.message || "Unable to change your password.");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const PasswordVisibilityButton = ({
    visible,
    toggle,
    label,
  }: {
    visible: boolean;
    toggle: () => void;
    label: string;
  }) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
    >
      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#031407] text-white">
      {/* Background */}
      <div
        className="fixed inset-0 scale-105 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/images/farm-bg.jpg')",
        }}
      />

      <div className="fixed inset-0 bg-gradient-to-br from-[#021a06]/90 via-[#04240a]/80 to-neutral-950/95" />

      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(2,134,25,0.25),transparent_55%)]" />

      {/* Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/80 shadow-2xl shadow-black/70 backdrop-blur-2xl">

          {/* Accent */}
          <div className="h-1 w-full bg-gradient-to-r from-[#028619] via-[#22c55e] to-[#028619]" />

          <div className="p-6 sm:p-10">

            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-green-400/20 bg-green-500/10">
                <ShieldCheck className="h-8 w-8 text-green-400" />
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Create Your Password
              </h1>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
                Before you start using the system, please create a password
                that you can easily remember.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* New Password */}
              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-2 block text-sm font-semibold text-neutral-300"
                >
                  Create a new password
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-neutral-400" />

                  <input
                    id="newPassword"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter a password you can remember"
                    autoComplete="new-password"
                    required
                    minLength={4}
                    disabled={loading}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3.5 pl-11 pr-12 text-base text-white outline-none transition placeholder:text-neutral-500 focus:border-[#028619] focus:ring-4 focus:ring-[#028619]/20 disabled:opacity-60"
                  />

                  <PasswordVisibilityButton
                    visible={showNew}
                    toggle={() => setShowNew(!showNew)}
                    label="new password"
                  />
                </div>

                <p className="mt-2 text-xs text-neutral-500">
                  Use at least 4 characters. Numbers are allowed.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-neutral-300"
                >
                  Enter your new password again
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-neutral-400" />

                  <input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter the same password again"
                    autoComplete="new-password"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3.5 pl-11 pr-12 text-base text-white outline-none transition placeholder:text-neutral-500 focus:border-[#028619] focus:ring-4 focus:ring-[#028619]/20 disabled:opacity-60"
                  />

                  <PasswordVisibilityButton
                    visible={showConfirm}
                    toggle={() => setShowConfirm(!showConfirm)}
                    label="password confirmation"
                  />
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className={`mt-2 flex items-center gap-1.5 text-xs ${
                      passwordsMatch ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {passwordsMatch ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <AlertCircle size={14} />
                    )}

                    {passwordsMatch
                      ? "Passwords match"
                      : "The passwords do not match"}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !isPasswordValid || !passwordsMatch}
                className="group mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#028619] py-4 text-base font-bold text-white shadow-lg shadow-[#028619]/30 transition hover:bg-[#029e1d] focus:outline-none focus:ring-4 focus:ring-[#028619]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Updating password...
                  </>
                ) : (
                  <>
                    Save My Password
                    <ArrowRight
                      size={20}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 border-t border-white/10 pt-5 text-center">
              <p className="text-xs text-neutral-500">
                Yakumudzi Investment · Farm Management System
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
