import express from 'express';
import { getAICoachSuggestions } from '../services/aiService.js';
import { protect } from '../middleware/auth.js';
import CarbonLog from '../models/CarbonLog.js';

const router = express.Router();

// Retrieve structured AI suggestions based on daily and history logs
router.post('/coach', protect, async (req, res) => {
  const { date } = req.body; // YYYY-MM-DD

  if (!date) {
    return res.status(400).json({ message: 'Date (YYYY-MM-DD) is required to gather context' });
  }

  try {
    // 1. Fetch current log for the date
    const currentLog = await CarbonLog.findOne({ userId: req.user._id, date });

    // 2. Fetch history logs (last 7 logs excluding current date)
    const historyLogs = await CarbonLog.find({ 
      userId: req.user._id, 
      date: { $ne: date } 
    })
    .sort({ date: -1 })
    .limit(7);

    // 3. Request insights from Gemini API or fallback model
    const suggestions = await getAICoachSuggestions(
      currentLog,
      historyLogs,
      req.user.carbonGoal
    );

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve AI coaching insights', error: error.message });
  }
});

export default router;
