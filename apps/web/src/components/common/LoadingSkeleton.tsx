import { Skeleton, Stack } from '@mui/material';

interface LoadingSkeletonProps {
  rows?: number;
  variant?: 'list' | 'detail';
}

export function LoadingSkeleton({ rows = 6, variant = 'list' }: LoadingSkeletonProps) {
  if (variant === 'detail') {
    return (
      <Stack spacing={2} data-testid="loading-skeleton">
        <Skeleton variant="text" width="60%" height={40} />
        <Skeleton variant="rectangular" height={120} />
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="rectangular" height={200} />
      </Stack>
    );
  }

  return (
    <Stack spacing={1} data-testid="loading-skeleton">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} variant="rectangular" height={64} sx={{ borderRadius: 1 }} />
      ))}
    </Stack>
  );
}
