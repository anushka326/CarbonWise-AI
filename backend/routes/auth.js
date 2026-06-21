import express from 'express';
import { registerUser, loginUser, getUserProfile, updateUserGoal } from '../services/authService.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Register User
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide all fields' });
  }

  try {
    const data = await registerUser(name, email, password);
    res.status(201).json(data);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const data = await loginUser(email, password);
    res.json(data);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get User Profile (Protected)
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await getUserProfile(req.user._id);
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update Carbon Goal (Protected)
router.put('/goal', protect, async (req, res) => {
  const { carbonGoal } = req.body;

  if (carbonGoal === undefined || carbonGoal < 0) {
    return res.status(400).json({ message: 'Invalid carbon goal' });
  }

  try {
    const user = await updateUserGoal(req.user._id, Number(carbonGoal));
    res.json({
      message: 'Carbon goal updated successfully',
      carbonGoal: user.carbonGoal
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
