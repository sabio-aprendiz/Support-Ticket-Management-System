import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { RemoveAgentInput } from '@stms/shared';
import { useApi } from '@/context/ApiContext';
import { useAgents } from '@/hooks/useAgents';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { getErrorMessage } from '@/utils/errors';
import type { UserSummary } from '@/types/api';

export function AgentsPage() {
  const { users } = useApi();
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useAgents();
  const agents = data?.data ?? [];

  const [addOpen, setAddOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<UserSummary | null>(null);
  const [reassignStrategy, setReassignStrategy] =
    useState<RemoveAgentInput['reassignStrategy']>('distribute');
  const [formError, setFormError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const createMutation = useMutation({
    mutationFn: () => users.createAgent({ name: name.trim(), email: email.trim(), password }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['agents'] });
      await queryClient.invalidateQueries({ queryKey: ['users'] });
      setAddOpen(false);
      setName('');
      setEmail('');
      setPassword('');
      setFormError(null);
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const removeMutation = useMutation({
    mutationFn: () => {
      if (!removeTarget) {
        throw new Error('No agent selected');
      }
      return users.removeAgent(removeTarget.id, { reassignStrategy });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['agents'] });
      await queryClient.invalidateQueries({ queryKey: ['users'] });
      await queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setRemoveTarget(null);
      setReassignStrategy('distribute');
    },
  });

  if (isLoading) {
    return <LoadingSkeleton rows={4} />;
  }

  if (error) {
    return <ErrorAlert message={getErrorMessage(error)} />;
  }

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Agents
          </Typography>
          <Typography color="text.secondary">
            Add support agents or remove inactive ones. Open tickets can be redistributed or left
            unassigned for manual assignment.
          </Typography>
        </Box>
        <Button variant="contained" onClick={() => setAddOpen(true)}>
          Add agent
        </Button>
      </Box>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {agents.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3}>
                <Typography color="text.secondary">No active agents found.</Typography>
              </TableCell>
            </TableRow>
          ) : (
            agents.map((agent) => (
              <TableRow key={agent.id}>
                <TableCell>{agent.name}</TableCell>
                <TableCell>{agent.email}</TableCell>
                <TableCell align="right">
                  <Button color="error" onClick={() => setRemoveTarget(agent)}>
                    Remove
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add agent</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              label="Full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Temporary password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              fullWidth
              helperText="At least 8 characters"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending || !name || !email || password.length < 8}
          >
            {createMutation.isPending ? 'Adding...' : 'Add agent'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(removeTarget)} onClose={() => setRemoveTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Remove agent</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography>
              Remove <strong>{removeTarget?.name}</strong> and handle their open and in-progress
              tickets:
            </Typography>
            <FormControl>
              <RadioGroup
                value={reassignStrategy}
                onChange={(event) =>
                  setReassignStrategy(event.target.value as RemoveAgentInput['reassignStrategy'])
                }
              >
                <FormControlLabel
                  value="distribute"
                  control={<Radio />}
                  label="Distribute open tickets equally among remaining agents"
                />
                <FormControlLabel
                  value="unassign"
                  control={<Radio />}
                  label="Move open tickets to unassigned for manual reassignment"
                />
              </RadioGroup>
            </FormControl>
            {removeMutation.error && (
              <Alert severity="error">{getErrorMessage(removeMutation.error)}</Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRemoveTarget(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => removeMutation.mutate()}
            disabled={removeMutation.isPending}
          >
            {removeMutation.isPending ? 'Removing...' : 'Remove agent'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
