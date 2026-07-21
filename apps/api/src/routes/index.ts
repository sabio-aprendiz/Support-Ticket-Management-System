import { Router } from 'express';
import {
  createCommentSchema,
  createTicketSchema,
  listTicketsQuerySchema,
  listUsersQuerySchema,
  updateTicketSchema,
  uuidParamSchema,
} from '@stms/shared';
import {
  createComment,
  createTicket,
  getTicket,
  listTickets,
  listUsers,
  updateTicket,
} from '../controllers/index.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const ticketsRouter = Router();

ticketsRouter.get('/', authenticate, validate({ query: listTicketsQuerySchema }), listTickets);
ticketsRouter.post('/', authenticate, validate({ body: createTicketSchema }), createTicket);
ticketsRouter.get('/:id', authenticate, validate({ params: uuidParamSchema }), getTicket);
ticketsRouter.patch(
  '/:id',
  authenticate,
  validate({ params: uuidParamSchema, body: updateTicketSchema }),
  updateTicket,
);
ticketsRouter.post(
  '/:id/comments',
  authenticate,
  validate({ params: uuidParamSchema, body: createCommentSchema }),
  createComment,
);

const usersRouter = Router();
usersRouter.get('/', authenticate, validate({ query: listUsersQuerySchema }), listUsers);

export { ticketsRouter, usersRouter };
