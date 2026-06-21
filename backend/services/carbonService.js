import CarbonLog from '../models/CarbonLog.js';
import User from '../models/User.js';
import {
  CAR_KG_CO2_PER_KM,
  BUS_KG_CO2_PER_KM,
  ELECTRICITY_KG_CO2_PER_KWH,
  AC_KG_CO2_PER_HOUR,
  WATER_KG_CO2_PER_LITER,
  FOOD_KG_CO2_FACTORS
} from '../config/constants.js';


export const calculateSustainabilityScore = (user, logs = []) => {
  if (!logs || logs.length === 0) {
    return 75;
  }

  // 1. Footprint Performance (40% - max 40 points)
  const goal = user.carbonGoal || 5.0;
  const sum = logs.reduce((acc, log) => acc + log.totalEmission, 0);
  const averageTotalEmissions = sum / logs.length;
  let footprintPoints = 0;
  if (averageTotalEmissions <= goal) {
    footprintPoints = 40;
  } else {
    footprintPoints = Math.max(0, 40 * (1 - (averageTotalEmissions - goal) / goal));
  }

  // 2. Challenge Completion (20% - max 20 points)
  const completedCount = user.completedChallenges ? user.completedChallenges.length : 0;
  const challengePoints = Math.min(20, completedCount * 4); // 5 completions for max points

  // 3. Consistency Streak (20% - max 20 points)
  const streakCount = user.streakCount || 0;
  const streakPoints = Math.min(20, streakCount * 4); // 5-day streak for max points

  // 4. Goal Achievement (20% - max 20 points)
  const totalDays = logs.length;
  const underGoalDays = logs.filter(l => l.totalEmission <= goal).length;
  const goalPoints = totalDays > 0 ? (underGoalDays / totalDays) * 20 : 0;

  const score = Math.min(100, Math.max(0, Math.round(footprintPoints + challengePoints + streakPoints + goalPoints)));
  return score;
};

// Calculate emissions from raw inputs
export const calculateEmissions = (inputs) => {
  const { carKm = 0, busKm = 0, bikeKm = 0, electricityKwh = 0, acHours = 0, waterLiters = 0, foodType = 'Vegetarian' } = inputs;

  const transportEmission = parseFloat(((carKm * CAR_KG_CO2_PER_KM) + (busKm * BUS_KG_CO2_PER_KM)).toFixed(3));
  const electricityEmission = parseFloat(((electricityKwh * ELECTRICITY_KG_CO2_PER_KWH) + (acHours * AC_KG_CO2_PER_HOUR)).toFixed(3));
  const waterEmission = parseFloat((waterLiters * WATER_KG_CO2_PER_LITER).toFixed(4));
  const foodEmission = FOOD_KG_CO2_FACTORS[foodType] || 1.5;
  const totalEmission = parseFloat((transportEmission + electricityEmission + waterEmission + foodEmission).toFixed(3));

  return {
    transportEmission,
    electricityEmission,
    waterEmission,
    foodEmission,
    totalEmission
  };
};

// Get score status
export const getCarbonScoreStatus = (totalEmission) => {
  if (totalEmission <= 2.5) {
    return { status: 'Excellent', color: 'green' };
  } else if (totalEmission <= 5.0) {
    return { status: 'Low Impact', color: 'green' };
  } else if (totalEmission <= 8.0) {
    return { status: 'Moderate Impact', color: 'yellow' };
  } else if (totalEmission <= 12.0) {
    return { status: 'High Impact', color: 'orange' };
  } else {
    return { status: 'Very High Impact', color: 'red' };
  }
};

