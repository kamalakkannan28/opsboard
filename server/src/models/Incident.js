import mongoose from 'mongoose';
import { SEVERITIES, TRANSITIONS } from '../utils/transitions.js';

const text = (label, max) => ({
  type: String,
  trim: true,
  required: [true, `${label} is required`],
  maxlength: [max, `${label} must be at most ${max} characters`],
});

const incidentSchema = new mongoose.Schema(
  {
    title: text('Title', 100),
    service: text('Service', 50),
    description: { ...text('Description', 1000), required: false, default: '' },
    severity: { type: String, enum: SEVERITIES, default: 'medium' },
    status: { type: String, enum: Object.keys(TRANSITIONS), default: 'open' },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Incident', incidentSchema);
