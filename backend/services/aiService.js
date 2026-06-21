import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables. Using mock fallback responses.");
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

export const getAICoachSuggestions = async (currentLog, historyLogs = [], carbonGoal = 5) => {
  const client = getGeminiClient();

  // If no API key, return a nice, detailed mock response matching the exact structure
  if (!client) {
    return getMockAISuggestions(currentLog, carbonGoal);
  }

  try {
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Format logs details for prompt
    const logDetails = `
Current Day footprint details:
- Date: ${currentLog.date}
- Transport: ${currentLog.transportEmission} kg CO2 (Car: ${currentLog.carKm} km, Bus: ${currentLog.busKm} km, Bike: ${currentLog.bikeKm} km)
- Electricity & AC: ${currentLog.electricityEmission} kg CO2 (Usage: ${currentLog.electricityKwh} kWh, AC: ${currentLog.acHours} hrs)
- Water: ${currentLog.waterEmission} kg CO2 (Usage: ${currentLog.waterLiters} L)
- Food: ${currentLog.foodEmission} kg CO2 (Diet: ${currentLog.foodType})
- Total Emission: ${currentLog.totalEmission} kg CO2
- User Daily Goal: ${carbonGoal} kg CO2

Recent history logs (last few entries):
${historyLogs.map(l => `- Date: ${l.date}, Total: ${l.totalEmission} kg CO2`).join('\n')}
    `;

    const prompt = `
You are an AI Sustainability Coach for CarbonWise AI.
Analyze this user's carbon and water footprint data:
${logDetails}

Analyze the footprint, identify the primary emission source, compare it against their daily goal (${carbonGoal} kg CO2), and supply customized, actionable suggestions.
Provide a JSON response matching the following schema. Do NOT include markdown code blocks or any text other than the JSON object itself:
{
  "highestEmissionSource": "Highest contributor (e.g., Transport, Electricity, Water, Diet)",
  "percentageContribution": "Percentage of total emissions (e.g., 68%)",
  "dailyImprovementSuggestions": ["Actionable daily habit 1", "Actionable daily habit 2", "Actionable daily habit 3"],
  "weeklyReductionTarget": "Specific emission reduction target for this week (e.g., Reduce by 4.5 kg CO2)",
  "estimatedCarbonSavings": "Estimated savings per week if actions followed (e.g., 10.5 kg CO2)",
  "priorityAction": "Single most important and immediate action to take",
  "sustainabilityScore": 75,
  "keyObservation": "Text summarizing current footprint relative to user goals.",
  "mainEmissionSource": "Category (e.g., Transportation, Air Conditioning)",
  "recommendedActions": ["Action 1", "Action 2", "Action 3"],
  "estimatedMonthlySavings": "Text estimate of carbon savings",
  "weeklySummary": "Brief overview of the weekly trend",
  "futureProjection": "Projected footprint if habits continue vs if suggestions are adopted",
  "suggestedGoal": 4.5
}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    // Clean up code block wrappers if they exist
    if (text.startsWith('```json')) {
      text = text.substring(7);
    } else if (text.startsWith('```')) {
      text = text.substring(3);
    }
    if (text.endsWith('```')) {
      text = text.substring(0, text.length - 3);
    }
    text = text.trim();

    const parsedJson = JSON.parse(text);
    return parsedJson;

  } catch (error) {
    console.error("Error communicating with Gemini API:", error);
    // Return mock response as a safe fallback in case of rate limits or model errors
    return getMockAISuggestions(currentLog, carbonGoal);
  }
};

