import User from '../models/User.js';
import Challenge from '../models/Challenge.js';
import CarbonLog from '../models/CarbonLog.js';

// Helper to determine the user's highest emission category based on average of last 7 logged days
const getHighestCategoryForUser = async (userId) => {
  const logs = await CarbonLog.find({ userId }).sort({ date: -1 }).limit(7);
  if (logs.length === 0) {
    return 'Transport'; // Default fallback
  }

  let transport = 0, electricity = 0, water = 0, food = 0;
  logs.forEach(log => {
    transport += log.transportEmission || 0;
    electricity += log.electricityEmission || 0;
    water += log.waterEmission || 0;
    food += log.foodEmission || 0;
  });

  const categories = [
    { name: 'Transport', value: transport },
    { name: 'Electricity', value: electricity },
    { name: 'Water', value: water },
    { name: 'Food', value: food }
  ];
  categories.sort((a, b) => b.value - a.value);
  return categories[0].name;
};

// Helper to check if a challenge criteria is already satisfied in today's log
const isCriteriaSatisfied = (criteriaCode, log) => {
  if (!log) return false;
  switch (criteriaCode) {
    case 'BIKE_KM_2':
      return log.bikeKm >= 2;
    case 'BUS_KM':
      return log.busKm > 0;
    case 'CARPOOL_FRIEND':
      return log.carKm === 0;
    case 'COMBINE_ERRANDS':
      return log.carKm === 0 && log.busKm === 0 && log.bikeKm === 0;
    case 'AC_HOURS_LIMIT':
      return log.acHours <= 2;
    case 'ELEC_LIMIT':
      return log.electricityKwh > 0 && log.electricityKwh <= 5;
    case 'AC_OFF':
      return log.acHours === 0;
    case 'NATURAL_LIGHT':
      return log.electricityKwh > 0 && log.electricityKwh <= 8;
    case 'UNPLUG_DEVICES':
      return log.electricityKwh > 0 && log.electricityKwh <= 10;
    case 'WATER_LIMIT':
      return log.waterLiters > 0 && log.waterLiters <= 100;
    case 'WATER_LIMIT_LOW':
      return log.waterLiters > 0 && log.waterLiters <= 70;
    case 'SHOWER_5MIN':
      return log.waterLiters > 0 && log.waterLiters <= 120;
    case 'TAP_OFF_BRUSH':
      return log.waterLiters > 0 && log.waterLiters <= 150;
    case 'DIET_VEG':
      return log.foodType === 'Vegetarian' || log.foodType === 'Vegan';
    case 'DIET_VEGAN':
      return log.foodType === 'Vegan';
    case 'CHOOSE_LOCAL':
      return log.foodType === 'Vegetarian' || log.foodType === 'Vegan';
    case 'NO_FOOD_WASTE':
      return false; // always eligible to show
    default:
      return false;
  }
};

