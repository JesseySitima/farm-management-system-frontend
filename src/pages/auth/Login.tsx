import { useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Loader2,

} from "lucide-react";
import { login } from "../../services/auth";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await login(email, password);

      if (response.success) {
        sessionStorage.setItem("access_token", response.data.token);
        sessionStorage.setItem("user", JSON.stringify(response.data.user));

        window.location.href = "/dashboard";
      } else {
        setError(response.message || "Login failed");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#031407] text-white selection:bg-[#028619] selection:text-white">
      {/* Full-Bleed Background Image */}
      <div
        className="fixed inset-0 scale-105 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/images/farm-bg.jpg')`,
        }}
      />

      {/* Atmospheric Overlays Tuned to #028619 */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#021a06]/90 via-[#04240a]/75 to-neutral-950/95" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(2,134,25,0.28),transparent_55%)]" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(2,134,25,0.20),transparent_50%)]" />

      {/* Main Responsive Layout */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-4 py-6 sm:px-8 sm:py-10 lg:flex-row lg:items-center lg:px-12">
        {/* Left Brand Section */}
        <div className="flex flex-col items-center justify-center text-center lg:min-h-[600px] lg:w-1/2 lg:pr-12">
          {/* Brand Identity */}
          <div className="flex flex-col items-center">
            {/* Company Logo */}
            <div className="h-72 w-72 sm:h-80 sm:w-80 lg:h-[380px] lg:w-[380px]">
              <img
                src="/assets/images/logo2.png"
                alt="Farm Management Logo"
                className="block h-full w-full object-contain"
              />
            </div>

            {/* Company Name */}
            <div className="-mt-8 flex flex-col items-center sm:-mt-10 lg:-mt-12">
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Yakumudzi Investiment
              </h1>

              <p className="mt-4 text-xs font-semibold tracking-[0.25em] text-[#4ade80] uppercase sm:text-sm">
                Enterprise Portal
              </p>
            </div>
          </div>
        </div>
        {/* Right Frosted Glass Login Card */}
        <div className="my-auto flex w-full justify-center py-6 sm:py-8 lg:w-1/2 lg:justify-end lg:py-0">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/75 p-6 shadow-2xl shadow-black/70 backdrop-blur-2xl sm:p-10">
            {/* Top Brand Accent Bar */}
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#028619] via-[#22c55e] to-[#028619]" />

            {/* Card Header with Centered Logo Badge for Small Screens */}
            <div className="mb-7 text-center sm:text-left">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white p-2 shadow-md sm:mx-0 lg:hidden">
                <img
                  src="/images/logo.png"
                  alt="Company Logo"
                  className="h-full w-full object-contain"
                />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-neutral-300/80">
                Sign in to access your farm management system.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-200 backdrop-blur-sm"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Input */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold tracking-wider text-neutral-300 uppercase"
                >
                  Email address
                </label>
                <div className="group relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-400 transition-colors group-focus-within:text-[#22c55e]"
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3.5 pr-4 pl-11 text-sm text-white transition-all outline-none placeholder:text-neutral-500 focus:border-[#028619] focus:bg-white/[0.1] focus:ring-4 focus:ring-[#028619]/30"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold tracking-wider text-neutral-300 uppercase"
                  >
                    Password
                  </label>
                </div>

                <div className="group relative">
                  <Lock
                    size={18}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-400 transition-colors group-focus-within:text-[#22c55e]"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3.5 pr-12 pl-11 text-sm text-white transition-all outline-none placeholder:text-neutral-500 focus:border-[#028619] focus:bg-white/[0.1] focus:ring-4 focus:ring-[#028619]/30"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit Button in Client Primary #028619 */}
              <button
                type="submit"
                disabled={loading}
                className="group relative mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#028619] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#028619]/35 transition-all hover:bg-[#029e1d] hover:shadow-[#028619]/50 focus:ring-4 focus:ring-[#028619]/40 focus:outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-white/10 pt-5 text-center">
              <p className="text-xs text-neutral-400">
                © {new Date().getFullYear()} Farm Management System. All rights
                reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
