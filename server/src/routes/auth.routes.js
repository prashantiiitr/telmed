import express from 'express';
import { requestOtp, verifyOtp } from '../controllers/auth.controller.js';
import { otpRequestLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

router.post('/request-otp', otpRequestLimiter, requestOtp);
router.post('/verify-otp', verifyOtp);

export default router;
