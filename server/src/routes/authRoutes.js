import express from 'express';
import * as controller from '../controllers/authController.js';
import { authOptional, authRequired } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.post('/register', asyncHandler(controller.register));
router.post('/login', asyncHandler(controller.login));
router.get('/me', authRequired, controller.me);
// logout не вимагає дійсного токена: вийти можна завжди, навіть якщо сесія вже закінчилась
router.post('/logout', authOptional, controller.logout);

export default router;
