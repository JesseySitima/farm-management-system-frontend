
import api from "./api";

export interface FlockSpecies {
  id: string;
  code: string;
  name: string;
  management_type: "individual" | "flock";
}

export interface FlockFarm {
  id: string;
  name: string;
  farm_code: string;
}

export interface LivestockFlock {
  id: string;
  farm_id: string;
  species_id: string;
  flock_code: string;
  breed: string | null;
  total_quantity: number;
  male_quantity: number;
  female_quantity: number;
  purpose: string | null;
  date_established: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  species: FlockSpecies;
  farms: FlockFarm;
}

// CREATE ANIMAL GROUP
export interface CreateLivestockFlockData {
  farm_id: string;
  species_id: string;
  total_quantity: number;
  breed?: string;
  male_quantity?: number;
  female_quantity?: number;
  purpose?: string;
  date_established?: string;
  notes?: string;
}

// UPDATE ANIMAL GROUP
export type UpdateLivestockFlockData =
  Partial<CreateLivestockFlockData>;

interface LivestockFlocksResponse {
  success: boolean;
  message: string;
  data: LivestockFlock[];
}

interface SingleLivestockFlockResponse {
  success: boolean;
  message: string;
  data: LivestockFlock;
}

interface DeleteLivestockFlockResponse {
  success: boolean;
  message: string;
}

// GET ALL ANIMAL GROUPS
export const getLivestockFlocks = async (): Promise<LivestockFlock[]> => {
  const response = await api.get<LivestockFlocksResponse>(
    "/livestock-flocks",
  );

  return response.data.data;
};

// GET ANIMAL GROUP BY ID
export const getLivestockFlockById = async (
  id: string,
): Promise<LivestockFlock> => {
  const response = await api.get<SingleLivestockFlockResponse>(
    `/livestock-flocks/${id}`,
  );

  return response.data.data;
};

// CREATE ANIMAL GROUP
export const createLivestockFlock = async (
  groupData: CreateLivestockFlockData,
): Promise<LivestockFlock> => {
  const response = await api.post<SingleLivestockFlockResponse>(
    "/livestock-flocks",
    groupData,
  );

  return response.data.data;
};

// UPDATE ANIMAL GROUP
export const updateLivestockFlock = async (
  id: string,
  groupData: UpdateLivestockFlockData,
): Promise<LivestockFlock> => {
  const response = await api.put<SingleLivestockFlockResponse>(
    `/livestock-flocks/${id}`,
    groupData,
  );

  return response.data.data;
};

// DELETE ANIMAL GROUP
export const deleteLivestockFlock = async (
  id: string,
): Promise<DeleteLivestockFlockResponse> => {
  const response = await api.delete<DeleteLivestockFlockResponse>(
    `/livestock-flocks/${id}`,
  );

  return response.data;
};
