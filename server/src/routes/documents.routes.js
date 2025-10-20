
import express from 'express';
import multer from 'multer';
import { uploadDocumentHandler, listMyDocuments } from '../controllers/documents.controller.js';
import  authMiddleware from '../middlewares/auth.middleware.js' 

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } }); 
router.post('/upload', authMiddleware, upload.single('file'), uploadDocumentHandler);
router.get('/me', authMiddleware, listMyDocuments);

export default router;
