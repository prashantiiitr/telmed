import express from 'express';
import { listAlertsForUser, acknowledgeAlert } from '../controllers/alerts.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = express.Router();

router.get('/me', authMiddleware, listAlertsForUser);
router.post('/ack', authMiddleware, requireRole('doctor'), acknowledgeAlert);

export default router;
