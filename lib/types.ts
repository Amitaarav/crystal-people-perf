export type Role = "manager" | "employee";

export interface Employee {
  id: string;
  name: string;
  role: Role;
  title: string;
  email: string;
}

export interface Review {
  id: string;
  employee_id: string;
  reviewer_id: string;
  month: string; // ISO date string YYYY-MM-01
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  ai_assisted: boolean;
  created_at: string;
}

export interface CreateReviewInput {
  employee_id: string;
  reviewer_id: string;
  month: string; // YYYY-MM-01
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  ai_assisted: boolean;
}

export type StorageMode = "supabase" | "memory";
