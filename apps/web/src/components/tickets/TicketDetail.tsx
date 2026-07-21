import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Divider,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Status } from '@stms/shared';
import type { Status as StatusType } from '@stms/shared';
import type { TicketDetailResponse } from '@/types/api';
import { StatusChip } from '@/components/common/StatusChip';
import { PriorityChip } from '@/components/common/PriorityChip';
import { StatusSelect } from '@/components/tickets/StatusSelect';
import { PrioritySelect } from '@/components/tickets/PrioritySelect';
import { AssigneeSelect } from '@/components/tickets/AssigneeSelect';
import { CommentList } from '@/components/tickets/CommentList';
import { CommentForm } from '@/components/tickets/CommentForm';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useRole } from '@/hooks/useRole';
import { useAuth } from '@/context/AuthContext';
import { useUpdateTicket } from '@/hooks/useUpdateTicket';
import { useCreateComment } from '@/hooks/useComments';
import { ApiError } from '@/api/client';
import { getErrorMessage } from '@/utils/errors';

interface TicketDetailProps {
  ticket: TicketDetailResponse;
}

const DESTRUCTIVE_STATUSES: StatusType[] = [Status.CANCELLED, Status.CLOSED];

export function TicketDetail({ ticket }: TicketDetailProps) {
  const { currentUser } = useAuth();
  const { canAssign, canChangePriority } = useRole();
  const updateTicket = useUpdateTicket(ticket.id);
  const createComment = useCreateComment(ticket.id);

  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [status, setStatus] = useState<StatusType>(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [assigneeId, setAssigneeId] = useState(ticket.assignedTo?.id ?? '');
  const [pendingStatus, setPendingStatus] = useState<StatusType | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    setTitle(ticket.title);
    setDescription(ticket.description);
    setStatus(ticket.status);
    setPriority(ticket.priority);
    setAssigneeId(ticket.assignedTo?.id ?? '');
  }, [ticket]);

  const canEditContent =
    canAssign || ticket.createdBy.id === currentUser?.id;

  const canComment =
    canAssign || ticket.createdBy.id === currentUser?.id;

  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const applyStatusChange = async (nextStatus: StatusType) => {
    try {
      await updateTicket.mutateAsync({ status: nextStatus });
      setStatus(nextStatus);
      showSnackbar('Status updated');
    } catch (error) {
      if (error instanceof ApiError && error.code === 'INVALID_STATUS_TRANSITION') {
        showSnackbar(error.message, 'error');
      } else {
        showSnackbar(getErrorMessage(error), 'error');
      }
      setStatus(ticket.status);
    }
  };

  const handleStatusChange = (nextStatus: StatusType) => {
    if (nextStatus === ticket.status) {
      return;
    }

    if (DESTRUCTIVE_STATUSES.includes(nextStatus)) {
      setPendingStatus(nextStatus);
      setConfirmOpen(true);
      return;
    }

    void applyStatusChange(nextStatus);
  };

  const handleConfirmStatus = () => {
    if (pendingStatus) {
      void applyStatusChange(pendingStatus);
    }
    setConfirmOpen(false);
    setPendingStatus(null);
  };

  const handleSaveDetails = async () => {
    try {
      await updateTicket.mutateAsync({ title, description });
      showSnackbar('Ticket updated');
    } catch (error) {
      showSnackbar(getErrorMessage(error), 'error');
    }
  };

  const handlePriorityChange = async (nextPriority: string) => {
    setPriority(nextPriority as typeof priority);
    try {
      await updateTicket.mutateAsync({ priority: nextPriority as typeof priority });
      showSnackbar('Priority updated');
    } catch (error) {
      showSnackbar(getErrorMessage(error), 'error');
      setPriority(ticket.priority);
    }
  };

  const handleAssigneeChange = async (nextAssigneeId: string | null) => {
    setAssigneeId(nextAssigneeId ?? '');
    try {
      await updateTicket.mutateAsync({ assignedTo: nextAssigneeId });
      showSnackbar('Assignee updated');
    } catch (error) {
      showSnackbar(getErrorMessage(error), 'error');
      setAssigneeId(ticket.assignedTo?.id ?? '');
    }
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
        <Box sx={{ flex: 1 }}>
          <Typography variant="overline" color="text.secondary">
            Ticket #{ticket.id.slice(0, 8)}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <StatusChip status={ticket.status} size="medium" />
            <PriorityChip priority={ticket.priority} size="medium" />
          </Stack>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <StatusSelect
            currentStatus={ticket.status}
            value={status}
            onChange={handleStatusChange}
          />
          {canChangePriority && (
            <PrioritySelect value={priority} onChange={handlePriorityChange} />
          )}
          {canAssign && (
            <AssigneeSelect value={assigneeId} onChange={handleAssigneeChange} />
          )}
        </Stack>
      </Stack>

      <Stack spacing={2}>
        <TextField
          label="Title"
          fullWidth
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={!canEditContent || updateTicket.isPending}
        />
        <TextField
          label="Description"
          fullWidth
          multiline
          minRows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={!canEditContent || updateTicket.isPending}
        />
        {canEditContent && (
          <Button
            variant="contained"
            onClick={() => void handleSaveDetails()}
            disabled={updateTicket.isPending}
            sx={{ alignSelf: 'flex-start' }}
          >
            Save Changes
          </Button>
        )}
      </Stack>

      <Box>
        <Typography variant="body2" color="text.secondary">
          Created by {ticket.createdBy.name} · Updated{' '}
          {new Date(ticket.updatedAt).toLocaleString()}
        </Typography>
      </Box>

      <Divider />

      <Box>
        <Typography variant="h6" gutterBottom>
          Comments
        </Typography>
        <CommentList comments={ticket.comments} />
        <Box sx={{ mt: 3 }}>
          {canComment ? (
            <CommentForm
              onSubmit={async (data) => {
                await createComment.mutateAsync(data);
                showSnackbar('Comment added');
              }}
              isSubmitting={createComment.isPending}
            />
          ) : (
            <Alert severity="info">You cannot comment on this ticket.</Alert>
          )}
        </Box>
      </Box>

      <ConfirmDialog
        open={confirmOpen}
        title={pendingStatus === Status.CANCELLED ? 'Cancel ticket?' : 'Close ticket?'}
        message={
          pendingStatus === Status.CANCELLED
            ? 'This will cancel the ticket. This action cannot be undone.'
            : 'This will close the ticket. This action cannot be undone.'
        }
        confirmLabel={pendingStatus === Status.CANCELLED ? 'Cancel Ticket' : 'Close Ticket'}
        onConfirm={handleConfirmStatus}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingStatus(null);
          setStatus(ticket.status);
        }}
        loading={updateTicket.isPending}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Stack>
  );
}