// Get list of challenges, marked with whether this user has completed them today
export const getChallengesForUser = async (userId, todayStr) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // 1. Calculate average emissions per category over the last 7 logged days to prioritize
  const logs = await CarbonLog.find({ userId }).sort({ date: -1 }).limit(7);
  let transport = 0, electricity = 0, water = 0, food = 0;
  let totalCarKm = 0, totalAcHours = 0;
  logs.forEach(log => {
    transport += log.transportEmission || 0;
    electricity += log.electricityEmission || 0;
    water += log.waterEmission || 0;
    food += log.foodEmission || 0;
    totalCarKm += log.carKm || 0;
    totalAcHours += log.acHours || 0;
  });

  const totalEmissions = transport + electricity + water + food;
  const highestCategory = await getHighestCategoryForUser(userId);

  // Determine allocation count for highest category
  // If the highest category contributes significantly (>=30% of total emissions),
  // allocate 4 challenges (80%) to it. Else, allocate 3 challenges (60%).
  let highestCategoryCount = 3;
  if (totalEmissions > 0) {
    const highestValue = {
      'Transport': transport,
      'Electricity': electricity,
      'Water': water,
      'Food': food
    }[highestCategory] || 0;

    if (highestValue / totalEmissions >= 0.3) {
      highestCategoryCount = 4;
    }
  }
  const otherCategoryCount = 5 - highestCategoryCount;

  // 2. Identify recently completed challenges (completed within the last 3 days, excluding today)
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  const recentlyCompletedIds = user.completedChallenges
    .filter(cc => {
      const completedDate = new Date(cc.completedAt);
      const dateStr = completedDate.toISOString().split('T')[0];
      return completedDate >= threeDaysAgo && dateStr !== todayStr;
    })
    .map(cc => cc.challengeId.toString());

  // 3. Fetch today's log to filter out already satisfied criteria
  const todayLog = await CarbonLog.findOne({ userId, date: todayStr });

  // 4. Fetch all challenges
  const allChallenges = await Challenge.find({});

  const completedTodayIds = user.completedChallenges
    .filter(cc => {
      const ccDateStr = new Date(cc.completedAt).toISOString().split('T')[0];
      return ccDateStr === todayStr;
    })
    .map(cc => cc.challengeId.toString());

  // Filter available challenges
  const availableChallenges = allChallenges.filter(c => {
    // Keep challenges completed today
    if (completedTodayIds.includes(c._id.toString())) {
      return true;
    }
    // Exclude recently completed (last 3 days)
    if (recentlyCompletedIds.includes(c._id.toString())) {
      return false;
    }
    // Exclude already satisfied criteria
    if (isCriteriaSatisfied(c.criteriaCode, todayLog)) {
      return false;
    }
    return true;
  });

  // Helper to adjust priority weights based on usage patterns (low priority for zero usage challenges, but not removing them)
  const getChallengePriority = (challenge) => {
    if (challenge.criteriaCode === 'CARPOOL_FRIEND' && totalCarKm === 0) {
      return -10;
    }
    if ((challenge.criteriaCode === 'AC_OFF' || challenge.criteriaCode === 'AC_HOURS_LIMIT') && totalAcHours === 0) {
      return -10;
    }
    return 0;
  };

  // Separate pools
  let targetPool = availableChallenges.filter(c => c.category === highestCategory);
  let otherPool = availableChallenges.filter(c => c.category !== highestCategory);

  // Sort pools to prioritize based on emissions and zero-usage relevance
  targetPool.sort((a, b) => getChallengePriority(b) - getChallengePriority(a));

  // Prioritize categories with non-zero average emissions
  otherPool.sort((a, b) => {
    const getCategoryVal = (cat) => {
      return {
        'Transport': transport,
        'Electricity': electricity,
        'Water': water,
        'Food': food
      }[cat] || 0;
    };
    const catDiff = getCategoryVal(b.category) - getCategoryVal(a.category);
    if (catDiff !== 0) return catDiff;
    return getChallengePriority(b) - getChallengePriority(a);
  });

  // Fallbacks: If pools are too small, relax constraints (allow satisfied ones, then recently completed ones)
  if (targetPool.length < highestCategoryCount) {
    const relaxedTargets = allChallenges.filter(c => 
      c.category === highestCategory && 
      !recentlyCompletedIds.includes(c._id.toString())
    );
    targetPool = relaxedTargets;
  }
  if (targetPool.length < highestCategoryCount) {
    const fullyRelaxedTargets = allChallenges.filter(c => c.category === highestCategory);
    targetPool = fullyRelaxedTargets;
  }

  if (otherPool.length < otherCategoryCount) {
    const relaxedOthers = allChallenges.filter(c => 
      c.category !== highestCategory && 
      !recentlyCompletedIds.includes(c._id.toString())
    );
    otherPool = relaxedOthers;
  }
  if (otherPool.length < otherCategoryCount) {
    const fullyRelaxedOthers = allChallenges.filter(c => c.category !== highestCategory);
    otherPool = fullyRelaxedOthers;
  }

  // Combine selection
  const selectedChallenges = [];
  const completedTodayChallenges = allChallenges.filter(c => completedTodayIds.includes(c._id.toString()));

  // Add completed today first
  completedTodayChallenges.forEach(c => {
    selectedChallenges.push(c);
  });

  // Add from target pool
  targetPool.forEach(c => {
    if (selectedChallenges.length < 5 && !selectedChallenges.some(sc => sc._id.toString() === c._id.toString())) {
      const currentHighestCount = selectedChallenges.filter(sc => sc.category === highestCategory).length;
      if (currentHighestCount < highestCategoryCount) {
        selectedChallenges.push(c);
      }
    }
  });

  // Add from other pool
  otherPool.forEach(c => {
    if (selectedChallenges.length < 5 && !selectedChallenges.some(sc => sc._id.toString() === c._id.toString())) {
      selectedChallenges.push(c);
    }
  });

  // Fill in any gaps
  if (selectedChallenges.length < 5) {
    allChallenges.forEach(c => {
      if (selectedChallenges.length < 5 && !selectedChallenges.some(sc => sc._id.toString() === c._id.toString())) {
        selectedChallenges.push(c);
      }
    });
  }

  return selectedChallenges.map(challenge => ({
    _id: challenge._id,
    title: challenge.title,
    points: challenge.points,
    category: challenge.category,
    difficulty: challenge.difficulty,
    criteriaCode: challenge.criteriaCode,
    estimatedSaving: challenge.estimatedSaving,
    challengeDescription: challenge.challengeDescription,
    completed: completedTodayIds.includes(challenge._id.toString())
  }));
};

