
import SystemAdminDashboard from "./SystemAdminDashboard";
import FarmOwnerDashboard from "./FarmOwnerDashboard";
import ShopAssistantDashboard from "./ShopAssistantDashboard";
import FarmAssistantDashboard from "./FarmAssistantDashboard";
import OperationsAssistantDashboard from "./OperationsAssistantDashboard";

function Dashboard() {
  let user = {};

  try {
    user = JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const roleName = (user as { role_name?: string }).role_name;

  switch (roleName) {
    case "System Administrator":
      return <SystemAdminDashboard />;

    case "Farm Owner":
      return <FarmOwnerDashboard />;

    case "Shop Assistant":
      return <ShopAssistantDashboard />;

    case "Farm Assistant":
      return <FarmAssistantDashboard />;

    case "Operations Assistant":
      return <OperationsAssistantDashboard />;

    default:
      return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Dashboard unavailable
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Your account does not have a recognised role. Please contact your
            system administrator.
          </p>
        </div>
      );
  }
}

export default Dashboard;
