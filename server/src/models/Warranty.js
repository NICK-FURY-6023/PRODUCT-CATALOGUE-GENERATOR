import mongoose from 'mongoose';

const warrantySchema = new mongoose.Schema(
  {
    category: { type: String, required: true, trim: true },
    productLine: { type: String, default: '' },
    durationYears: { type: Number, default: 0 },
    durationText: { type: String, default: '' },
    description: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
    status: { type: String, enum: ['verified', 'unverified', 'unavailable'], default: 'unverified' },
    conditions: [{ type: String, default: '' }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

warrantySchema.index({ category: 1 });

export default mongoose.model('Warranty', warrantySchema);
