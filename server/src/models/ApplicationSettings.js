import mongoose from 'mongoose';

const applicationSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    dealerLogo: {
      filename: { type: String, default: '' },
      url: { type: String, default: '' },
      uploadedAt: { type: Date, default: null },
    },
    dealerName: { type: String, default: '' },
    customerCareNumber: { type: String, default: '1800-120-332222' },
  },
  { timestamps: true }
);

export default mongoose.model('ApplicationSettings', applicationSettingsSchema);
