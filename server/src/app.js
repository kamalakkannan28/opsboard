import express from 'express';
import cors from 'cors';
import incidentRoutes from './routes/incidentRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.use('/api/incidents', incidentRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
