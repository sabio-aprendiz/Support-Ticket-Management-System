export { Role, ROLES, type Role as RoleType } from './enums/role.js';
export { Priority, PRIORITIES, type Priority as PriorityType } from './enums/priority.js';
export {
  Status,
  STATUSES,
  TERMINAL_STATUSES,
  type Status as StatusType,
} from './enums/status.js';

export {
  ALLOWED_TRANSITIONS,
  getAllowedTransitions,
  isValidTransition,
} from './constants/stateMachine.js';

export {
  uuidSchema,
  paginationQuerySchema,
  uuidParamSchema,
  type PaginationQuery,
} from './schemas/common.js';

export {
  createTicketSchema,
  updateTicketSchema,
  listTicketsQuerySchema,
  type CreateTicketInput,
  type UpdateTicketInput,
  type ListTicketsQuery,
} from './schemas/ticket.js';

export {
  createCommentSchema,
  type CreateCommentInput,
} from './schemas/comment.js';

export {
  listUsersQuerySchema,
  type ListUsersQuery,
} from './schemas/user.js';

export {
  loginSchema,
  registerSchema,
  createAgentSchema,
  removeAgentSchema,
  type LoginInput,
  type RegisterInput,
  type CreateAgentInput,
  type RemoveAgentInput,
} from './schemas/auth.js';
