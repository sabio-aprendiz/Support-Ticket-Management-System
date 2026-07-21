import type { RegisterInput } from '@stms/shared';
import type { UserSummary } from '@/types/api';
import { ApiError } from '@/api/client';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001/api/v1';

export interface LoginResponse {
  token: string;
  user: UserSummary;
}

async function parseError(response: Response): Promise<never> {
  const body = await response.json();
  throw new ApiError(
    body.error.code,
    body.error.message,
    response.status,
    body.error.details,
  );
}

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<LoginResponse>;
}

export async function registerRequest(input: RegisterInput): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<LoginResponse>;
}

export async function getMeRequest(token: string): Promise<UserSummary> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<UserSummary>;
}
