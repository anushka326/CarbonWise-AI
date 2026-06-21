// Constants for emissions factors (kg CO2)
export const CAR_KG_CO2_PER_KM = 0.21;
export const BUS_KG_CO2_PER_KM = 0.08;
export const BIKE_KG_CO2_PER_KM = 0.0; // zero emissions active transit

export const ELECTRICITY_KG_CO2_PER_KWH = 0.82;
export const AC_KG_CO2_PER_HOUR = 1.5;

export const WATER_KG_CO2_PER_LITER = 0.0003;

export const FOOD_KG_CO2_FACTORS = {
  Vegan: 0.8,
  Vegetarian: 1.5,
  'Non-Vegetarian': 3.0
};

// Target grading criteria
export const GRADE_THRESHOLDS = {
  'A+': 3.0,
  'A': 5.0,
  'B': 8.0,
  'C': 12.0
};
