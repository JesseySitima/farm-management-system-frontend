
export type UserRole =
  | "System Administrator"
  | "Farm Owner"
  | "Shop Assistant"
  | "Farm Assistant"
  | "Operations Assistant";

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role_id: string;
  role_name: UserRole;
  must_change_password: boolean;
}

export interface AuthData {
  token: string;
  user: User;
}
