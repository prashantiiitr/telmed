import express from 'express';
import { listMyAppointments, cancelAppointment } from '../controllers/appointments.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/me', authMiddleware, listMyAppointments);
router.post('/cancel', authMiddleware, cancelAppointment);

export default router;
