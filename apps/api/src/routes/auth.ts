import { Router } from 'express';
import { loginSchema, registerSchema } from '@stms/shared';
import { getMe, login, register } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const authRouter = Router();

authRouter.post('/login', validate({ body: loginSchema }), login);
authRouter.post('/register', validate({ body: registerSchema }), register);
authRouter.get('/me', authenticate, getMe);

export { authRouter };
