
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import Login from "./pages/auth/Login";
import ChangePassword from "./pages/auth/ChangePassword";

import Dashboard from "./pages/dashboards/Dashboard";
import ProtectedRoute from "./components/ProtectedRoutes";
import MainLayout from "./layouts/MainLayout";

import UsersPage from "./pages/users/Users";
import FarmsPage from "./pages/farms/Farms";
import EmployeesPage from "./pages/employees/EmployeesPage";
import SpeciesPage from "./pages/species/Species";
import LivestockPage from "./pages/livestock/Livestock";
import Flocks from "./pages/flocks/Flocks";

import InventoryCategoriesPage from "./pages/inventory/InventoryCategories";
import Suppliers from "./pages/inventory/Suppliers";
import InventoryItems from "./pages/inventory/InventoryItems";
import StockReceiving from "./pages/inventory/StockReceiving";
import StockMovements from "./pages/inventory/StockMovements";
import Inventory from "./pages/inventory/Inventory";

import Products from "./pages/collections/Product";
import ProductCollections from "./pages/collections/ProductCollections";
import Vaccinations from "./pages/vaccinations/Vaccinations";

import Shops from "./pages/shops/Shops";
import ProductInventory from "./pages/product-inventory/ProductInventory";

import SalesPersonStock from "./pages/sales-person/SalesPersonStock";
import NewSale from "./pages/sales-person/NewSale";
import SalesHistory from "./pages/sales-person/SalesHistory";
import MySalesReports from "./pages/sales-person/MySalesReports";

import EmployeeCashAdvancesPage from "./pages/employees/EmployeeCashAdvancesPage";

import ShopDailyReportsPage from "./pages/shops/ShopDailyReportsPage";
import ShopSales from "./pages/shops/components/ShopSales";

import ServiceCategories from "./pages/services/ServiceCategories";
import Services from "./pages/services/Services";
import ServiceSales from "./pages/services/ServiceSales";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Authenticated password-change page, without MainLayout */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/change-password"
            element={<ChangePassword />}
          />
        </Route>

        {/* Protected Application Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/users" element={<UsersPage />} />
            <Route path="/farms" element={<FarmsPage />} />

            <Route path="/employees" element={<EmployeesPage />} />
            <Route
              path="/employee-cash-advances"
              element={<EmployeeCashAdvancesPage />}
            />

            <Route path="/species" element={<SpeciesPage />} />
            <Route path="/livestock" element={<LivestockPage />} />
            <Route path="/flocks" element={<Flocks />} />
            <Route path="/vaccinations" element={<Vaccinations />} />

            <Route path="/shops" element={<Shops />} />

            <Route
              path="/inventory/categories"
              element={<InventoryCategoriesPage />}
            />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/inventory/items" element={<InventoryItems />} />

            <Route
              path="/inventory/stock-receiving"
              element={<StockReceiving />}
            />
            <Route
              path="/inventory/stock-movements"
              element={<StockMovements />}
            />

            <Route path="/inventory" element={<Inventory />} />
            <Route path="/products" element={<Products />} />

            <Route
              path="/product-collections"
              element={<ProductCollections />}
            />

            <Route
              path="/product-inventory"
              element={<ProductInventory />}
            />

            <Route path="/shop-stock" element={<SalesPersonStock />} />
            <Route path="/sales/new" element={<NewSale />} />
            <Route path="/sales" element={<SalesHistory />} />
            <Route
              path="/my-sales-reports"
              element={<MySalesReports />}
            />

            <Route path="/shop-sales" element={<ShopSales />} />

            <Route
              path="/shop-daily-reports"
              element={<ShopDailyReportsPage />}
            />

            <Route
              path="/services/categories"
              element={<ServiceCategories />}
            />
            <Route path="/services" element={<Services />} />
            <Route path="/service-sales" element={<ServiceSales />} />
          </Route>
        </Route>

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
