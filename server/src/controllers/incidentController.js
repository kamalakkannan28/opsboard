import Incident from '../models/Incident.js';
import { canTransition } from '../utils/transitions.js';
import HttpError from '../utils/HttpError.js';

const EDITABLE = ['title', 'service', 'description', 'severity'];

// Only copy fields a client is allowed to set.
const pickEditable = (body = {}) =>
  Object.fromEntries(EDITABLE.filter((key) => key in body).map((key) => [key, body[key]]));

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findIncident(id) {
  const incident = await Incident.findById(id);
  if (!incident) throw new HttpError(404, 'Incident not found');
  return incident;
}

export async function listIncidents(req, res) {
  const { status, severity, search } = req.query;
  const filter = {};
  if (typeof status === 'string' && status) filter.status = status;
  if (typeof severity === 'string' && severity) filter.severity = severity;
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: pattern }, { service: pattern }];
  }
  res.json(await Incident.find(filter).sort({ createdAt: -1 }).limit(100));
}

export async function getStats(req, res) {
  const rows = await Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = { open: 0, investigating: 0, resolved: 0 };
  rows.forEach(({ _id, count }) => (stats[_id] = count));
  res.json(stats);
}

export async function createIncident(req, res) {
  res.status(201).json(await Incident.create(pickEditable(req.body)));
}

export async function updateIncident(req, res) {
  const incident = await findIncident(req.params.id);
  incident.set(pickEditable(req.body));
  res.json(await incident.save());
}

export async function changeStatus(req, res) {
  const next = req.body?.status;
  const incident = await findIncident(req.params.id);
  if (!canTransition(incident.status, next)) {
    throw new HttpError(409, `Cannot move from ${incident.status} to ${next}`);
  }
  incident.status = next;
  incident.resolvedAt = next === 'resolved' ? new Date() : null;
  res.json(await incident.save());
}

export async function deleteIncident(req, res) {
  const incident = await findIncident(req.params.id);
  await incident.deleteOne();
  res.status(204).end();
}
