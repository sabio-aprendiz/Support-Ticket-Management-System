import { Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { TicketResponse } from '@/types/api';
import { StatusChip } from '@/components/common/StatusChip';
import { PriorityChip } from '@/components/common/PriorityChip';

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

interface TicketCardProps {
  ticket: TicketResponse;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const navigate = useNavigate();

  return (
    <Card variant="outlined">
      <CardActionArea onClick={() => navigate(`/tickets/${ticket.id}`)}>
        <CardContent>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
          >
            <BoxSection ticket={ticket} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

function BoxSection({ ticket }: { ticket: TicketResponse }) {
  return (
    <>
      <Stack spacing={0.5} sx={{ flex: 1 }}>
        <Typography variant="subtitle1" fontWeight={600}>
          {ticket.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap>
          {ticket.description}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Updated {formatRelativeTime(ticket.updatedAt)} ·{' '}
          {ticket.assignedTo?.name ?? 'Unassigned'}
        </Typography>
      </Stack>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <StatusChip status={ticket.status} />
        <PriorityChip priority={ticket.priority} />
      </Stack>
    </>
  );
}
