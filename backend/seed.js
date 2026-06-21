import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import Challenge from './models/Challenge.js';
import User from './models/User.js';
import CarbonLog from './models/CarbonLog.js';
import { calculateEmissions } from './services/carbonService.js';

dotenv.config();

const challengesData = [
  // Transport
  {
    title: "Walk or bike at least 2 km instead of driving",
    points: 20,
    category: "Transport",
    difficulty: "Easy",
    criteriaCode: "BIKE_KM_2",
    estimatedSaving: 0.42,
    challengeDescription: "Walk or bike 2 km for short trips instead of driving a car."
  },
  {
    title: "Use public transport for one trip",
    points: 40,
    category: "Transport",
    difficulty: "Medium",
    criteriaCode: "BUS_KM",
    estimatedSaving: 1.6,
    challengeDescription: "Use public transit (bus) for at least one commute or trip today."
  },
  {
    title: "Carpool with a friend",
    points: 20,
    category: "Transport",
    difficulty: "Easy",
    criteriaCode: "CARPOOL_FRIEND",
    estimatedSaving: 2.1,
    challengeDescription: "Share a ride with a friend or colleague to halve your commute emissions."
  },
  {
    title: "Combine errands into one trip",
    points: 60,
    category: "Transport",
    difficulty: "Hard",
    criteriaCode: "COMBINE_ERRANDS",
    estimatedSaving: 4.2,
    challengeDescription: "Consolidate all shopping, grocery, and travel errands into a single planned route."
  },
  // Electricity
  {
    title: "Eco Cooling: Limit AC usage to under 2 hours",
    points: 20,
    category: "Electricity",
    difficulty: "Easy",
    criteriaCode: "AC_HOURS_LIMIT",
    estimatedSaving: 3.0,
    challengeDescription: "Limit your air conditioning run time to 2 hours or less today."
  },
  {
    title: "Energy Saver: Keep electricity under 5 kWh",
    points: 40,
    category: "Electricity",
    difficulty: "Medium",
    criteriaCode: "ELEC_LIMIT",
    estimatedSaving: 4.1,
    challengeDescription: "Conserve household electricity to keep total usage under 5 kWh today."
  },
  {
    title: "Zero AC Day: Keep AC completely off today",
    points: 60,
    category: "Electricity",
    difficulty: "Hard",
    criteriaCode: "AC_OFF",
    estimatedSaving: 9.0,
    challengeDescription: "Keep the air conditioner completely switched off all day."
  },
  {
    title: "Use natural light for 2 hours",
    points: 20,
    category: "Electricity",
    difficulty: "Easy",
    criteriaCode: "NATURAL_LIGHT",
    estimatedSaving: 1.2,
    challengeDescription: "Turn off indoor electric lights and rely on natural window sunlight for 2 hours."
  },
  {
    title: "Unplug unused devices",
    points: 40,
    category: "Electricity",
    difficulty: "Medium",
    criteriaCode: "UNPLUG_DEVICES",
    estimatedSaving: 0.8,
    challengeDescription: "Unplug all chargers, standby electronics, and idle appliances to cut phantom loads."
  },
  // Water
  {
    title: "Water Minder: Daily water under 100 Liters",
    points: 20,
    category: "Water",
    difficulty: "Easy",
    criteriaCode: "WATER_LIMIT",
    estimatedSaving: 0.015,
    challengeDescription: "Keep your daily water usage (showers, kitchen, washing) under 100 Liters."
  },
  {
    title: "Conserve Water: Daily water under 70 Liters",
    points: 40,
    category: "Water",
    difficulty: "Medium",
    criteriaCode: "WATER_LIMIT_LOW",
    estimatedSaving: 0.024,
    challengeDescription: "Keep your daily water usage under 70 Liters."
  },
  {
    title: "Take a 5-minute shower",
    points: 20,
    category: "Water",
    difficulty: "Easy",
    criteriaCode: "SHOWER_5MIN",
    estimatedSaving: 0.015,
    challengeDescription: "Limit your shower time to exactly 5 minutes or less to save hot water and energy."
  },
  {
    title: "Turn off tap while brushing",
    points: 40,
    category: "Water",
    difficulty: "Medium",
    criteriaCode: "TAP_OFF_BRUSH",
    estimatedSaving: 0.005,
    challengeDescription: "Keep the water faucet closed while brushing your teeth."
  },
  // Food
  {
    title: "Go Vegetarian for all meals today",
    points: 20,
    category: "Food",
    difficulty: "Easy",
    criteriaCode: "DIET_VEG",
    estimatedSaving: 1.5,
    challengeDescription: "Avoid meat and eat vegetarian meals for breakfast, lunch, and dinner today."
  },
  {
    title: "Go fully Vegan today",
    points: 40,
    category: "Food",
    difficulty: "Medium",
    criteriaCode: "DIET_VEGAN",
    estimatedSaving: 2.2,
    challengeDescription: "Eat a plant-based diet without meat, dairy, eggs, or animal products today."
  },
  {
    title: "Choose local food",
    points: 20,
    category: "Food",
    difficulty: "Easy",
    criteriaCode: "CHOOSE_LOCAL",
    estimatedSaving: 0.5,
    challengeDescription: "Eat foods sourced locally (within 100 miles) to minimize transport and shipping footprint."
  },
  {
    title: "Avoid food waste today",
    points: 40,
    category: "Food",
    difficulty: "Medium",
    criteriaCode: "NO_FOOD_WASTE",
    estimatedSaving: 0.3,
    challengeDescription: "Eat leftovers, finish your plates, and make sure no food goes to waste today."
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/carbonwise';
    console.log(`Seeding database at: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    // 1. Seed Challenges
    await Challenge.deleteMany({});
    console.log('Cleared existing challenges');
    const createdChallenges = await Challenge.insertMany(challengesData);
    console.log(`Seeded ${createdChallenges.length} challenges`);

    // 2. Clear existing logs and demo user
    const demoEmail = 'eco@carbonwise.ai';
    await User.deleteMany({ email: demoEmail });
    console.log('Cleared existing demo user');

    // 3. Create Demo User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const demoUser = await User.create({
      name: 'Eco Champion',
      email: demoEmail,
      password: hashedPassword,
      points: 120,
      streakCount: 3,
      carbonGoal: 6.0,
      badges: [
        { name: 'Eco Beginner', description: 'Earned by logging your first carbon footprint entry. Welcome to the journey!' }
      ]
    });
    console.log('Created demo user: eco@carbonwise.ai / password123');

    // 4. Generate 7 days of logs (yesterday back to 7 days ago)
    const today = new Date();
    await CarbonLog.deleteMany({ userId: demoUser._id });
    console.log('Cleared existing logs for demo user');

    const logsToCreate = [];

    // Inputs for each day to vary the chart data nicely
    const dailyInputs = [
      { carKm: 15, busKm: 0, bikeKm: 2, electricityKwh: 5, acHours: 3, waterLiters: 150, foodType: 'Vegetarian' }, // 7 days ago
      { carKm: 8, busKm: 10, bikeKm: 0, electricityKwh: 4, acHours: 2, waterLiters: 120, foodType: 'Vegan' },        // 6 days ago
      { carKm: 0, busKm: 15, bikeKm: 5, electricityKwh: 3, acHours: 1, waterLiters: 100, foodType: 'Vegan' },        // 5 days ago
      { carKm: 22, busKm: 0, bikeKm: 0, electricityKwh: 6, acHours: 4, waterLiters: 200, foodType: 'Non-Vegetarian' }, // 4 days ago
      { carKm: 5, busKm: 0, bikeKm: 3, electricityKwh: 4, acHours: 2, waterLiters: 110, foodType: 'Vegetarian' },    // 3 days ago
      { carKm: 0, busKm: 8, bikeKm: 4, electricityKwh: 2, acHours: 0, waterLiters: 90, foodType: 'Vegan' },         // 2 days ago
      { carKm: 12, busKm: 5, bikeKm: 0, electricityKwh: 5, acHours: 2, waterLiters: 130, foodType: 'Vegetarian' }     // 1 day ago
    ];

    for (let i = 7; i >= 1; i--) {
      const logDate = new Date(today);
      logDate.setDate(today.getDate() - i);
      const dateStr = logDate.toISOString().split('T')[0];

      const inputs = dailyInputs[7 - i];
      const emissions = calculateEmissions(inputs);

      logsToCreate.push({
        userId: demoUser._id,
        date: dateStr,
        ...inputs,
        ...emissions
      });
    }

    await CarbonLog.insertMany(logsToCreate);
    console.log('Seeded 7 days of historical logs for demo user');

    // Add completed challenges to user history to show streaking & completion
    // Add 2 completed challenges for yesterday
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    demoUser.completedChallenges.push(
      { challengeId: createdChallenges[0]._id, completedAt: yesterday },
      { challengeId: createdChallenges[2]._id, completedAt: yesterday }
    );
    await demoUser.save();
    console.log('Linked demo completed challenges');

    console.log('Database seeding successfully finished!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
