import mongoose from 'mongoose';

const posterSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    productCode: { type: String, required: true },
    productName: { type: String, default: '' },
    range: { type: String, default: '' },
    format: { type: String, enum: ['pdf', 'png'], required: true },
    config: { type: Object, default: {} },
    logoUrl: { type: String, default: '' },
    dealerName: { type: String, default: '' },
    customerCareNumber: { type: String, default: '1800-120-332222' },
    verificationStatus: { type: String, default: 'unverified' },
    fileUrl: { type: String, default: '' },
    fileName: { type: String, default: '' },
    status: { type: String, enum: ['generated', 'failed'], default: 'generated' },
    error: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Poster', posterSchema);
