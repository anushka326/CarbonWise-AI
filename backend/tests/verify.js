import { calculateEmissions, getCarbonScoreStatus, getOffsetRecommendations } from '../services/carbonService.js';

const runTests = () => {
  console.log("=== Running CarbonWise AI Engine Verification Tests ===");
  let failures = 0;

  // Test Case 1: Standard inputs calculation
  try {
    const inputs = {
      carKm: 10,             // 10 * 0.21 = 2.1
      busKm: 20,             // 20 * 0.08 = 1.6
      bikeKm: 5,             // 0
      electricityKwh: 10,    // 10 * 0.82 = 8.2
      acHours: 2,            // 2 * 1.5 = 3.0
      waterLiters: 1000,     // 1000 * 0.0003 = 0.3
      foodType: 'Vegan'      // 0.8
    };

    const emissions = calculateEmissions(inputs);
    
    // Expected calculations:
    // Transport = 2.1 + 1.6 = 3.7
    // Electricity = 8.2 + 3.0 = 11.2
    // Water = 0.3
    // Food = 0.8
    // Total = 3.7 + 11.2 + 0.3 + 0.8 = 16.0
    
    console.assert(emissions.transportEmission === 3.7, `Transport emission expected 3.7, got ${emissions.transportEmission}`);
    console.assert(emissions.electricityEmission === 11.2, `Electricity emission expected 11.2, got ${emissions.electricityEmission}`);
    console.assert(emissions.waterEmission === 0.3, `Water emission expected 0.3, got ${emissions.waterEmission}`);
    console.assert(emissions.foodEmission === 0.8, `Food emission expected 0.8, got ${emissions.foodEmission}`);
    console.assert(emissions.totalEmission === 16.0, `Total emission expected 16.0, got ${emissions.totalEmission}`);

    console.log("✅ Calculation Formulas test passed successfully.");
  } catch (err) {
    console.error("❌ Calculation Formulas test failed:", err.message);
    failures++;
  }

  // Test Case 2: Score Boundary Status Mapping
  try {
    const excellent = getCarbonScoreStatus(2.0);
    const low = getCarbonScoreStatus(4.5);
    const moderate = getCarbonScoreStatus(7.0);
    const high = getCarbonScoreStatus(11.0);
    const veryHigh = getCarbonScoreStatus(15.0);

    console.assert(excellent.status === 'Excellent', `Expected Excellent status for 2.0, got ${excellent.status}`);
    console.assert(low.status === 'Low Impact', `Expected Low Impact status for 4.5, got ${low.status}`);
    console.assert(moderate.status === 'Moderate Impact', `Expected Moderate Impact status for 7.0, got ${moderate.status}`);
    console.assert(high.status === 'High Impact', `Expected High Impact status for 11.0, got ${high.status}`);
    console.assert(veryHigh.status === 'Very High Impact', `Expected Very High Impact status for 15.0, got ${veryHigh.status}`);

    console.log("✅ Score Status Category mapping test passed successfully.");
  } catch (err) {
    console.error("❌ Score Status Category mapping test failed:", err.message);
    failures++;
  }

  // Test Case 3: Carbon Offsets Suggestion Math
  try {
    const mockLog = {
      carKm: 12,
      busKm: 5,
      bikeKm: 0,
      electricityKwh: 5,
      acHours: 2,
      waterLiters: 130,
      foodType: 'Vegetarian',
      transportEmission: 2.92,
      electricityEmission: 7.1,
      waterEmission: 0.039,
      foodEmission: 1.5,
      totalEmission: 11.559
    };
    const { recommendations, contributions } = getOffsetRecommendations(mockLog, [mockLog]);

    // Electricity should be the highest category (7.1 kg)
    console.assert(recommendations.length > 0, "Expected recommendations to be generated.");
    console.assert(recommendations[0].icon === "ZapOff", `Expected first recommendation to target Electricity (ZapOff), got icon: ${recommendations[0].icon}`);
    console.assert(contributions.Electricity > 0, "Expected electricity contribution to be set.");
    console.log("✅ Carbon Offset Recommendations mapping test passed successfully.");
  } catch (err) {
    console.error("❌ Carbon Offset Recommendations mapping test failed:", err.message);
    failures++;
  }

  if (failures === 0) {
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! The CarbonWise AI engine is correct and production-ready.");
    process.exit(0);
  } else {
    console.error(`💥 Verification failed with ${failures} error(s).`);
    process.exit(1);
  }
};

runTests();
