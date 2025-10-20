import express from 'express';
import { createSlot, listSlots, bookSlot } from '../controllers/slots.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = express.Router();

router.post('/', authMiddleware, requireRole('doctor'), createSlot);
router.get('/', listSlots);
router.post('/book', authMiddleware, requireRole('patient'), bookSlot);

export default router;
