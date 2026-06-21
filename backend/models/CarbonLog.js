import mongoose from 'mongoose';

const carbonLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true, index: true }, // Format: YYYY-MM-DD
  // Raw activity values
  carKm: { type: Number, default: 0 },
  busKm: { type: Number, default: 0 },
  bikeKm: { type: Number, default: 0 },
  electricityKwh: { type: Number, default: 0 },
  acHours: { type: Number, default: 0 },
  waterLiters: { type: Number, default: 0 },
  foodType: { type: String, enum: ['Vegan', 'Vegetarian', 'Non-Vegetarian'], default: 'Vegetarian' },
  // Calculated emissions (kg CO2)
  transportEmission: { type: Number, default: 0 },
  electricityEmission: { type: Number, default: 0 },
  waterEmission: { type: Number, default: 0 },
  foodEmission: { type: Number, default: 0 },
  totalEmission: { type: Number, default: 0 }
}, { timestamps: true });

// Ensure a user can only have one log per date
carbonLogSchema.index({ userId: 1, date: 1 }, { unique: true });

const CarbonLog = mongoose.model('CarbonLog', carbonLogSchema);
export default CarbonLog;
