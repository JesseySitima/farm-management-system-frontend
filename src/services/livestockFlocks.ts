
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

export type LivestockMovementType =
  | "new_stock"
  | "sale"
  | "death"
  | "adjustment";

export type AdjustmentDirection = "increase" | "decrease";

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

// RECORD MOVEMENT
export interface RecordLivestockMovementData {
  movement_type: LivestockMovementType;
  male_quantity: number;
  female_quantity: number;
  adjustment_direction?: AdjustmentDirection;
  reason?: string;
  reference_number?: string;
}

// MOVEMENT HISTORY USER
export interface MovementRecordedByUser {
  id: string;
  first_name: string;
  last_name: string;
}

// MOVEMENT HISTORY RECORD
export interface LivestockMovement {
  id: string;
  livestock_flock_id: string;
  movement_type: LivestockMovementType;
  adjustment_direction: AdjustmentDirection | null;
  male_quantity: number;
  female_quantity: number;

  previous_male_quantity: number;
  previous_female_quantity: number;
  previous_total_quantity: number;

  new_male_quantity: number;
  new_female_quantity: number;
  new_total_quantity: number;

  reason: string | null;
  reference_number: string | null;
  recorded_by: string;
  recorded_by_user: MovementRecordedByUser | null;
  created_at: string;
}

// MOVEMENT RECORDING RESULT
export interface RecordLivestockMovementResult {
  success: boolean;
  message: string;
  movement_id: string;
  previous_total: number;
  new_total: number;
  male_quantity: number;
  female_quantity: number;
}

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

interface LivestockMovementResponse {
  success: boolean;
  message: string;
  data: RecordLivestockMovementResult;
}

interface LivestockMovementHistoryResponse {
  success: boolean;
  message: string;
  data: LivestockMovement[];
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

// RECORD ANIMAL GROUP MOVEMENT
export const recordLivestockMovement = async (
  flockId: string,
  movementData: RecordLivestockMovementData,
): Promise<RecordLivestockMovementResult> => {
  const response = await api.post<LivestockMovementResponse>(
    `/livestock-flocks/${flockId}/movements`,
    movementData,
  );

  return response.data.data;
};

// GET ANIMAL GROUP MOVEMENT HISTORY
export const getLivestockMovementHistory = async (
  flockId: string,
): Promise<LivestockMovement[]> => {
  const response = await api.get<LivestockMovementHistoryResponse>(
    `/livestock-flocks/${flockId}/movements`,
  );

  return response.data.data;
};
