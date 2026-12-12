import { Router } from 'express';
import mongoose from 'mongoose';
import * as incidents from '../controllers/incidentController.js';
import HttpError from '../utils/HttpError.js';

const router = Router();

router.param('id', (req, res, next, id) =>
  next(mongoose.isValidObjectId(id) ? undefined : new HttpError(400, 'Invalid incident id'))
);

router.get('/', incidents.listIncidents);
router.get('/stats', incidents.getStats);
router.post('/', incidents.createIncident);
router.put('/:id', incidents.updateIncident);
router.patch('/:id/status', incidents.changeStatus);
router.delete('/:id', incidents.deleteIncident);

export default router;
