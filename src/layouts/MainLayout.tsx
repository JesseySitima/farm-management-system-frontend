import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Sprout,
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
  ShoppingCart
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
  shoppingCart: ShoppingCart
};

function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { theme, toggleTheme } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const user = JSON.parse(sessionStorage.getItem("user") || "{}");

  const role = user.role_name as UserRole;
  const navigationItems = navigationByRole[role] || [];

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

  const handleSectionToggle = (section: string) => {
    setExpandedSection((current) => (current === section ? null : section));
  };

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header
        className="h-16 shrink-0 bg-white dark:bg-gray-900
        border-b border-gray-200 dark:border-gray-800
        flex items-center justify-between px-5 z-30"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-gray-600 dark:text-gray-300
            hover:text-gray-900 dark:hover:text-white transition"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="flex items-center gap-2 text-green-800 dark:text-green-400">
            <Sprout size={28} />
            <span className="font-bold text-lg">Farm Management</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            className="p-2 rounded-lg text-gray-600 dark:text-gray-300
            hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* User Information */}
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              {user.first_name} {user.last_name}
            </p>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              {user.role_name}
            </p>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            title="Logout"
            className="flex items-center gap-2 text-gray-600
            dark:text-gray-300 hover:text-red-600
            dark:hover:text-red-400 transition"
          >
            <LogOut size={19} />
            <span className="hidden sm:block text-sm">Logout</span>
          </button>
        </div>
      </header>

      {/* Application Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 top-16 bottom-14
            bg-black/30 z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            w-64 shrink-0 bg-white dark:bg-gray-900
            border-r border-gray-200 dark:border-gray-800
            flex flex-col p-4 overflow-y-auto
            fixed md:static top-16 bottom-14 z-20
            transition-transform duration-200
            ${
              sidebarOpen
                ? "translate-x-0"
                : "-translate-x-full md:translate-x-0"
            }
          `}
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
                      className="w-full flex items-center
                      justify-between px-3 py-2 mb-1
                      text-xs font-semibold text-gray-400
                      dark:text-gray-500 uppercase tracking-wider
                      hover:text-green-800 dark:hover:text-green-400
                      transition"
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
                        `flex items-center gap-3 px-3 py-2.5
                        rounded-lg text-sm font-medium transition
                        ${
                          isActive
                            ? "bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-400"
                            : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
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
        <main
          className="flex-1 min-w-0 min-h-0
          overflow-y-auto p-5 md:p-8
          bg-gray-50 dark:bg-gray-950"
        >
          <Outlet />
        </main>
      </div>

      {/* Fixed Footer */}
      <footer
        className="h-14 shrink-0 bg-white dark:bg-gray-900
        border-t border-gray-200 dark:border-gray-800
        px-6 flex items-center justify-center z-30"
      >
        <p className="text-xs text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} Farm Management System. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}

export default MainLayout;
