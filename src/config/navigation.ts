import type { UserRole } from "../types/auth";

export interface NavigationItem {
  label: string;
  path: string;
  icon: string;
  section?: string;
}

export const navigationByRole: Record<UserRole, NavigationItem[]> = {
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
      section: "Farm Management",
    },
    {
      label: "Users",
      path: "/users",
      icon: "users",
      section: "Administration",
    },
    {
      label: "Roles & Permissions",
      path: "/roles",
      icon: "shield-check",
      section: "Administration",
    },
    {
      label: "Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Reports & Analytics",
    },
    {
      label: "System Settings",
      path: "/settings",
      icon: "settings",
      section: "Administration",
    },
  ],

  "Farm Owner": [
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
      section: "Farm Management",
    },

    {
      label: "Employees",
      path: "/employees",
      icon: "users",
      section: "Staff Management",
    },
    {
      label: "Cash Advances",
      path: "/employee-cash-advances",
      icon: "wallet",
      section: "Staff Management",
    },
    {
      label: "Collections",
      path: "/product-collections",
      icon: "package-check",
      section: "Products Management",
    },
    {
      label: "Product Inventory",
      path: "/product-inventory",
      icon: "boxes",
      section: "Products Management",
    },
    {
      label: "Shops",
      path: "/shops",
      icon: "store",
      section: "Shop Management",
    },
    {
      label: "Shop Sales",
      path: "/shop-sales",
      icon: "dollarSign",
      section: "Shop Management",
    },
    {
      label: "Daily Shop Reports",
      path: "/shop-daily-reports",
      icon: "clipboard-check",
      section: "Shop Management",
    },

    /*
{
  label: "Livestock",
  path: "/livestock",
  icon: "paw-print",
  section: "Livestock Management",
},
*/
    {
      label: "Livestocks",
      path: "/flocks",
      icon: "bird",
      section: "Livestock Management",
    },
    {
      label: "Vaccinations",
      path: "/vaccinations",
      icon: "syringe",
      section: "Livestock Health",
    },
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
    {
      label: "Inventory",
      path: "/inventory",
      icon: "boxes",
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
      section: "Inventory Management",
    },
    {
      label: "Stock Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Reports & Analytics",
    },
    {
      label: "Service Sales",
      path: "/service-sales",
      icon: "receipt",
      section: "Services Management",
    },
    {
      label: "Species",
      path: "/species",
      icon: "paw-print",
      section: "Configuration",
    },
    {
      label: "Products",
      path: "/products",
      icon: "package",
      section: "Configuration",
    },
    {
      label: "Inventory Categories",
      path: "/inventory/categories",
      icon: "folder-tree",
      section: "Configuration",
    },
    {
      label: "Master Inventory Items",
      path: "/inventory/items",
      icon: "package",
      section: "Configuration",
    },
    {
      label: "Service Categories",
      path: "/services/categories",
      icon: "folder-tree",
      section: "Configuration",
    },
    {
      label: "Services",
      path: "/services",
      icon: "folder-tree",
      section: "Configuration",
    },
  ],

  "Farm Manager": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },
    {
      label: "Livestock",
      path: "/livestock",
      icon: "paw-print",
      section: "Livestock Management",
    },
    {
      label: "Breeding",
      path: "/breeding",
      icon: "dna",
      section: "Livestock Management",
    },
    {
      label: "Health Records",
      path: "/health",
      icon: "heart-pulse",
      section: "Livestock Management",
    },
    {
      label: "Staff",
      path: "/staff",
      icon: "users",
      section: "Farm Operations",
    },
    {
      label: "Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Reports & Analytics",
    },
  ],

  "Farm Supervisor": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },
    {
      label: "Livestock",
      path: "/livestock",
      icon: "paw-print",
      section: "Livestock Management",
    },
    {
      label: "Daily Activities",
      path: "/activities",
      icon: "clipboard-check",
      section: "Farm Operations",
    },
    {
      label: "Tasks",
      path: "/tasks",
      icon: "list-checks",
      section: "Farm Operations",
    },
    {
      label: "Health Records",
      path: "/health",
      icon: "heart-pulse",
      section: "Livestock Management",
    },
  ],

  "Farm Worker": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },
    {
      label: "My Tasks",
      path: "/tasks",
      icon: "list-checks",
      section: "My Work",
    },
    {
      label: "Daily Activities",
      path: "/activities",
      icon: "clipboard-check",
      section: "My Work",
    },
    {
      label: "My Livestock",
      path: "/livestock",
      icon: "paw-print",
      section: "Livestock Management",
    },
  ],

  Accountant: [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },
    {
      label: "Income",
      path: "/income",
      icon: "trending-up",
      section: "Financial Management",
    },
    {
      label: "Expenses",
      path: "/expenses",
      icon: "trending-down",
      section: "Financial Management",
    },
    {
      label: "Transactions",
      path: "/transactions",
      icon: "receipt",
      section: "Financial Management",
    },
    {
      label: "Financial Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Reports & Analytics",
    },
  ],

  Storekeeper: [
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
      label: "Inventory Categories",
      path: "/inventory/categories",
      icon: "folder-tree",
      section: "Inventory Management",
    },
    {
      label: "Stock Movements",
      path: "/stock-movements",
      icon: "arrow-left-right",
      section: "Inventory Management",
    },
    {
      label: "Suppliers",
      path: "/suppliers",
      icon: "truck",
      section: "Inventory Management",
    },
    {
      label: "Stock Reports",
      path: "/reports",
      icon: "chart-column",
      section: "Reports & Analytics",
    },
  ],
  "Sales Officer": [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "layout-dashboard",
      section: "Overview",
    },
    {
      label: "New Sale",
      path: "/sales/new",
      icon: "shoppingCart",
      section: "Sales Management",
    },
    {
      label: "Sales History",
      path: "/sales",
      icon: "receipt",
      section: "Sales Management",
    },
    {
      label: "Daily Shop Reports",
      path: "/my-sales-reports",
      icon: "clipboard-check",
      section: "Sales Management",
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
      section: "Customer Management",
    },
  ],
};
