
import { useCallback, useEffect, useState } from "react";
import {
  getShopUsers,
  assignShopUser,
  removeShopUser,
  type ShopUser,
  type AssignShopUserData,
} from "../services/shopUsers";

export const useShopUsers = () => {
  const [assignments, setAssignments] = useState<ShopUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getShopUsers();
      setAssignments(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch shop assignments"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const addAssignment = async (data: AssignShopUserData) => {
    try {
      const assignment = await assignShopUser(data);
      await fetchAssignments();
      return assignment;
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to assign user to shop"
      );
    }
  };

  const removeAssignment = async (id: string) => {
    try {
      await removeShopUser(id);
      await fetchAssignments();
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to remove shop assignment"
      );
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  return {
    assignments,
    loading,
    error,
    fetchAssignments,
    addAssignment,
    removeAssignment,
  };
};
