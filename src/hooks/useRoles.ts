
import { useEffect, useState } from "react";
import { getActiveRoles } from "../services/roles";
import type { Role } from "../services/roles";

interface UseRolesOptions {
  excludeSystemAdmin?: boolean;
}

export const useRoles = ({
  excludeSystemAdmin = false,
}: UseRolesOptions = {}) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getActiveRoles();

        const filteredRoles = excludeSystemAdmin
          ? data.filter(
              (role) =>
                role.name.trim().toLowerCase() !==
                "system administrator"
            )
          : data;

        setRoles(filteredRoles);
      } catch {
        setError("Failed to retrieve roles.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoles();
  }, [excludeSystemAdmin]);

  return { roles, loading, error };
};
