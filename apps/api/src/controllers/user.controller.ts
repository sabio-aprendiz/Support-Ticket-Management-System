import type { NextFunction, Request, Response } from 'express';
import type { CreateAgentInput, RemoveAgentInput } from '@stms/shared';
import { UserService } from '../services/user.service.js';

const userService = new UserService();

export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await userService.list(req.user, req.query as never);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function listAgents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await userService.listAgents(req.user);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createAgent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await userService.createAgent(req.user, req.body as CreateAgentInput);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function removeAgent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await userService.removeAgent(
      req.user,
      req.params.id,
      req.body as RemoveAgentInput,
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
