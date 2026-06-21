import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import CarbonLog from '../models/CarbonLog.js';
import { calculateSustainabilityScore } from './carbonService.js';
import { CAR_KG_CO2_PER_KM, ELECTRICITY_KG_CO2_PER_KWH } from '../config/constants.js';

export const registerUser = async (name, email, password) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('User already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    points: 0,
    streakCount: 0,
    completedChallenges: [],
    badges: []
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    token: generateToken(user._id)
  };
};

export const loginUser = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    points: user.points,
    streakCount: user.streakCount,
    carbonGoal: user.carbonGoal,
    badges: user.badges,
    token: generateToken(user._id)
  };
};

export const getUserProfile = async (userId) => {
  const user = await User.findById(userId)
    .populate('completedChallenges.challengeId')
    .select('-password');
  if (!user) {
    throw new Error('User not found');
  }

  // Calculate statistics
  let totalCarbonSaved = 0;
  user.completedChallenges.forEach(cc => {
    if (cc.challengeId && typeof cc.challengeId.estimatedSaving === 'number') {
      totalCarbonSaved += cc.challengeId.estimatedSaving;
    }
  });

  const logs = await CarbonLog.find({ userId }).sort({ date: -1 }).limit(7);
  const weeklyAverage = logs.length > 0
    ? parseFloat((logs.reduce((acc, log) => acc + log.totalEmission, 0) / logs.length).toFixed(2))
    : 0.0;

  const sustainabilityScore = calculateSustainabilityScore(user, logs);
  const treesEquivalent = parseFloat((totalCarbonSaved / 22.0).toFixed(2));
  const kmsAvoided = parseFloat((totalCarbonSaved / CAR_KG_CO2_PER_KM).toFixed(1));
  const kwhSaved = parseFloat((totalCarbonSaved / ELECTRICITY_KG_CO2_PER_KWH).toFixed(1));

  let sustainabilityGrade = 'B';
  if (logs.length > 0) {
    if (weeklyAverage <= 3.0) sustainabilityGrade = 'A+';
    else if (weeklyAverage <= 5.0) sustainabilityGrade = 'A';
    else if (weeklyAverage <= 8.0) sustainabilityGrade = 'B';
    else if (weeklyAverage <= 12.0) sustainabilityGrade = 'C';
    else sustainabilityGrade = 'D';
  } else {
    sustainabilityGrade = 'A';
  }

  const userObj = user.toObject();
  userObj.sustainabilityStats = {
    totalCarbonSaved: parseFloat(totalCarbonSaved.toFixed(2)),
    challengesCompleted: user.completedChallenges.length,
    sustainabilityScore,
    treesEquivalent,
    kmsAvoided,
    kwhSaved,
    sustainabilityGrade,
    weeklyAverage,
    streakCount: user.streakCount || 0
  };

  return userObj;
};

export const updateUserGoal = async (userId, carbonGoal) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  user.carbonGoal = carbonGoal;
  await user.save();
  return user;
};

export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d'
  });
};
