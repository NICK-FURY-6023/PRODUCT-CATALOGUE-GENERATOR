import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    productCode: { type: String, required: true, trim: true, unique: true, index: true },
    enteredCode: { type: String, default: null, trim: true },
    name: { type: String, required: true, trim: true },
    range: { type: String, default: '' },
    description: { type: String, default: '' },
    mrp: { type: Number, default: 0 },
    mrpCurrency: { type: String, default: 'INR' },
    finish: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductCategory', default: null },
    productType: { type: String, default: '' },
    material: { type: String, default: '' },
    dimensions: { type: String, default: '' },
    compatibility: { type: String, default: '' },
    workingPressure: { type: String, default: '' },
    waterTemperature: { type: String, default: '' },
    flowType: { type: String, default: '' },
    flowRate: { type: String, default: '' },
    flowRates: [{ pressure: String, rate: String, source: { type: String, default: 'official' } }],
    specialTechnology: { type: String, default: '' },
    cleaningSystem: { type: String, default: '' },
    installationRequirement: { type: String, default: '' },
    unverifiedFields: { type: [String], default: [] },
    features: [
      {
        heading: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
      },
    ],
    warrantyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warranty', default: null },
    warrantyCategory: { type: String, default: '' },
    warrantyProduct: { type: String, default: '' },
    warrantyDurationYears: { type: Number, default: 0 },
    warrantyDurationText: { type: String, default: '' },
    warrantyStatus: { type: String, enum: ['verified', 'unverified', 'unavailable'], default: 'unverified' },
    status: {
      type: String,
      enum: ['draft', 'verified', 'partially_verified', 'unverified'],
      default: 'draft',
    },
    verificationNote: { type: String, default: '' },
    sourceUrls: [{ label: { type: String }, url: { type: String } }],
    officialSnapshot: { type: Object, default: null },
    verificationTimestamp: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', productCode: 'text' });

export default mongoose.model('Product', productSchema);
