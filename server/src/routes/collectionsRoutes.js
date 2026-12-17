import express from 'express';
import * as controller from '../controllers/collectionsController.js';
import { authRequired } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.use(authRequired);
router.get('/', asyncHandler(controller.listCollections));
router.post('/', asyncHandler(controller.createCollection));
router.delete('/:id', asyncHandler(controller.deleteCollection));
router.post('/:id/movies', asyncHandler(controller.addMovie));
router.delete('/:id/movies/:movieId', asyncHandler(controller.removeMovie));

export default router;
