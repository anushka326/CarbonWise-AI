import express from 'express';
import { getChallengesForUser, completeUserChallenge } from '../services/challengeService.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// List all challenges, decorated with completed-status for today
router.get('/list/:date', protect, async (req, res) => {
  const { date } = req.params; // Format: YYYY-MM-DD
  try {
    const list = await getChallengesForUser(req.user._id, date);
    res.json(list);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Mark a challenge as completed today
router.post('/complete', protect, async (req, res) => {
  const { challengeId, date } = req.body; // YYYY-MM-DD

  if (!challengeId || !date) {
    return res.status(400).json({ message: 'challengeId and date are required' });
  }

  try {
    const result = await completeUserChallenge(req.user._id, challengeId, date);
    res.json({
      message: 'Challenge completed successfully!',
      user: result.user,
      challenge: result.challenge
    });
  } catch (error) {
    try {
      const parsedError = JSON.parse(error.message);
      res.status(400).json(parsedError);
    } catch (e) {
      res.status(400).json({ message: error.message });
    }
  }
});

export default router;
