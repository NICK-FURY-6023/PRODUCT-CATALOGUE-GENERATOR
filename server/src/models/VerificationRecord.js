import mongoose from 'mongoose';

const verificationRecordSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    field: { type: String, required: true },
    status: { type: String, enum: ['verified', 'unverified', 'unavailable'], required: true },
    sourceUrl: { type: String, default: '' },
    sourceLabel: { type: String, default: '' },
    value: { type: String, default: '' },
    verifiedAt: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

verificationRecordSchema.index({ product: 1, field: 1 });

export default mongoose.model('VerificationRecord', verificationRecordSchema);
