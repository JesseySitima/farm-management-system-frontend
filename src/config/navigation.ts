
import type { UserRole } from "../types/auth";

export interface NavigationItem {
  label: string;
  path: string;
  icon: string;
  section?: string;
}

export const navigationByRole: Record<UserRole, NavigationItem[]> = {
  // ==========================================
  // ADMIN
  // ==========================================
  "System Administrator": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },
    {
      label: "Farms",
      path: "/farms",
      icon: "warehouse",
      section: "Business Management",
    },
    {
      label: "Users",
      path: "/users",
      icon: "users",
      section: "System Administration",
    },
    {
      label: "Roles & Permissions",
      path: "/roles",
      icon: "shield-check",
      section: "System Administration",
    },
    {
      label: "Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Monitoring & Reports",
    },
    {
      label: "System Settings",
      path: "/settings",
      icon: "settings",
      section: "System Administration",
    },
  ],

  // ==========================================
  // FARM OWNER
  // ==========================================
  "Farm Owner": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },

    // Farm Management
    {
      label: "My Farms",
      path: "/farms",
      icon: "warehouse",
      section: "Farm Management",
    },
    {
      label: "Employees",
      path: "/employees",
      icon: "users",
      section: "Farm Management",
    },
    {
      label: "Cash Advances",
      path: "/employee-cash-advances",
      icon: "wallet",
      section: "Farm Management",
    },

    // Production
    {
      label: "Livestock",
      path: "/flocks",
      icon: "bird",
      section: "Farm Production",
    },
    {
      label: "Vaccinations",
      path: "/vaccinations",
      icon: "syringe",
      section: "Farm Production",
    },
    {
      label: "Collections",
      path: "/product-collections",
      icon: "package-check",
      section: "Farm Production",
    },
    {
      label: "Product Inventory",
      path: "/product-inventory",
      icon: "boxes",
      section: "Farm Production",
    },

    // Shop Management
    {
      label: "Shops",
      path: "/shops",
      icon: "store",
      section: "Shop Management",
    },
    {
      label: "Shop Sales",
      path: "/shop-sales",
      icon: "shoppingCart",
      section: "Shop Management",
    },
    {
      label: "Daily Shop Reports",
      path: "/shop-daily-reports",
      icon: "clipboard-check",
      section: "Shop Management",
    },

    // Inventory and Procurement
    {
      label: "Inventory",
      path: "/inventory",
      icon: "boxes",
      section: "Inventory & Procurement",
    },
    {
      label: "Stock Receiving",
      path: "/inventory/stock-receiving",
      icon: "package-plus",
      section: "Inventory & Procurement",
    },
    {
      label: "Stock Movements",
      path: "/inventory/stock-movements",
      icon: "arrow-left-right",
      section: "Inventory & Procurement",
    },
    {
      label: "Suppliers",
      path: "/suppliers",
      icon: "truck",
      section: "Inventory & Procurement",
    },

    // Financial Management
    {
      label: "Finances",
      path: "/finances",
      icon: "wallet",
      section: "Finance & Reports",
    },
    {
      label: "Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Finance & Reports",
    },

    // Services
    {
      label: "Service Sales",
      path: "/service-sales",
      icon: "receipt",
      section: "Services",
    },

    // Business Configuration
    {
      label: "Species",
      path: "/species",
      icon: "paw-print",
      section: "Configurations",
    },
    {
      label: "Products",
      path: "/products",
      icon: "package",
      section: "Configurations",
    },
    {
      label: "Inventory Categories",
      path: "/inventory/categories",
      icon: "folder-tree",
      section: "Configurations",
    },
    {
      label: "Master Inventory Items",
      path: "/inventory/items",
      icon: "package",
      section: "Configurations",
    },
    {
      label: "Service Categories",
      path: "/services/categories",
      icon: "folder-tree",
      section: "Configurations",
    },
    {
      label: "Services",
      path: "/services",
      icon: "folder-tree",
      section: "Configurations",
    },
  ],

  // ==========================================
  // SHOP ASSISTANT
  // ==========================================
  "Shop Assistant": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },

    {
      label: "New Sale",
      path: "/sales/new",
      icon: "shopping-cart",
      section: "Sales",
    },
    {
      label: "Sales History",
      path: "/sales",
      icon: "receipt",
      section: "Sales",
    },
    {
      label: "Daily Shop Report",
      path: "/my-sales-reports",
      icon: "clipboard-check",
      section: "Sales",
    },

    {
      label: "Shop Stock",
      path: "/shop-stock",
      icon: "package",
      section: "Shop Management",
    },
    {
      label: "Customers",
      path: "/customers",
      icon: "users",
      section: "Shop Management",
    },
  ],

  // ==========================================
  // FARM ASSISTANT
  // ==========================================
  "Farm Assistant": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },

    {
      label: "Livestock",
      path: "/flocks",
      icon: "bird",
      section: "Farm Activities",
    },
    {
      label: "Vaccinations",
      path: "/vaccinations",
      icon: "syringe",
      section: "Farm Activities",
    },
    {
      label: "Daily Activities",
      path: "/activities",
      icon: "clipboard-check",
      section: "Farm Activities",
    },
    {
      label: "Collections",
      path: "/product-collections",
      icon: "package-check",
      section: "Production",
    },
  ],

  // ==========================================
  // OPERATIONS ASSISTANT
  // ==========================================
  "Operations Assistant": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },

    {
      label: "Inventory",
      path: "/inventory",
      icon: "boxes",
      section: "Inventory Management",
    },
    {
      label: "Product Inventory",
      path: "/product-inventory",
      icon: "package",
      section: "Inventory Management",
    },
    {
      label: "Stock Receiving",
      path: "/inventory/stock-receiving",
      icon: "package-plus",
      section: "Inventory Management",
    },
    {
      label: "Stock Movements",
      path: "/inventory/stock-movements",
      icon: "arrow-left-right",
      section: "Inventory Management",
    },
    {
      label: "Suppliers",
      path: "/suppliers",
      icon: "truck",
      section: "Procurement",
    },
  ],
};
