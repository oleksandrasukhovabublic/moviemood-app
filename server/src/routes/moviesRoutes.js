import express from 'express';
import * as controller from '../controllers/moviesController.js';
import { authOptional } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/', asyncHandler(controller.listMovies));
// /recommendations обов'язково оголошувати ДО /:id, інакше слово "recommendations" вважатиметься id
router.get('/recommendations', authOptional, asyncHandler(controller.getRecommendations));
router.get('/:id', asyncHandler(controller.getMovie));

export default router;
