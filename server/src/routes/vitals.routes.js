import express from 'express';
import { submitVitals, getVitalsForPatient } from '../controllers/vitals.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = express.Router();

// patient submits their vitals
router.post('/', authMiddleware, requireRole('patient'), submitVitals);

// doctor or patient fetch vitals (doctor can pass patientId)
router.get('/', authMiddleware, getVitalsForPatient);

export default router;
