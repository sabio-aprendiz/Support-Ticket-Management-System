import type { NextFunction, Request, Response } from 'express';
import type { CreateCommentInput, CreateTicketInput, ListTicketsQuery, ListUsersQuery, UpdateTicketInput } from '@stms/shared';
import { CommentService } from '../services/comment.service.js';
import { TicketService } from '../services/ticket.service.js';
import { UserService } from '../services/user.service.js';

const ticketService = new TicketService();
const commentService = new CommentService();
const userService = new UserService();

export async function createTicket(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await ticketService.create(req.user, req.body as CreateTicketInput);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await ticketService.list(req.user, req.query as unknown as ListTicketsQuery);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getTicket(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await ticketService.getById(req.user, req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateTicket(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await ticketService.update(req.user, req.params.id, req.body as UpdateTicketInput);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createComment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await commentService.create(req.user, req.params.id, (req.body as CreateCommentInput).message);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await userService.list(req.user, req.query as unknown as ListUsersQuery);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
