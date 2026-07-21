import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createTicketSchema, type CreateTicketInput } from '@stms/shared';
import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
} from '@mui/material';
import { PrioritySelect } from '@/components/tickets/PrioritySelect';
import { useRole } from '@/hooks/useRole';
import { mapApiErrorToForm } from '@/utils/errors';

interface TicketFormProps {
  onSubmit: (data: CreateTicketInput) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export function TicketForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
}: TicketFormProps) {
  const { canChangePriority } = useRole();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
    },
  });

  const priority = watch('priority') ?? 'MEDIUM';

  const submitHandler = async (data: CreateTicketInput) => {
    setServerError(null);
    try {
      await onSubmit(data);
    } catch (error) {
      const message = mapApiErrorToForm(error, setError);
      if (message) {
        setServerError(message);
      }
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(submitHandler)} noValidate>
      <Stack spacing={3}>
        {serverError && <Alert severity="error">{serverError}</Alert>}

        <TextField
          label="Title"
          fullWidth
          required
          error={Boolean(errors.title)}
          helperText={errors.title?.message}
          {...register('title')}
        />

        <TextField
          label="Description"
          fullWidth
          required
          multiline
          minRows={4}
          error={Boolean(errors.description)}
          helperText={errors.description?.message}
          {...register('description')}
        />

        {canChangePriority && (
          <PrioritySelect
            value={priority}
            onChange={(value) => setValue('priority', value as CreateTicketInput['priority'])}
          />
        )}

        <Stack direction="row" spacing={2}>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Creating…' : 'Create Ticket'}
          </Button>
          {onCancel && (
            <Button type="button" variant="outlined" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
        </Stack>
      </Stack>
    </Box>
  );
}
