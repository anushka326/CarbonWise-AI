import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  earnedAt: { type: Date, default: Date.now }
});

const completedChallengeSchema = new mongoose.Schema({
  challengeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge', required: true },
  completedAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  points: { type: Number, default: 0 },
  streakCount: { type: Number, default: 0 },
  lastChallengeCompletedDate: { type: String, default: null }, // YYYY-MM-DD
  carbonGoal: { type: Number, default: 5 }, // Daily limit in kg CO2
  badges: [badgeSchema],
  completedChallenges: [completedChallengeSchema]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
