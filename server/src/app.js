import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import errorHandler from './middlewares/errorHandler.js';

import documentsRouter from './routes/documents.routes.js'
import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import slotsRoutes from './routes/slots.routes.js';
import appointmentsRoutes from './routes/appointments.routes.js';
import vitalsRoutes from './routes/vitals.routes.js';
import alertsRoutes from './routes/alerts.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());


app.get('/health', (req, res) => res.json({ ok: true }));


app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/slots', slotsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/vitals', vitalsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/documents', documentsRouter);



app.use(errorHandler);

export default app;
