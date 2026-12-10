export type UserRole = "CLIENT" | "CARPENTER" | "ADMIN";

export type JobStatus =
  | "OPEN"
  | "QUOTED"
  | "ESCROW_FUNDED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DISPUTED";

export type QuoteStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export type DisputeStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED_CLIENT" | "RESOLVED_CARPENTER" | "SPLIT";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  location: string;
  verified: boolean;
  rating?: number;
  completed_jobs?: number;
  specialty?: string;
  bio?: string;
  portfolio_tags?: string[];
}

export interface Quote {
  id: string;
  job_id: string;
  carpenter_id: string;
  carpenter_name: string;
  carpenter_verified: boolean;
  carpenter_rating: number;
  labor_cost: number;
  materials_cost: number;
  estimated_days: number;
  notes: string;
  status: QuoteStatus;
  created_at: string;
}

export interface Job {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  budget_estimate: number;
  status: JobStatus;
  client_id: string;
  client_name: string;
  assigned_carpenter_id?: string;
  assigned_carpenter_name?: string;
  qr_token?: string;
  arrived_at?: string;
  quotes: Quote[];
  created_at: string;
}

export interface ChatMessage {
  id: string;
  job_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: UserRole;
  content: string;
  created_at: string;
}

export interface Dispute {
  id: string;
  job_id: string;
  job_title: string;
  opened_by_id: string;
  opened_by_name: string;
  reason: string;
  evidence_notes: string;
  status: DisputeStatus;
  resolution_notes?: string;
  escrow_amount: number;
  created_at: string;
}