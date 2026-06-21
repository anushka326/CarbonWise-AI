import express from 'express';
import { saveCarbonLog, getCarbonAnalytics, getCarbonScoreStatus, getOffsetRecommendations } from '../services/carbonService.js';
import { protect } from '../middleware/auth.js';
import CarbonLog from '../models/CarbonLog.js';

const router = express.Router();

// Log daily carbon footprint
router.post('/log', protect, async (req, res) => {
  const { date, carKm, busKm, bikeKm, electricityKwh, acHours, waterLiters, foodType } = req.body;

  if (!date) {
    return res.status(400).json({ message: 'Date is required (YYYY-MM-DD)' });
  }

  // Realistic input validation
  const numCarKm = Number(carKm || 0);
  const numBusKm = Number(busKm || 0);
  const numBikeKm = Number(bikeKm || 0);
  const numElectricityKwh = Number(electricityKwh || 0);
  const numAcHours = Number(acHours || 0);
  const numWaterLiters = Number(waterLiters || 0);

  if (numCarKm < 0 || numBusKm < 0 || numBikeKm < 0 || numElectricityKwh < 0 || numAcHours < 0 || numWaterLiters < 0) {
    return res.status(400).json({ message: 'Input values cannot be negative.' });
  }
  if (numAcHours > 24) {
    return res.status(400).json({ message: 'AC usage cannot exceed 24 hours/day.' });
  }

  try {
    const log = await saveCarbonLog(req.user._id, {
      date,
      carKm: numCarKm,
      busKm: numBusKm,
      bikeKm: numBikeKm,
      electricityKwh: numElectricityKwh,
      acHours: numAcHours,
      waterLiters: numWaterLiters,
      foodType: foodType || 'Vegetarian'
    });

    const scoreInfo = getCarbonScoreStatus(log.totalEmission);

    // Fetch last 7 days of logs (including the current date log)
    const rollingLogs = await CarbonLog.find({
      userId: req.user._id,
      date: { $lte: log.date }
    })
    .sort({ date: -1 })
    .limit(7);

    const { recommendations, contributions } = getOffsetRecommendations(log, rollingLogs);

    res.status(201).json({
      message: 'Carbon log saved successfully',
      log,
      scoreInfo,
      offsets: recommendations,
      contributions
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get a carbon log for a specific date (or today)
router.get('/log/:date', protect, async (req, res) => {
  const { date } = req.params;

  try {
    const log = await CarbonLog.findOne({ userId: req.user._id, date });
    if (!log) {
      return res.status(404).json({ message: 'No log found for this date', hasLog: false });
    }

    const scoreInfo = getCarbonScoreStatus(log.totalEmission);

    // Fetch last 7 days of logs (including the current date log)
    const rollingLogs = await CarbonLog.find({
      userId: req.user._id,
      date: { $lte: log.date }
    })
    .sort({ date: -1 })
    .limit(7);

    const { recommendations, contributions } = getOffsetRecommendations(log, rollingLogs);

    res.json({
      hasLog: true,
      log,
      scoreInfo,
      offsets: recommendations,
      contributions
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get analytics data for Recharts dashboard and KPIs
router.get('/analytics', protect, async (req, res) => {
  try {
    const analytics = await getCarbonAnalytics(req.user._id);
    res.json(analytics);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
