import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { ValidationDetail } from '@/types/api';
import { ApiError } from '@/api/client';

export function mapApiErrorToForm<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): string | null {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : 'An unexpected error occurred';
  }

  if (error.code === 'VALIDATION_ERROR' && Array.isArray(error.details)) {
    const details = error.details as ValidationDetail[];
    for (const detail of details) {
      setError(detail.path as Path<T>, { message: detail.message });
    }
    return error.message;
  }

  return error.message;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}
