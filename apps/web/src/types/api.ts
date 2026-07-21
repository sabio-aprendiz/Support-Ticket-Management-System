import type { Priority, Role, Status } from '@stms/shared';

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface TicketResponse {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  assignedTo: UserSummary | null;
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
}

export interface CommentResponse {
  id: string;
  message: string;
  createdBy: UserSummary;
  createdAt: string;
}

export interface TicketDetailResponse extends TicketResponse {
  comments: CommentResponse[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ValidationDetail {
  path: string;
  message: string;
}

export interface TicketListFilters {
  page?: number;
  limit?: number;
  q?: string;
  status?: string[];
  priority?: string[];
  assignedTo?: string;
}
