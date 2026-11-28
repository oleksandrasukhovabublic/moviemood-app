import express from 'express';
import { updateProfile } from '../controllers/profileController.js';
import { authRequired } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.patch('/', authRequired, asyncHandler(updateProfile));

export default router;