// Complete a challenge with verification criteria matching log values
export const completeUserChallenge = async (userId, challengeId, dateStr) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const challenge = await Challenge.findById(challengeId);
  if (!challenge) {
    throw new Error('Challenge not found');
  }

  // Check if already completed today
  const alreadyCompletedToday = user.completedChallenges.some(cc => {
    const ccDateStr = new Date(cc.completedAt).toISOString().split('T')[0];
    return ccDateStr === dateStr && cc.challengeId.toString() === challengeId;
  });

  if (alreadyCompletedToday) {
    throw new Error('Challenge already completed today');
  }

  // Verification Criteria check
  const log = await CarbonLog.findOne({ userId, date: dateStr });
  if (!log) {
    throw new Error(JSON.stringify({
      message: "Please log your carbon footprint for this date first so we can verify if you met the challenge criteria.",
      currentValue: "No Log",
      requiredValue: "Valid daily log",
      correctiveGuidance: "Go to the Carbon Calculator page, fill in today's activities, submit the form, and then claim your points."
    }));
  }

  const criteria = challenge.criteriaCode;

  // Run programmatic criteria evaluations
  if (criteria === 'BIKE_KM_2') {
    if (log.bikeKm < 2) {
      throw new Error(JSON.stringify({
        message: "You need at least 2 km of bike or walking travel logged today to complete this challenge.",
        currentValue: `${log.bikeKm} km`,
        requiredValue: ">= 2 km",
        correctiveGuidance: "Go to the Carbon Calculator and update your Bike distance for today to be 2 km or more."
      }));
    }
  } else if (criteria === 'BUS_KM') {
    if (log.busKm <= 0) {
      throw new Error(JSON.stringify({
        message: "You need to log public transit distance today to complete this challenge.",
        currentValue: `${log.busKm} km`,
        requiredValue: "> 0 km",
        correctiveGuidance: "Go to the Carbon Calculator and log a Bus distance greater than 0 km for today."
      }));
    }
  } else if (criteria === 'CARPOOL_FRIEND') {
    if (log.carKm <= 0) {
      throw new Error(JSON.stringify({
        message: "You need to log a car commute today to verify carpooling.",
        currentValue: `${log.carKm} km`,
        requiredValue: "> 0 km",
        correctiveGuidance: "Go to the Carbon Calculator and log your car travel distance, indicating you shared the ride."
      }));
    }
  } else if (criteria === 'COMBINE_ERRANDS') {
    if (log.carKm === 0 && log.busKm === 0 && log.bikeKm === 0) {
      throw new Error(JSON.stringify({
        message: "You need to log some travel distance today to show you combined errands.",
        currentValue: "0 km",
        requiredValue: "> 0 km",
        correctiveGuidance: "Go to the Carbon Calculator and log your consolidated travel distance for today."
      }));
    }
  } else if (criteria === 'AC_HOURS_LIMIT') {
    if (log.acHours > 2) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your AC usage must be 2 hours or less today.",
        currentValue: `${log.acHours} hours`,
        requiredValue: "<= 2 hours",
        correctiveGuidance: "Reduce your AC usage for the day, update it in the Carbon Calculator, and try again."
      }));
    }
  } else if (criteria === 'ELEC_LIMIT') {
    if (log.electricityKwh <= 0 || log.electricityKwh > 5) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your electricity usage must be between 0.1 and 5 kWh today.",
        currentValue: `${log.electricityKwh} kWh`,
        requiredValue: "<= 5 kWh and > 0 kWh",
        correctiveGuidance: "Make sure you logged a positive energy value that is under 5 kWh for today."
      }));
    }
  } else if (criteria === 'AC_OFF') {
    if (log.acHours > 0) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, you must keep the AC completely off today.",
        currentValue: `${log.acHours} hours`,
        requiredValue: "0 hours",
        correctiveGuidance: "Keep your AC off today, update it to 0 hours in the Carbon Calculator, and try again."
      }));
    }
  } else if (criteria === 'NATURAL_LIGHT') {
    if (log.electricityKwh > 8) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your electricity usage must be under 8 kWh today.",
        currentValue: `${log.electricityKwh} kWh`,
        requiredValue: "<= 8 kWh",
        correctiveGuidance: "Conserve lighting energy today and log an electricity usage of 8 kWh or less."
      }));
    }
  } else if (criteria === 'UNPLUG_DEVICES') {
    if (log.electricityKwh > 10) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your electricity usage must be under 10 kWh today.",
        currentValue: `${log.electricityKwh} kWh`,
        requiredValue: "<= 10 kWh",
        correctiveGuidance: "Unplug standby loads and log an electricity usage of 10 kWh or less."
      }));
    }
  } else if (criteria === 'WATER_LIMIT') {
    if (log.waterLiters <= 0 || log.waterLiters > 100) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your water usage must be between 1 and 100 Liters today.",
        currentValue: `${log.waterLiters} Liters`,
        requiredValue: "<= 100 Liters and > 0 Liters",
        correctiveGuidance: "Conserve water today and log a water usage of 100 Liters or less."
      }));
    }
  } else if (criteria === 'WATER_LIMIT_LOW') {
    if (log.waterLiters <= 0 || log.waterLiters > 70) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your water usage must be between 1 and 70 Liters today.",
        currentValue: `${log.waterLiters} Liters`,
        requiredValue: "<= 70 Liters and > 0 Liters",
        correctiveGuidance: "Conserve water today and log a water usage of 70 Liters or less."
      }));
    }
  } else if (criteria === 'SHOWER_5MIN') {
    if (log.waterLiters <= 0 || log.waterLiters > 120) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your water usage must be under 120 Liters today.",
        currentValue: `${log.waterLiters} Liters`,
        requiredValue: "<= 120 Liters",
        correctiveGuidance: "Take a shorter shower and log a water usage of 120 Liters or less."
      }));
    }
  } else if (criteria === 'TAP_OFF_BRUSH') {
    if (log.waterLiters <= 0) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, you must log water consumption today.",
        currentValue: "0 Liters",
        requiredValue: "> 0 Liters",
        correctiveGuidance: "Log your daily water usage in the Carbon Calculator first."
      }));
    }
  } else if (criteria === 'DIET_VEG') {
    if (log.foodType !== 'Vegetarian' && log.foodType !== 'Vegan') {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your diet profile must be Vegetarian or Vegan today.",
        currentValue: log.foodType,
        requiredValue: "Vegetarian or Vegan",
        correctiveGuidance: "Go to the Carbon Calculator and change your Dietary Profile to Vegetarian or Vegan for today."
      }));
    }
  } else if (criteria === 'DIET_VEGAN') {
    if (log.foodType !== 'Vegan') {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, your diet profile must be Vegan today.",
        currentValue: log.foodType,
        requiredValue: "Vegan",
        correctiveGuidance: "Go to the Carbon Calculator and change your Dietary Profile to Vegan for today."
      }));
    }
  } else if (criteria === 'CHOOSE_LOCAL') {
    if (log.foodType !== 'Vegetarian' && log.foodType !== 'Vegan') {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, you should combine local eating with a low-impact diet (Vegetarian or Vegan).",
        currentValue: log.foodType,
        requiredValue: "Vegetarian or Vegan",
        correctiveGuidance: "Switch your diet to Vegetarian or Vegan in the Calculator to represent local green meals."
      }));
    }
  } else if (criteria === 'NO_FOOD_WASTE') {
    if (!log.foodType) {
      throw new Error(JSON.stringify({
        message: "To complete this challenge, you must log your daily diet profile.",
        currentValue: "None",
        requiredValue: "Logged diet profile",
        correctiveGuidance: "Log your diet profile in the Carbon Calculator first."
      }));
    }
  }

  // Record completion
  user.completedChallenges.push({
    challengeId: challenge._id,
    completedAt: new Date()
  });

  // Award points
  user.points += challenge.points;

  // Streak calculation
  const lastDate = user.lastChallengeCompletedDate;
  if (!lastDate) {
    user.streakCount = 1;
  } else {
    const d1 = new Date(lastDate);
    const d2 = new Date(dateStr);
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      user.streakCount += 1;
    } else if (diffDays === 0) {
      // Completed another challenge today, streak stays same
    } else {
      user.streakCount = 1;
    }
  }
  user.lastChallengeCompletedDate = dateStr;

  // Badge Checks
  const completedCount = user.completedChallenges.length;
  const hasGreenWarrior = user.badges.some(b => b.name === 'Green Warrior');
  if (completedCount >= 3 && !hasGreenWarrior) {
    user.badges.push({
      name: 'Green Warrior',
      description: 'Awarded for completing 3 sustainability challenges. You are building powerful eco-habits!'
    });
  }

  const hasPlanetProtector = user.badges.some(b => b.name === 'Planet Protector');
  if (user.streakCount >= 5 && !hasPlanetProtector) {
    user.badges.push({
      name: 'Planet Protector',
      description: 'Awarded for maintaining a 5-day streak of sustainability challenges. You are shielding our planet!'
    });
  }

  await user.save();
  return {
    user: {
      points: user.points,
      streakCount: user.streakCount,
      badges: user.badges
    },
    challenge
  };
};
