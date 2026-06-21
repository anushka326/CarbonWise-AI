import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  points: { type: Number, default: 50 },
  category: { type: String, default: 'General' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  criteriaCode: { type: String, required: true },
  estimatedSaving: { type: Number, default: 0 },
  challengeDescription: { type: String, default: '' }
}, { timestamps: true });

const Challenge = mongoose.model('Challenge', challengeSchema);
export default Challenge;