// Create carbon offset suggestions based on rolling average footprint and category contributions
export const getOffsetRecommendations = (log, rollingLogs = []) => {
  const hasHistory = rollingLogs && rollingLogs.length > 0;

  // Compute average of inputs
  let avgCarKm = log.carKm || 0;
  let avgBusKm = log.busKm || 0;
  let avgBikeKm = log.bikeKm || 0;
  let avgElectricityKwh = log.electricityKwh || 0;
  let avgAcHours = log.acHours || 0;
  let avgWaterLiters = log.waterLiters || 0;
  let avgFoodType = log.foodType || 'Vegetarian';

  let avgTransportEmission = log.transportEmission || 0;
  let avgElectricityEmission = log.electricityEmission || 0;
  let avgWaterEmission = log.waterEmission || 0;
  let avgFoodEmission = log.foodEmission || 0;
  let avgTotalEmission = log.totalEmission || 0;

  if (hasHistory) {
    const count = rollingLogs.length;
    let sumCarKm = 0, sumBusKm = 0, sumBikeKm = 0;
    let sumElec = 0, sumAc = 0, sumWater = 0;
    let sumTransEm = 0, sumElecEm = 0, sumWaterEm = 0, sumFoodEm = 0, sumTotalEm = 0;
    let foodTypeCounts = { 'Vegan': 0, 'Vegetarian': 0, 'Non-Vegetarian': 0 };

    rollingLogs.forEach(l => {
      sumCarKm += l.carKm || 0;
      sumBusKm += l.busKm || 0;
      sumBikeKm += l.bikeKm || 0;
      sumElec += l.electricityKwh || 0;
      sumAc += l.acHours || 0;
      sumWater += l.waterLiters || 0;
      sumTransEm += l.transportEmission || 0;
      sumElecEm += l.electricityEmission || 0;
      sumWaterEm += l.waterEmission || 0;
      sumFoodEm += l.foodEmission || 0;
      sumTotalEm += l.totalEmission || 0;
      if (l.foodType) {
        foodTypeCounts[l.foodType] = (foodTypeCounts[l.foodType] || 0) + 1;
      }
    });

    avgCarKm = sumCarKm / count;
    avgBusKm = sumBusKm / count;
    avgBikeKm = sumBikeKm / count;
    avgElectricityKwh = sumElec / count;
    avgAcHours = sumAc / count;
    avgWaterLiters = sumWater / count;

    avgTransportEmission = sumTransEm / count;
    avgElectricityEmission = sumElecEm / count;
    avgWaterEmission = sumWaterEm / count;
    avgFoodEmission = sumFoodEm / count;
    avgTotalEmission = sumTotalEm / count;

    let maxFoodCount = -1;
    for (const key in foodTypeCounts) {
      if (foodTypeCounts[key] > maxFoodCount) {
        maxFoodCount = foodTypeCounts[key];
        avgFoodType = key;
      }
    }
  }

  // Calculate percentage contribution for today's log
  const totalToday = log.totalEmission || 0.001;
  const transportPercent = Math.min(100, Math.max(0, Math.round((log.transportEmission / totalToday) * 100)));
  const electricityPercent = Math.min(100, Math.max(0, Math.round((log.electricityEmission / totalToday) * 100)));
  const waterPercent = Math.min(100, Math.max(0, Math.round((log.waterEmission / totalToday) * 100)));
  const foodPercent = Math.min(100, Math.max(0, Math.round((log.foodEmission / totalToday) * 100)));

  const contributions = {
    Transport: transportPercent,
    Electricity: electricityPercent,
    Water: waterPercent,
    Diet: foodPercent
  };

  if (avgTotalEmission <= 0) {
    return {
      recommendations: [
        { text: "You have a carbon-neutral footprint! Keep up the amazing work.", icon: "Leaf", savings: 0 },
        { text: "Share your green lifestyle tips with your community.", icon: "Trophy", savings: 0 },
        { text: "Join our weekly challenges to inspire others.", icon: "Sparkles", savings: 0 }
      ],
      contributions
    };
  }

  // Identify highest average category
  const categories = [
    { name: 'Transport', value: avgTransportEmission },
    { name: 'Electricity', value: avgElectricityEmission },
    { name: 'Water', value: avgWaterEmission },
    { name: 'Diet', value: avgFoodEmission }
  ];
  categories.sort((a, b) => b.value - a.value);
  const highestCategory = categories[0].name;

  const recommendations = [];

  // Generate dynamic, proportional, and realistic recommendations based on highest category
  if (highestCategory === 'Transport') {
    if (avgCarKm > 0) {
      const bikeDistance = parseFloat(Math.min(avgCarKm, 5).toFixed(1));
      const bikeSavings = parseFloat((bikeDistance * CAR_KG_CO2_PER_KM).toFixed(2));
      if (bikeDistance > 0) {
        recommendations.push({
          text: `Walk or bike ${bikeDistance} km instead of driving for short trips tomorrow`,
          icon: 'Bike',
          savings: bikeSavings
        });
      }

      const transitDistance = parseFloat(Math.min(avgCarKm - bikeDistance, 10).toFixed(1));
      if (transitDistance > 0) {
        const transitSavings = parseFloat((transitDistance * (CAR_KG_CO2_PER_KM - BUS_KG_CO2_PER_KM)).toFixed(2));
        recommendations.push({
          text: `Use public transit (bus) instead of driving for ${transitDistance} km of your commute`,
          icon: 'Bus',
          savings: transitSavings
        });
      }

      const poolDistance = parseFloat(Math.min(avgCarKm, 10).toFixed(1));
      const poolSavings = parseFloat((poolDistance * CAR_KG_CO2_PER_KM * 0.5).toFixed(2));
      if (poolDistance > 0) {
        recommendations.push({
          text: `Carpool or ride share for ${poolDistance} km of travel to split emissions`,
          icon: 'Car',
          savings: poolSavings
        });
      }
    } else if (avgBusKm > 0) {
      const bikeDistance = parseFloat(Math.min(avgBusKm, 3).toFixed(1));
      const bikeSavings = parseFloat((bikeDistance * BUS_KG_CO2_PER_KM).toFixed(2));
      recommendations.push({
        text: `Bike or walk ${bikeDistance} km instead of taking the bus for short trips`,
        icon: 'Bike',
        savings: bikeSavings
      });
    }
  } else if (highestCategory === 'Electricity') {
    if (avgAcHours >= 2) {
      const acReduction = parseFloat(Math.min(avgAcHours, 2).toFixed(1));
      const acSavings = parseFloat((acReduction * AC_KG_CO2_PER_HOUR).toFixed(2));
      recommendations.push({
        text: `Turn off your AC ${acReduction} hour${acReduction > 1 ? 's' : ''} earlier today`,
        icon: 'ZapOff',
        savings: acSavings
      });
    }
    if (avgElectricityKwh > 0) {
      const applianceReduction = parseFloat(Math.min(avgElectricityKwh * 0.1, 1.0).toFixed(2));
      const applianceSavings = parseFloat((applianceReduction * ELECTRICITY_KG_CO2_PER_KWH).toFixed(2));
      if (applianceSavings > 0) {
        recommendations.push({
          text: "Unplug standby electronics and chargers when not in use",
          icon: 'Zap',
          savings: applianceSavings
        });
      }

      const ecoReduction = parseFloat(Math.min(avgElectricityKwh * 0.1, 1.5).toFixed(2));
      const ecoSavings = parseFloat((ecoReduction * ELECTRICITY_KG_CO2_PER_KWH).toFixed(2));
      if (ecoSavings > 0) {
        recommendations.push({
          text: "Run washing machine and dishwasher on 'Eco Mode' and full load",
          icon: 'RefreshCw',
          savings: ecoSavings
        });
      }
    }
  } else if (highestCategory === 'Water') {
    if (avgWaterLiters > 0) {
      const showerSavingLiters = parseFloat(Math.min(avgWaterLiters * 0.1, 15).toFixed(0));
      const showerSavings = parseFloat((showerSavingLiters * WATER_KG_CO2_PER_LITER).toFixed(4));
      recommendations.push({
        text: `Shorten your shower by 2-3 minutes to conserve ${showerSavingLiters} Liters of water`,
        icon: 'Droplet',
        savings: showerSavings
      });

      const leakSavingLiters = parseFloat(Math.min(avgWaterLiters * 0.05, 10).toFixed(0));
      const leakSavings = parseFloat((leakSavingLiters * WATER_KG_CO2_PER_LITER).toFixed(4));
      recommendations.push({
        text: "Inspect and fix running faucets or minor pipe leaks in the house",
        icon: 'Wrench',
        savings: leakSavings
      });
    }
  } else if (highestCategory === 'Diet') {
    if (avgFoodType === 'Non-Vegetarian') {
      recommendations.push({
        text: "Switch to vegetarian meals today (reduces dietary footprint by 50%)",
        icon: 'Coffee',
        savings: parseFloat((FOOD_KG_CO2_FACTORS['Non-Vegetarian'] - FOOD_KG_CO2_FACTORS['Vegetarian']).toFixed(2))
      });
      recommendations.push({
        text: "Try a fully plant-based (vegan) diet for a day",
        icon: 'Leaf',
        savings: parseFloat((FOOD_KG_CO2_FACTORS['Non-Vegetarian'] - FOOD_KG_CO2_FACTORS['Vegan']).toFixed(2))
      });
    } else if (avgFoodType === 'Vegetarian') {
      recommendations.push({
        text: "Go fully vegan for your meals today to eliminate dairy emissions",
        icon: 'Leaf',
        savings: parseFloat((FOOD_KG_CO2_FACTORS['Vegetarian'] - FOOD_KG_CO2_FACTORS['Vegan']).toFixed(2))
      });
    }
  }

  return {
    recommendations,
    contributions
  };
};

