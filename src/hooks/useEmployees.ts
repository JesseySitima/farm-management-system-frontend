
import { useCallback, useEffect, useState } from "react";

import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  assignEmployeeToFarm,
  removeEmployeeFromFarm,
  assignEmployeeToShop,
  removeEmployeeFromShop,
} from "../services/employees";

import type {
  Employee,
  EmployeeStatusFilter,
  CreateEmployeeData,
  CreateEmployeeResponse,
  UpdateEmployeeData,
  EmployeeFarmAssignment,
  EmployeeShopAssignment,
} from "../services/employees";

export const useEmployees = (
  status: EmployeeStatusFilter = "all",
  search = ""
) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH EMPLOYEES
  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getEmployees(status, search);

      setEmployees(data);
    } catch (err) {
      const apiError = err as {
        response?: { data?: { message?: string } };
      };

      setError(
        apiError.response?.data?.message ||
          "Failed to retrieve employees."
      );
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  // GET SINGLE EMPLOYEE
  const fetchEmployeeById = async (
    id: string
  ): Promise<Employee> => {
    return await getEmployeeById(id);
  };

  // CREATE EMPLOYEE
  const addEmployee = async (
    employeeData: CreateEmployeeData
  ): Promise<CreateEmployeeResponse> => {
    const response = await createEmployee(employeeData);

    await fetchEmployees();

    return response;
  };

  // UPDATE EMPLOYEE
  const editEmployee = async (
    id: string,
    employeeData: UpdateEmployeeData
  ): Promise<Employee> => {
    const employee = await updateEmployee(id, employeeData);

    await fetchEmployees();

    return employee;
  };

  // ASSIGN EMPLOYEE TO FARM
  const assignToFarm = async (
    employeeId: string,
    farmId: string,
    assignedBy?: string
  ): Promise<EmployeeFarmAssignment> => {
    const assignment = await assignEmployeeToFarm(
      employeeId,
      farmId,
      assignedBy
    );

    await fetchEmployees();

    return assignment;
  };

  // REMOVE EMPLOYEE FROM FARM
  const removeFromFarm = async (
    employeeId: string,
    farmId: string
  ): Promise<void> => {
    await removeEmployeeFromFarm(employeeId, farmId);

    await fetchEmployees();
  };

  // ASSIGN EMPLOYEE TO SHOP
  const assignToShop = async (
    employeeId: string,
    shopId: string,
    assignedBy?: string
  ): Promise<EmployeeShopAssignment> => {
    const assignment = await assignEmployeeToShop(
      employeeId,
      shopId,
      assignedBy
    );

    await fetchEmployees();

    return assignment;
  };

  // REMOVE EMPLOYEE FROM SHOP
  const removeFromShop = async (
    employeeId: string,
    shopId: string
  ): Promise<void> => {
    await removeEmployeeFromShop(employeeId, shopId);

    await fetchEmployees();
  };

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  return {
    employees,
    loading,
    error,
    fetchEmployees,
    fetchEmployeeById,
    addEmployee,
    editEmployee,
    assignToFarm,
    removeFromFarm,
    assignToShop,
    removeFromShop,
  };
};
