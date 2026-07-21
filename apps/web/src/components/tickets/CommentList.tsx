import { Avatar, Box, Chip, Stack, Typography } from '@mui/material';
import type { CommentResponse } from '@/types/api';

interface CommentListProps {
  comments: CommentResponse[];
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString();
}

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No comments yet.
      </Typography>
    );
  }

  return (
    <Stack spacing={2}>
      {comments.map((comment) => (
        <Box
          key={comment.id}
          sx={{
            display: 'flex',
            gap: 2,
            p: 2,
            borderRadius: 1,
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Avatar sx={{ width: 36, height: 36 }}>
            {comment.createdBy.name.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Typography variant="subtitle2">{comment.createdBy.name}</Typography>
              <Chip label={comment.createdBy.role} size="small" variant="outlined" />
              <Typography variant="caption" color="text.secondary">
                {formatDate(comment.createdAt)}
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {comment.message}
            </Typography>
          </Box>
        </Box>
      ))}
    </Stack>
  );
}