const getMockAISuggestions = (currentLog, carbonGoal) => {
  const total = currentLog ? currentLog.totalEmission : 6.5;
  const isOver = total > carbonGoal;

  let keyObservation = "";
  let mainSource = "Electricity & AC";
  let recommendedActions = [];
  let savings = "";
  let projection = "";
  let suggestedGoal = Math.max(2.5, carbonGoal - 0.5);

  let highestEmissionSource = "Electricity";
  let percentageContribution = "50%";
  let dailyImprovementSuggestions = [];
  let weeklyReductionTarget = "Reduce emissions by 4.0 kg CO₂";
  let estimatedCarbonSavings = "5.5 kg CO₂ per week";
  let priorityAction = "Reduce AC runtime by 2 hours.";
  let sustainabilityScore = 75;

  if (currentLog) {
    // Calculate actual contributions
    const transportVal = currentLog.transportEmission || 0;
    const electricityVal = currentLog.electricityEmission || 0;
    const waterVal = currentLog.waterEmission || 0;
    const foodVal = currentLog.foodEmission || 0;
    const sum = transportVal + electricityVal + waterVal + foodVal || 0.001;

    const sources = [
      { name: 'Transport', val: transportVal },
      { name: 'Electricity', val: electricityVal },
      { name: 'Water', val: waterVal },
      { name: 'Diet', val: foodVal }
    ];
    sources.sort((a, b) => b.val - a.val);
    highestEmissionSource = sources[0].name;
    mainSource = sources[0].name === 'Diet' ? 'Diet footprint' : (sources[0].name === 'Electricity' ? 'Electricity & AC' : (sources[0].name === 'Water' ? 'Water Usage' : 'Transportation'));
    
    const pct = Math.round((sources[0].val / sum) * 100);
    percentageContribution = `${pct}%`;

    // Calculate score
    if (total <= carbonGoal) {
      sustainabilityScore = Math.min(100, Math.round(100 - (total / carbonGoal) * 20));
    } else {
      sustainabilityScore = Math.max(10, Math.round(80 - ((total - carbonGoal) / carbonGoal) * 50));
    }

    if (isOver) {
      keyObservation = `Your daily footprint of ${total} kg CO₂ is above your target goal of ${carbonGoal} kg CO₂. The main contributor is ${mainSource}.`;
    } else {
      keyObservation = `Great job! Your footprint of ${total} kg CO₂ is within your target limit of ${carbonGoal} kg CO₂. You are maintaining excellent discipline.`;
    }

    if (highestEmissionSource === 'Transport') {
      const hasCar = (currentLog.carKm || 0) > 0;
      recommendedActions = hasCar ? [
        `Car emissions are responsible for the bulk of your travel footprint (${currentLog.transportEmission} kg CO₂). Try carpooling or taking public transit twice a week.`,
        "Utilize active transit (walking or cycling) for shorter trips under 3 km.",
        "Combine multiple small car errands into a single trip to reduce engine cold starts."
      ] : [
        `Public transit represents your travel footprint (${currentLog.transportEmission} kg CO₂). Consider cycling or walking for short commutes under 3 km.`,
        "Optimize travel routes to reduce unnecessary transit trips.",
        "Maintain your excellent habit of zero personal car travel."
      ];
      dailyImprovementSuggestions = hasCar ? [
        "Use public transit or carpool for your commute tomorrow.",
        "Walk or bike for any local trips under 2 km.",
        "Combine multiple shopping stops into one planned trip."
      ] : [
        "Walk or cycle for any trips under 3 km.",
        "Group errands to avoid repetitive bus trips.",
        "Encourage friends to avoid solo driving as well."
      ];
      savings = hasCar ? "Approx. 18 kg CO₂ per month (~25% of transport emissions)" : "Approx. 5 kg CO₂ per month";
      estimatedCarbonSavings = hasCar ? "4.2 kg CO₂ per week" : "1.2 kg CO₂ per week";
      weeklyReductionTarget = hasCar ? "Reduce transport emissions by 4.5 kg CO₂" : "Reduce public transit trips by 1 commute";
      priorityAction = hasCar ? "Switch to public transit or carpool for your main travel tomorrow." : "Bike or walk for short trips tomorrow instead of taking public transit.";
      projection = hasCar 
        ? `If you continue driving solo, your weekly travel emissions will be ${(currentLog.transportEmission * 7).toFixed(1)} kg. Cycling or transit options could lower this to ${((currentLog.transportEmission * 7) * 0.4).toFixed(1)} kg.`
        : `By keeping car travel at zero and walking/cycling for short trips, you can maintain your low travel emissions of ${(currentLog.transportEmission * 7).toFixed(1)} kg CO₂ per week.`;
    } else if (highestEmissionSource === 'Electricity') {
      const hasAc = (currentLog.acHours || 0) >= 2;
      const currentKwh = currentLog.electricityKwh || 0;
      const targetKwh = Math.round(currentKwh * 0.8); // 20% reduction

      recommendedActions = hasAc ? [
        `Your electricity and AC emissions represent your highest impact category (${currentLog.electricityEmission} kg CO₂). Consider turning off your AC 1-2 hours earlier each day.`,
        "Ensure all appliances are switched off at the wall when not in use (phantom power loads).",
        "Utilize smart energy-saving modes or ceiling fans when room temperatures are mild."
      ] : [
        `Your household power consumption is the highest source (${currentLog.electricityEmission} kg CO₂). Try to reduce electricity usage from ${currentKwh} kWh to ${targetKwh} kWh.`,
        "Ensure all appliances and idle device chargers are unplugged at the wall to cut phantom load.",
        "Rely on natural window daylight for at least 2 hours today instead of electric light fixtures."
      ];
      dailyImprovementSuggestions = hasAc ? [
        "Unplug chargers and appliances when not actively in use.",
        "Turn off the air conditioning 1 hour earlier than usual.",
        "Run only full loads in your washing machine or dishwasher."
      ] : [
        "Unplug chargers and standby appliances when not in use.",
        "Use natural lighting for at least 2 hours today.",
        "Run only full loads in your washing machine or dishwasher."
      ];
      savings = "Approx. 15 kg CO₂ per month (~20% of energy emissions)";
      estimatedCarbonSavings = "3.5 kg CO₂ per week";
      weeklyReductionTarget = `Reduce household energy usage from ${currentKwh} kWh to ${targetKwh} kWh`;
      priorityAction = hasAc 
        ? "Switch off standby appliances and turn off AC 1 hour earlier." 
        : "Unplug standby devices and switch to natural window light for 2 hours today.";
      projection = `At your current rate, household appliances will emit ${(currentLog.electricityEmission * 30).toFixed(0)} kg CO₂ this month. Implementing a 20% power reduction could save around ${(currentLog.electricityEmission * 30 * 0.2).toFixed(0)} kg CO₂.`;
    } else if (highestEmissionSource === 'Water') {
      recommendedActions = [
        "Shorten your shower times: cutting water usage by 20 liters saves pump energy.",
        "Make sure to load laundry and dishwashers fully before running them.",
        "Check faucet washers and pipe joints to ensure there are no slow leaks."
      ];
      dailyImprovementSuggestions = [
        "Keep your shower time strictly under 5 minutes.",
        "Turn off the tap water while brushing your teeth.",
        "Reuse wastewater from laundry or RO purifiers for watering plants."
      ];
      savings = "Approx. 8 kg CO₂ per month";
      estimatedCarbonSavings = "1.8 kg CO₂ per week";
      weeklyReductionTarget = "Reduce domestic water consumption by 150 Liters";
      priorityAction = "Limit showers to 5 minutes and avoid letting the tap run.";
      projection = "Reducing hot water usage and municipal pump energy can bring your utilities footprint down by 20%.";
    } else {
      recommendedActions = [
        "Transitioning to a plant-based meal just 2 days a week drastically cuts dietary emissions.",
        "Buy locally produced fresh ingredients to reduce freight transportation emissions.",
        "Plan your meals to avoid food spoilage and waste."
      ];
      dailyImprovementSuggestions = [
        "Choose entirely plant-based/vegan meals for the day.",
        "Buy fresh local ingredients instead of imported goods.",
        "Store food properly and eat leftovers to avoid waste."
      ];
      savings = "Approx. 12 kg CO₂ per month (~20% reduction)";
      estimatedCarbonSavings = "2.8 kg CO₂ per week";
      weeklyReductionTarget = "Lower diet footprint by adopting plant-based meals 2 days a week";
      priorityAction = "Adopt a fully vegetarian or vegan meal plan for tomorrow.";
      projection = "Your diet accounts for a solid portion of baseline emissions. Minor habit changes can bring your daily average closer to a low-impact score of 3.0 kg.";
    }
  } else {
    keyObservation = "You haven't logged any data for today. Please input your daily activities in the Carbon Calculator to receive detailed AI coaching.";
    recommendedActions = [
      "Keep a log of your transport mileage daily.",
      "Check your monthly electricity meter to input usage.",
      "Incorporate green challenges into your daily routine."
    ];
    dailyImprovementSuggestions = [
      "Log your carbon emissions daily.",
      "Browse active challenges and complete one.",
      "Set your daily carbon limit goal."
    ];
    savings = "Get started to calculate potential savings";
    projection = "Consistent tracking is the first step toward reducing emissions.";
  }

  return {
    keyObservation,
    mainEmissionSource: mainSource,
    recommendedActions,
    estimatedMonthlySavings: savings,
    weeklySummary: isOver ? "Your average weekly score is slightly elevated compared to your goals." : "You are on a positive trajectory this week, staying under your goal limit.",
    futureProjection: projection,
    suggestedGoal,
    highestEmissionSource,
    percentageContribution,
    dailyImprovementSuggestions,
    weeklyReductionTarget,
    estimatedCarbonSavings,
    priorityAction,
    sustainabilityScore
  };
};