// Save log and award "Eco Beginner" badge on first log
export const saveCarbonLog = async (userId, logData) => {
  const { date } = logData;
  const emissions = calculateEmissions(logData);

  // Check if user already has a log for this date to support updating
  let log = await CarbonLog.findOne({ userId, date });

  if (log) {
    // Update existing
    log.carKm = logData.carKm;
    log.busKm = logData.busKm;
    log.bikeKm = logData.bikeKm;
    log.electricityKwh = logData.electricityKwh;
    log.acHours = logData.acHours;
    log.waterLiters = logData.waterLiters;
    log.foodType = logData.foodType;

    log.transportEmission = emissions.transportEmission;
    log.electricityEmission = emissions.electricityEmission;
    log.waterEmission = emissions.waterEmission;
    log.foodEmission = emissions.foodEmission;
    log.totalEmission = emissions.totalEmission;
    await log.save();
  } else {
    // Create new
    log = await CarbonLog.create({
      userId,
      date,
      ...logData,
      ...emissions
    });
  }

  // Check if first log to award "Eco Beginner" badge
  const user = await User.findById(userId);
  if (user) {
    const hasBeginnerBadge = user.badges.some(b => b.name === 'Eco Beginner');
    if (!hasBeginnerBadge) {
      user.badges.push({
        name: 'Eco Beginner',
        description: 'Earned by logging your first carbon footprint entry. Welcome to the journey!'
      });
      await user.save();
    }
  }

  return log;
};

