import { useEffect, useState, useRef } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Warehouse,
  Users,
  ShieldCheck,
  ChartColumn,
  Settings,
  Wallet,
  HeartPulse,
  ListChecks,
  TrendingUp,
  TrendingDown,
  Receipt,
  Boxes,
  Package,
  Truck,
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  PawPrint,
  Bird,
  PackageCheck,
  PackagePlus,
  FolderTree,
  Dna,
  ClipboardCheck,
  Syringe,
  Store,
  DollarSign,
  ShoppingCart,
  User as UserIcon,
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import { navigationByRole } from "../config/navigation";
import type { UserRole } from "../types/auth";

const iconMap = {
  "layout-dashboard": LayoutDashboard,
  warehouse: Warehouse,
  users: Users,
  "shield-check": ShieldCheck,
  "chart-column": ChartColumn,
  settings: Settings,
  "paw-print": PawPrint,
  bird: Bird,
  wallet: Wallet,
  "heart-pulse": HeartPulse,
  "clipboard-check": ClipboardCheck,
  "list-checks": ListChecks,
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,
  receipt: Receipt,
  boxes: Boxes,
  package: Package,
  "package-check": PackageCheck,
  "package-plus": PackagePlus,
  truck: Truck,
  "folder-tree": FolderTree,
  dna: Dna,
  "arrow-left-right": ArrowLeftRight,
  syringe: Syringe,
  store: Store,
  dollarSign:DollarSign,
  shoppingCart: ShoppingCart,
};

