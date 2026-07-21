import { z } from 'zod';
import { PRIORITIES } from '../enums/priority.js';
import { STATUSES } from '../enums/status.js';
import { paginationQuerySchema } from './common.js';

export const createTicketSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(5000),
  priority: z.enum(PRIORITIES as [string, ...string[]]).optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;

export const updateTicketSchema = z
  .object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().min(1).max(5000).optional(),
    priority: z.enum(PRIORITIES as [string, ...string[]]).optional(),
    status: z.enum(STATUSES as [string, ...string[]]).optional(),
    assignedTo: z.string().uuid().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;

const commaSeparatedEnum = <T extends readonly string[]>(values: T) =>
  z
    .string()
    .transform((val) => val.split(',').map((s) => s.trim()))
    .pipe(z.array(z.enum(values as unknown as [string, ...string[]])));

export const listTicketsQuerySchema = paginationQuerySchema.extend({
  q: z.string().optional(),
  status: commaSeparatedEnum(STATUSES).optional(),
  priority: commaSeparatedEnum(PRIORITIES).optional(),
  assignedTo: z.string().uuid().optional(),
});

export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;