// Compute analytics
export const getCarbonAnalytics = async (userId) => {
  // Fetch all logs sorted by date (newest first, limit to 30)
  const logs = await CarbonLog.find({ userId }).sort({ date: 1 });
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  if (logs.length === 0) {
    return {
      dailyEmissions: [],
      weeklyEmissions: [],
      categoryDistribution: [],
      kpis: {
        weeklyAverage: 0,
        monthlyAverage: 0,
        bestDayDate: 'N/A',
        bestDayValue: 0,
        worstDayDate: 'N/A',
        worstDayValue: 0,
        weeklyReductionPercentage: 0,
        monthlyReductionPercentage: 0,
        topRecurringSource: 'N/A',
        sustainabilityScore: 75,
        sustainabilityScoreTrend: 'Stable',
        emissionTrend: 'Stable'
      }
    };
  }

  // KPIs Calculations
  let totalEmissionSum = 0;
  let minEmission = Infinity;
  let maxEmission = -1;
  let bestDayDate = 'N/A';
  let worstDayDate = 'N/A';

  let transportSum = 0;
  let electricitySum = 0;
  let waterSum = 0;
  let foodSum = 0;

  logs.forEach(log => {
    totalEmissionSum += log.totalEmission;
    transportSum += log.transportEmission;
    electricitySum += log.electricityEmission;
    waterSum += log.waterEmission;
    foodSum += log.foodEmission;

    if (log.totalEmission < minEmission) {
      minEmission = log.totalEmission;
      bestDayDate = log.date;
    }
    if (log.totalEmission > maxEmission) {
      maxEmission = log.totalEmission;
      worstDayDate = log.date;
    }
  });

  const numLogs = logs.length;
  const overallAverage = parseFloat((totalEmissionSum / numLogs).toFixed(2));

  // Determine averages
  // Weekly average is based on streak count to match todays day for 1 day streak
  const streak = user.streakCount || 0;
  let weeklyAverage = 0;
  if (streak <= 1) {
    weeklyAverage = logs.length > 0 ? logs[logs.length - 1].totalEmission : 0;
  } else {
    const daysToAverage = Math.min(7, streak);
    const recentLogsForStreak = logs.slice(-daysToAverage);
    weeklyAverage = recentLogsForStreak.length > 0
      ? recentLogsForStreak.reduce((sum, l) => sum + l.totalEmission, 0) / recentLogsForStreak.length
      : 0;
  }
  weeklyAverage = parseFloat(weeklyAverage.toFixed(2));

  const monthlyAverage = overallAverage;

  // Category splits
  const totalCategorySum = transportSum + electricitySum + waterSum + foodSum;
  let highestCategory = 'N/A';
  if (totalCategorySum > 0) {
    const categories = [
      { name: 'Transport', value: transportSum },
      { name: 'Electricity', value: electricitySum },
      { name: 'Water', value: waterSum },
      { name: 'Food', value: foodSum }
    ];
    categories.sort((a, b) => b.value - a.value);
    highestCategory = categories[0].name;
  }

  // Weekly reduction percentage
  let weeklyReductionPercentage = 0;
  if (logs.length >= 14) {
    const currentWeekSum = logs.slice(-7).reduce((sum, l) => sum + l.totalEmission, 0);
    const priorWeekSum = logs.slice(-14, -7).reduce((sum, l) => sum + l.totalEmission, 0);
    if (priorWeekSum > 0) {
      weeklyReductionPercentage = parseFloat((((priorWeekSum - currentWeekSum) / priorWeekSum) * 100).toFixed(1));
    }
  } else if (logs.length >= 2) {
    const lastLog = logs[logs.length - 1].totalEmission;
    const prevLog = logs[logs.length - 2].totalEmission;
    if (prevLog > 0) {
      weeklyReductionPercentage = parseFloat((((prevLog - lastLog) / prevLog) * 100).toFixed(1));
    }
  }

  // Monthly reduction percentage
  let monthlyReductionPercentage = 0;
  if (logs.length >= 60) {
    const currentMonthSum = logs.slice(-30).reduce((sum, l) => sum + l.totalEmission, 0);
    const priorMonthSum = logs.slice(-60, -30).reduce((sum, l) => sum + l.totalEmission, 0);
    if (priorMonthSum > 0) {
      monthlyReductionPercentage = parseFloat((((priorMonthSum - currentMonthSum) / priorMonthSum) * 100).toFixed(1));
    }
  } else if (logs.length >= 14) {
    const currentWeekSum = logs.slice(-7).reduce((sum, l) => sum + l.totalEmission, 0);
    const priorWeekSum = logs.slice(-14, -7).reduce((sum, l) => sum + l.totalEmission, 0);
    if (priorWeekSum > 0) {
      monthlyReductionPercentage = parseFloat((((priorWeekSum - currentWeekSum) / priorWeekSum) * 100).toFixed(1));
    }
  }

  // Emission trend - only update when streak is greater than 1 day
  let emissionTrend = 'Stable';
  if (streak > 1) {
    if (logs.length >= 6) {
      const last3Avg = logs.slice(-3).reduce((sum, l) => sum + l.totalEmission, 0) / 3;
      const prev3Avg = logs.slice(-6, -3).reduce((sum, l) => sum + l.totalEmission, 0) / 3;
      const diff = last3Avg - prev3Avg;
      if (diff > 0.2) {
        emissionTrend = 'Increasing';
      } else if (diff < -0.2) {
        emissionTrend = 'Decreasing';
      }
    } else if (logs.length >= 2) {
      const last = logs[logs.length - 1].totalEmission;
      const prev = logs[logs.length - 2].totalEmission;
      const diff = last - prev;
      if (diff > 0.2) {
        emissionTrend = 'Increasing';
      } else if (diff < -0.2) {
        emissionTrend = 'Decreasing';
      }
    }
  }

  // Sustainability score calculated using the 4-factor formula
  const last7Logs = logs.slice(-7);
  const sustainabilityScore = calculateSustainabilityScore(user, last7Logs);

  // Sustainability score trend - only update when streak is greater than 1 day
  let scoreTrend = 'Stable';
  if (streak > 1) {
    let priorLogs = [];
    if (logs.length > 7) {
      priorLogs = logs.slice(-14, -7);
    }
    const priorScore = priorLogs.length > 0 ? calculateSustainabilityScore(user, priorLogs) : 75;
    scoreTrend = sustainabilityScore > priorScore ? 'Improving' : (sustainabilityScore < priorScore ? 'Declining' : 'Stable');
  }

  // 1. Goal Achievement Percentage
  const goal = user.carbonGoal || 5.0;
  const underGoalDays = logs.filter(l => l.totalEmission <= goal).length;
  const goalAchievementPercentage = Math.round((underGoalDays / numLogs) * 100);

  // 2. Biggest Improvement Category with fallback
  let biggestImprovementCategory = 'Insufficient history for full comparison.';
  if (logs.length >= 14) {
    const recent = logs.slice(-7);
    const prior = logs.slice(-14, -7);
    if (prior.length > 0) {
      const transportDiff = (prior.reduce((s, l) => s + l.transportEmission, 0) / prior.length) - (recent.reduce((s, l) => s + l.transportEmission, 0) / recent.length);
      const electricityDiff = (prior.reduce((s, l) => s + l.electricityEmission, 0) / prior.length) - (recent.reduce((s, l) => s + l.electricityEmission, 0) / recent.length);
      const waterDiff = (prior.reduce((s, l) => s + l.waterEmission, 0) / prior.length) - (recent.reduce((s, l) => s + l.waterEmission, 0) / recent.length);
      const foodDiff = (prior.reduce((s, l) => s + l.foodEmission, 0) / prior.length) - (recent.reduce((s, l) => s + l.foodEmission, 0) / recent.length);

      const diffs = [
        { name: 'Transport', diff: transportDiff },
        { name: 'Electricity', diff: electricityDiff },
        { name: 'Water', diff: waterDiff },
        { name: 'Food', diff: foodDiff }
      ];
      diffs.sort((a, b) => b.diff - a.diff);
      if (diffs[0].diff > 0.01) {
        biggestImprovementCategory = diffs[0].name;
      } else {
        biggestImprovementCategory = 'None';
      }
    }
  }

  // 3. Monthly Carbon Trend with percentage change
  let monthlyCarbonTrend = 'Stable (0%)';
  if (logs.length >= 14) {
    const recentWeekSum = logs.slice(-7).reduce((sum, l) => sum + l.totalEmission, 0);
    const priorWeekSum = logs.slice(-14, -7).reduce((sum, l) => sum + l.totalEmission, 0);
    if (priorWeekSum > 0) {
      const pctChange = ((priorWeekSum - recentWeekSum) / priorWeekSum) * 100;
      const absPct = Math.abs(Math.round(pctChange));
      if (pctChange > 1.0) {
        monthlyCarbonTrend = `Improving (+${absPct}%)`;
      } else if (pctChange < -1.0) {
        monthlyCarbonTrend = `Declining (-${absPct}%)`;
      } else {
        monthlyCarbonTrend = `Stable (0%)`;
      }
    }
  } else if (logs.length >= 2) {
    const lastVal = logs[logs.length - 1].totalEmission;
    const priorVal = logs[logs.length - 2].totalEmission;
    if (priorVal > 0) {
      const pctChange = ((priorVal - lastVal) / priorVal) * 100;
      const absPct = Math.abs(Math.round(pctChange));
      if (pctChange > 1.0) {
        monthlyCarbonTrend = `Improving (+${absPct}%)`;
      } else if (pctChange < -1.0) {
        monthlyCarbonTrend = `Declining (-${absPct}%)`;
      } else {
        monthlyCarbonTrend = `Stable (0%)`;
      }
    }
  }

  // Recharts Daily trend (last 30 logs)
  const dailyEmissions = logs.slice(-30).map(log => ({
    date: log.date.substring(5), // MM-DD
    total: log.totalEmission,
    transport: log.transportEmission,
    electricity: log.electricityEmission,
    water: log.waterEmission,
    food: log.foodEmission
  }));

  // Recharts Weekly emissions bar (groups of 7 days)
  const weeklyEmissions = [];
  for (let i = 0; i < logs.length; i += 7) {
    const chunk = logs.slice(i, i + 7);
    const avg = chunk.reduce((sum, l) => sum + l.totalEmission, 0) / chunk.length;
    weeklyEmissions.push({
      week: `W${Math.floor(i / 7) + 1}`,
      avg: parseFloat(avg.toFixed(2))
    });
  }

  const categoryDistribution = [
    { name: 'Transport', value: parseFloat(transportSum.toFixed(2)) },
    { name: 'Electricity', value: parseFloat(electricitySum.toFixed(2)) },
    { name: 'Water', value: parseFloat(waterSum.toFixed(2)) },
    { name: 'Food', value: parseFloat(foodSum.toFixed(2)) }
  ].filter(c => c.value > 0);

  return {
    dailyEmissions,
    weeklyEmissions: weeklyEmissions.slice(-4), // Limit to last 4 weeks
    categoryDistribution,
    kpis: {
      weeklyAverage,
      monthlyAverage,
      bestDayDate,
      bestDayValue: parseFloat(minEmission.toFixed(2)),
      worstDayDate,
      worstDayValue: parseFloat(maxEmission.toFixed(2)),
      weeklyReductionPercentage,
      monthlyReductionPercentage,
      topRecurringSource: highestCategory,
      sustainabilityScore,
      sustainabilityScoreTrend: scoreTrend,
      emissionTrend,
      goalAchievementPercentage,
      biggestImprovementCategory,
      monthlyCarbonTrend
    }
  };
};