function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const role = user.role_name as UserRole;
  const navigationItems = navigationByRole[role] || [];

  // User initials for avatar badge
  const initials =
    `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase() ||
    "U";

  // Find the section containing the current page
  const activeItem = [...navigationItems]
    .sort((a, b) => b.path.length - a.path.length)
    .find(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`),
    );

  // Automatically expand the active page's section
  useEffect(() => {
    setExpandedSection(activeItem?.section ?? null);
  }, [location.pathname, role]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSectionToggle = (section: string) => {
    setExpandedSection((current) => (current === section ? null : section));
  };

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* Redesigned Modern Header */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-gray-200/80 bg-white/85 backdrop-blur-xl dark:border-gray-800/80 dark:bg-gray-900/85">
        {/* Top Client Brand Accent Line */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#028619] via-[#22c55e] to-[#028619]" />

        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Drawer Button + Company Logo + Breadcrumb Context */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200/80 bg-gray-50 text-gray-700 transition hover:border-[#028619]/40 hover:bg-[#028619]/10 hover:text-[#028619] xl:hidden dark:border-gray-800 dark:bg-gray-800/70 dark:text-gray-200 dark:hover:text-[#4ade80]"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Brand Logo & Title */}
            <NavLink
              to="/dashboard"
              className="group flex items-center gap-3 focus:outline-none"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200/90 bg-white p-0.5 shadow-sm transition-transform group-hover:scale-105 dark:border-gray-700">
                <img
                  src="/assets/images/logo2.png"
                  alt="Company Logo"
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>

              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-gray-900 sm:text-lg dark:text-white">
                  Yakumudzi Investment
                </span>
                <span className="hidden text-[10px] font-semibold tracking-wider text-[#028619] uppercase sm:block dark:text-[#4ade80]">
                  Enterprise Portal
                </span>
              </div>
            </NavLink>

            {/* Active Page Pill (Visible on Desktop) */}
            {activeItem && (
              <div className="hidden items-center gap-2.5 lg:flex">
                <span className="h-5 w-px bg-gray-200 dark:bg-gray-800" />
                <div className="flex items-center gap-2 rounded-full border border-[#028619]/20 bg-[#028619]/10 px-3 py-1 text-xs font-semibold text-[#028619] dark:border-[#4ade80]/20 dark:bg-[#028619]/20 dark:text-[#4ade80]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#028619] dark:bg-[#4ade80]" />
                  <span>{activeItem.label}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Theme Switcher + User Profile Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Theme Toggle Pill */}
            <button
              type="button"
              onClick={toggleTheme}
              title={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
              aria-label={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200/80 bg-gray-50 text-gray-600 transition hover:border-[#028619]/40 hover:bg-[#028619]/10 hover:text-[#028619] dark:border-gray-800 dark:bg-gray-800/70 dark:text-gray-300 dark:hover:text-[#4ade80]"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* User Profile Trigger & Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-gray-50/80 p-1.5 pr-2.5 transition hover:border-[#028619]/40 hover:bg-white sm:pr-3 dark:border-gray-800 dark:bg-gray-800/60 dark:hover:bg-gray-800"
              >
                {/* Avatar Circle in #028619 */}
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#028619] text-xs font-bold tracking-wide text-white shadow-sm">
                  {initials}
                </div>

                {/* Name & Role (Hidden on extra-small screens) */}
                <div className="hidden text-left sm:block">
                  <p className="max-w-[140px] truncate text-xs font-semibold text-gray-800 dark:text-gray-100">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-[11px] font-medium text-[#028619] dark:text-[#4ade80]">
                    {user.role_name || "Staff"}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`text-gray-400 transition-transform duration-200 ${
                    profileMenuOpen ? "rotate-180 text-[#028619]" : ""
                  }`}
                />
              </button>

              {/* Dropdown Popover */}
              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xl shadow-black/10 dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/50">
                  {/* User Info Summary */}
                  <div className="border-b border-gray-100 bg-gray-50/70 px-4 py-3.5 dark:border-gray-800 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#028619] text-xs font-bold text-white">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900 dark:text-white">
                          {user.first_name} {user.last_name}
                        </p>
                        <span className="mt-0.5 inline-flex items-center gap-1 rounded-md bg-[#028619]/15 px-2 py-0.5 text-[11px] font-semibold text-[#028619] dark:bg-[#028619]/30 dark:text-[#4ade80]">
                          <UserIcon size={11} />
                          {user.role_name || "User"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Actions */}
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut size={17} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Application Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 top-[67px] bottom-14 z-20 bg-black/40 backdrop-blur-xs xl:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-[67px] bottom-14 z-20 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-gray-200 bg-white p-4 transition-transform duration-200 xl:static xl:translate-x-0 dark:border-gray-800 dark:bg-gray-900 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <nav className="space-y-4">
            {navigationItems.map((item, index) => {
              const Icon = iconMap[item.icon as keyof typeof iconMap];

              const showSectionHeading =
                item.section &&
                item.section !== navigationItems[index - 1]?.section;

              const isExpanded = item.section === expandedSection;

              return (
                <div key={item.path}>
                  {/* Section Heading */}
                  {showSectionHeading && item.section && (
                    <button
                      type="button"
                      onClick={() => handleSectionToggle(item.section!)}
                      className="mb-1 flex w-full items-center justify-between px-3 py-2 text-xs font-semibold tracking-wider text-gray-400 uppercase transition hover:text-[#028619] dark:text-gray-500 dark:hover:text-[#4ade80]"
                    >
                      <span>{item.section}</span>

                      {isExpanded ? (
                        <ChevronDown size={15} />
                      ) : (
                        <ChevronRight size={15} />
                      )}
                    </button>
                  )}

                  {/* Navigation Link */}
                  {(!item.section || isExpanded) && (
                    <NavLink
                      to={item.path}
                      end
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? "bg-[#028619]/10 font-semibold text-[#028619] dark:bg-[#028619]/25 dark:text-[#4ade80]"
                            : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                        }`
                      }
                    >
                      {Icon && <Icon size={19} />}
                      {item.label}
                    </NavLink>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Scrollable Page Content */}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-gray-50 p-5 md:p-8 dark:bg-gray-950">
          <Outlet />
        </main>
      </div>

      {/* Fixed Footer */}
      <footer className="z-30 flex h-14 shrink-0 items-center justify-center border-t border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-gray-900">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} Farm Management System. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}

export default MainLayout;
 