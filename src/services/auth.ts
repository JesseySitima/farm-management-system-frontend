
import api from "./api";
import type { User, AuthData } from "../types/auth";

interface LoginResponse {
  success: boolean;
  message: string;
  data: AuthData;
}

export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/auth/login", {
    email,
    password,
  });

  return response.data;
};

// CHANGE PASSWORD

export interface ChangePasswordData {
 
  new_password: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    must_change_password: boolean;
  };
}

export const changePassword = async (
  passwordData: ChangePasswordData
): Promise<ChangePasswordResponse> => {
  const response = await api.post<ChangePasswordResponse>(
    "/auth/change-password",
    passwordData
  );

  return response.data;
};

// REGISTER USER

export interface RegisterUserData {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  password: string;
  role_id?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data?: User;
}

export const registerUser = async (
  userData: RegisterUserData
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>(
    "/auth/register",
    userData
  );

  return response.data;
};
