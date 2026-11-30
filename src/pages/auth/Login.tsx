import { useState } from "react";
import {
  Eye,
  EyeOff,
  Sprout,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  SunMedium,
  Activity,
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
        err.response?.data?.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-emerald-950 text-white selection:bg-emerald-400 selection:text-emerald-950">
      {/* Full-Bleed Custom Background Image */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat transition-transform duration-1000"
        style={{
          backgroundImage: `url('/images/farm-bg.jpg')`,
        }}
      />

      {/* Layered Atmospheric Gradients for Contrast & Depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/85 via-emerald-950/65 to-stone-950/90" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_55%)]" />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-6 py-8 lg:flex-row lg:items-center lg:px-12">
        {/* Left Editorial Hero Section */}
        <div className="flex flex-col justify-between lg:h-[620px] lg:w-1/2 lg:pr-12">
          {/* Brand Pill */}
          <div className="inline-flex w-fit items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400 text-emerald-950 shadow-sm">
              <Sprout size={18} strokeWidth={2.5} />
            </div>
            <span className="text-sm font-semibold tracking-wide text-emerald-50">
              Farm Management
            </span>
          </div>

          {/* Main Headline (Desktop) */}
          <div className="my-10 hidden lg:block">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-200 backdrop-blur-sm">
              <SunMedium size={14} className="text-amber-300" />
              <span>Smart Precision Agriculture</span>
            </div>

            <h1 className="text-5xl font-bold tracking-tight text-white xl:text-6xl xl:leading-[1.1]">
              Growing smarter.
              <span className="mt-1 block bg-gradient-to-r from-emerald-300 via-lime-200 to-amber-200 bg-clip-text text-transparent">
                Managing better.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-relaxed text-emerald-100/80">
              Monitor field operations, track crop health, and streamline daily
              agronomic decisions from one unified workspace.
            </p>

            {/* Decorative Glass Telemetry Cards */}
            <div className="mt-10 grid max-w-md grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                  <Activity size={14} />
                  <span>Field Operations</span>
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white">
                  Real-time Sync
                </p>
                <p className="text-xs text-emerald-100/60">
                  Unified crop & resource logs
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                  <Sprout size={14} />
                  <span>Yield Insights</span>
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white">
                  Data-Driven
                </p>
                <p className="text-xs text-emerald-100/60">
                  Seasonal analytics & forecasting
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Footer Note */}
          <p className="hidden text-xs tracking-wider text-emerald-200/60 uppercase lg:block">
            Precision Farm Operations Suite
          </p>
        </div>

        {/* Right Frosted Glass Login Card */}
        <div className="my-auto flex w-full justify-center lg:w-1/2 lg:justify-end">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-stone-950/60 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-10">
            <div className="mb-8">
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Welcome back
              </h2>
              <p className="mt-2 text-sm text-emerald-100/70">
                Sign in to access your farm management dashboard.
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
                  className="mb-2 block text-xs font-semibold tracking-wider text-emerald-100/80 uppercase"
                >
                  Email address
                </label>
                <div className="group relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-emerald-200/50 transition-colors group-focus-within:text-emerald-400"
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/5 py-3.5 pr-4 pl-11 text-sm text-white transition-all outline-none placeholder:text-white/35 focus:border-emerald-400/70 focus:bg-white/10 focus:ring-4 focus:ring-emerald-400/15"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold tracking-wider text-emerald-100/80 uppercase"
                  >
                    Password
                  </label>
                </div>

                <div className="group relative">
                  <Lock
                    size={18}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-emerald-200/50 transition-colors group-focus-within:text-emerald-400"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/5 py-3.5 pr-12 pl-11 text-sm text-white transition-all outline-none placeholder:text-white/35 focus:border-emerald-400/70 focus:bg-white/10 focus:ring-4 focus:ring-emerald-400/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-lg p-1 text-emerald-200/60 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-lime-400 py-3.5 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-500/25 transition-all hover:from-emerald-300 hover:to-lime-300 hover:shadow-emerald-400/40 focus:ring-4 focus:ring-emerald-400/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in to Dashboard</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-emerald-100/45">
              © {new Date().getFullYear()} Farm Management System. All rights
              reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;