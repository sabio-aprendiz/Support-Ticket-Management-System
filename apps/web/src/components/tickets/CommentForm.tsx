import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createCommentSchema, type CreateCommentInput } from '@stms/shared';
import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { mapApiErrorToForm } from '@/utils/errors';

interface CommentFormProps {
  onSubmit: (data: CreateCommentInput) => Promise<void>;
  isSubmitting?: boolean;
  disabled?: boolean;
}

export function CommentForm({ onSubmit, isSubmitting = false, disabled = false }: CommentFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateCommentInput>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: { message: '' },
  });

  const submitHandler = async (data: CreateCommentInput) => {
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      mapApiErrorToForm(error, setError);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(submitHandler)} noValidate>
      <Stack spacing={2}>
        <TextField
          label="Add a comment"
          fullWidth
          multiline
          minRows={3}
          disabled={disabled || isSubmitting}
          error={Boolean(errors.message)}
          helperText={errors.message?.message}
          {...register('message')}
        />
        {errors.root && <Alert severity="error">{errors.root.message}</Alert>}
        <Button
          type="submit"
          variant="contained"
          disabled={disabled || isSubmitting}
          sx={{ alignSelf: 'flex-start' }}
        >
          {isSubmitting ? 'Posting…' : 'Post Comment'}
        </Button>
      </Stack>
    </Box>
  );
}
