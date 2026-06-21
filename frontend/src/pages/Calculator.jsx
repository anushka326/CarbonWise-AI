import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { Calculator, Calendar, Car, Zap, Droplet, Coffee, ArrowRight, CheckCircle2, RefreshCw, Bike, Bus, ZapOff, Droplets, Wrench, Leaf, Trees, Sparkles, Trophy } from 'lucide-react';

const IconMap = {
  Car: Car,
  Zap: Zap,
  Droplet: Droplet,
  Coffee: Coffee,
  Bike: Bike,
  Bus: Bus,
  ZapOff: ZapOff,
  Droplets: Droplets,
  Wrench: Wrench,
  Leaf: Leaf,
  Trees: Trees,
  Sparkles: Sparkles,
  Trophy: Trophy
};
import { motion, AnimatePresence } from 'framer-motion';

const CalculatorPage = () => {
  const { user, refreshProfile } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Form states
  const [carKm, setCarKm] = useState('0');
  const [busKm, setBusKm] = useState('0');
  const [bikeKm, setBikeKm] = useState('0');
  const [electricityKwh, setElectricityKwh] = useState('0');
  const [acHours, setAcHours] = useState('0');
  const [waterLiters, setWaterLiters] = useState('0');
  const [foodType, setFoodType] = useState('Vegetarian');

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Results state
  const [results, setResults] = useState(null);

  // Fetch log on date change
  useEffect(() => {
    const fetchLogForDate = async () => {
      setFetchLoading(true);
      setMessage(null);
      try {
        const res = await axios.get(`${API_URL}/carbon/log/${date}`);
        if (res.data.hasLog) {
          const { log, scoreInfo, offsets } = res.data;
          setCarKm(String(log.carKm));
          setBusKm(String(log.busKm));
          setBikeKm(String(log.bikeKm));
          setElectricityKwh(String(log.electricityKwh));
          setAcHours(String(log.acHours));
          setWaterLiters(String(log.waterLiters));
          setFoodType(log.foodType);
          setIsEditing(true);

          setResults({
            log,
            scoreInfo,
            offsets
          });
        } else {
          resetForm(false); // don't reset date
        }
      } catch (err) {
        // 404 is normal when no log exists for the date
        resetForm(false);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchLogForDate();
  }, [date]);

  const resetForm = (resetDate = true) => {
    if (resetDate) {
      setDate(new Date().toISOString().split('T')[0]);
    }
    setCarKm('0');
    setBusKm('0');
    setBikeKm('0');
    setElectricityKwh('0');
    setAcHours('0');
    setWaterLiters('0');
    setFoodType('Vegetarian');
    setIsEditing(false);
    setResults(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const cKm = parseFloat(carKm) || 0;
    const bKm = parseFloat(busKm) || 0;
    const bkKm = parseFloat(bikeKm) || 0;
    const eKwh = parseFloat(electricityKwh) || 0;
    const aHrs = parseFloat(acHours) || 0;
    const wLit = parseFloat(waterLiters) || 0;

    if (cKm < 0 || bKm < 0 || bkKm < 0 || eKwh < 0 || aHrs < 0 || wLit < 0) {
      setMessage({ type: 'error', text: 'Input values cannot be negative.' });
      setLoading(false);
      return;
    }

    if (aHrs > 24) {
      setMessage({ type: 'error', text: 'AC usage cannot exceed 24 hours/day.' });
      setLoading(false);
      return;
    }

    const payload = {
      date,
      carKm: cKm,
      busKm: bKm,
      bikeKm: bkKm,
      electricityKwh: eKwh,
      acHours: aHrs,
      waterLiters: wLit,
      foodType
    };

    try {
      const res = await axios.post(`${API_URL}/carbon/log`, payload);
      setResults(res.data);
      setIsEditing(true);
      setMessage({ type: 'success', text: isEditing ? 'Footprint updated successfully!' : 'Footprint logged successfully!' });
      refreshProfile(); // Refresh global user stats (points/badges)
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save carbon log' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent': return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/30';
      case 'Low Impact': return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/30';
      case 'Moderate Impact': return 'bg-yellow-50 text-yellow-750 border-yellow-100 dark:bg-yellow-950/20 dark:text-yellow-350 dark:border-yellow-900/30';
      case 'High Impact': return 'bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-950/20 dark:text-orange-350';
      case 'Very High Impact': return 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900/30';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getCategoryStyles = (categoryName, val) => {
    if (!results || !results.log) return { bg: 'glass-card', textColor: 'text-slate-800 dark:text-white', badge: null };
    
    const categories = [
      { name: 'Transport', val: results.log.transportEmission || 0 },
      { name: 'Electricity', val: results.log.electricityEmission || 0 },
      { name: 'Water', val: results.log.waterEmission || 0 },
      { name: 'Diet', val: results.log.foodEmission || 0 }
    ];
    categories.sort((a, b) => b.val - a.val);
    const highestName = categories[0].val > 0 ? categories[0].name : null;

    const isHighest = categoryName === highestName;
    const isZero = val === 0;

    const pct = results.contributions && results.contributions[categoryName] !== undefined
      ? results.contributions[categoryName]
      : (results.log.totalEmission ? Math.round((val / results.log.totalEmission) * 100) : 0);

    if (isHighest) {
      return {
        bg: 'bg-red-50/40 dark:bg-red-950/10 border-red-200 dark:border-red-900/35 border relative overflow-hidden',
        textColor: 'text-red-750 dark:text-red-300',
        badge: (
          <div className="absolute top-2 right-2 flex flex-col items-end z-10">
            <span className="text-[8px] font-extrabold bg-red-650 text-white px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
              ⚠️ Main Contributor
            </span>
            <span className="text-[8px] text-red-600 dark:text-red-400 font-bold mt-0.5">
              {pct}% of total footprint
            </span>
          </div>
        )
      };
    }

    const lowThresholds = {
      'Transport': 1.5,
      'Electricity': 2.0,
      'Water': 0.05,
      'Diet': 1.5
    };
    const isEco = isZero || val <= (lowThresholds[categoryName] || 1.5);

    if (isEco) {
      return {
        bg: 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-250 dark:border-emerald-900/35 border relative overflow-hidden',
        textColor: 'text-emerald-755 dark:text-emerald-300',
        badge: (
          <div className="absolute top-2 right-2 flex flex-col items-end z-10">
            <span className="text-[8px] font-extrabold bg-emerald-650 text-white px-1.5 py-0.5 rounded shadow-sm">
              🌱 Eco Friendly
            </span>
            <span className="text-[8px] text-emerald-650 dark:text-emerald-450 font-bold mt-0.5">
              {pct}% of total footprint
            </span>
          </div>
        )
      };
    }

    return {
      bg: 'glass-card border border-slate-150 dark:border-[#223026] relative overflow-hidden',
      textColor: 'text-slate-800 dark:text-white',
      badge: (
        <div className="absolute top-2 right-2 flex flex-col items-end z-10">
          <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold">
            {pct}% of total footprint
          </span>
        </div>
      )
    };
  };

  return (
    <div className="space-y-8 text-left max-w-6xl mx-auto">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center space-x-2">
          <Calculator className="w-8 h-8 text-forest dark:text-sage" />
          <span>Carbon Footprint Calculator</span>
        </h1>
        <p className="text-sm text-slate-550 dark:text-slate-400 font-light mt-1">
          Select a date, input your daily activity metrics, and check your environmental impact score instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Column */}
        <div className="lg:col-span-7">
          <div className="glass-card p-6 sm:p-8 space-y-6">
            
            {/* Header Alert Notification */}
            {message && (
              <div className={`flex items-start space-x-2.5 p-4 border rounded-xl text-xs ${
                message.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-350' 
                  : 'bg-red-50 border-red-100 text-red-800 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-350'
              }`}>
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{message.text}</span>
              </div>
            )}

            {fetchLoading ? (
              <div className="h-64 flex items-center justify-center">
                <RefreshCw className="w-8 h-8 animate-spin text-forest dark:text-sage" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Date Input */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-[#151D18] rounded-xl border border-slate-100 dark:border-[#223026]">
                  <div className="flex items-center space-x-2.5">
                    <Calendar className="w-5 h-5 text-forest dark:text-sage" />
                    <div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-350">Logging Date</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-light">Choose the target calendar day</div>
                    </div>
                  </div>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="form-input max-w-[200px]"
                    max={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                {isEditing && (
                  <div className="text-xs text-forest dark:text-sage bg-mint/50 dark:bg-forest/10 border border-forest/15 px-3 py-2.5 rounded-xl font-medium">
                    ✏️ You are editing an existing carbon log entry for this date.
                  </div>
                )}

                {/* Transport Subgroup */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-1.5">
                    <Car className="w-5 h-5 text-forest dark:text-sage" />
                    <h3 className="text-sm font-semibold tracking-tight">Transportation Distance</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">Car Distance (km/day)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={carKm}
                        onChange={(e) => setCarKm(e.target.value)}
                        placeholder="e.g. 15"
                        className="form-input"
                      />
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Distance driven in a personal car today. (Example: 12 km)
                      </span>
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">Bus Distance (km/day)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={busKm}
                        onChange={(e) => setBusKm(e.target.value)}
                        placeholder="e.g. 10"
                        className="form-input"
                      />
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Distance traveled by bus or public transit today. (Example: 8 km)
                      </span>
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">Bike Distance (km/day)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={bikeKm}
                        onChange={(e) => setBikeKm(e.target.value)}
                        placeholder="e.g. 2"
                        className="form-input"
                      />
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Distance walked, run, or cycled today. (Example: 3 km)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Energy Usage Subgroup */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-1.5">
                    <Zap className="w-5 h-5 text-forest dark:text-sage" />
                    <h3 className="text-sm font-semibold tracking-tight">Household Electricity</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">Electricity Usage (kWh/day)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={electricityKwh}
                        onChange={(e) => setElectricityKwh(e.target.value)}
                        placeholder="e.g. 8"
                        className="form-input"
                      />
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Today's total electricity consumption across the household (Average: 5-15 kWh/day)
                      </span>
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">AC Usage (hours/day)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={acHours}
                        onChange={(e) => setAcHours(e.target.value)}
                        placeholder="e.g. 3"
                        className="form-input"
                      />
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Number of hours the air conditioner ran today. (Max: 24)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Water & Diet Subgroup */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-1.5">
                    <Droplet className="w-5 h-5 text-forest dark:text-sage" />
                    <h3 className="text-sm font-semibold tracking-tight">Water & Diet</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">Water Consumption (liters/day)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={waterLiters}
                        onChange={(e) => setWaterLiters(e.target.value)}
                        placeholder="e.g. 120"
                        className="form-input"
                      />
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Water used for showers, cleaning, etc. (Example: 150 liters)
                      </span>
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-350">Dietary Profile</label>
                      <select
                        value={foodType}
                        onChange={(e) => setFoodType(e.target.value)}
                        className="form-input"
                      >
                        <option value="Vegan">Vegan (Low Impact)</option>
                        <option value="Vegetarian">Vegetarian (Medium Impact)</option>
                        <option value="Non-Vegetarian">Non-Vegetarian (High Impact)</option>
                      </select>
                      <span className="text-[10px] text-slate-400 dark:text-slate-550 block font-light">
                        Select the option that matches your food choices today.
                      </span>
                    </div>
                  </div>
                </div>

                {((parseFloat(carKm) > 500) ||
                  (parseFloat(busKm) > 500) ||
                  (parseFloat(bikeKm) > 500) ||
                  (parseFloat(electricityKwh) > 50) ||
                  (parseFloat(waterLiters) > 1000)) && (
                  <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-350 px-3.5 py-3 rounded-xl font-medium">
                    ⚠️ <strong>Warning:</strong> You have entered unusually high values. Please double-check for typos (e.g. entering monthly data instead of daily values).
                  </div>
                )}

                <div className="flex space-x-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex items-center justify-center space-x-2 py-3 bg-forest hover:bg-forest-dark text-white rounded-xl font-medium transition-all smooth-hover disabled:opacity-50"
                  >
                    <span>{loading ? 'Analyzing...' : isEditing ? 'Update Entry' : 'Log Day Footprint'}</span>
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => resetForm(true)}
                      className="px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B2A20] dark:hover:bg-[#253A2C] text-slate-655 dark:text-slate-300 rounded-xl text-sm transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>

              </form>
            )}

          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {results ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                
                {/* Score Status Card */}
                <div className="glass-card p-6 text-center space-y-4">
                  <div className="text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest">
                    Your Footprint for {results.log.date}
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-slate-800 dark:text-white">
                      {results.log.totalEmission.toFixed(2)}{' '}
                      <span className="text-base font-medium text-slate-450 dark:text-slate-500">
                        kg CO₂
                      </span>
                    </div>
                    {user?.carbonGoal && (
                      <div className="text-[10px] text-slate-400 dark:text-slate-550 mt-1">
                        Daily goal: {user.carbonGoal} kg CO₂ |{' '}
                        {results.log.totalEmission > user.carbonGoal ? (
                          <span className="text-red-550 dark:text-red-400 font-medium">Over goal</span>
                        ) : (
                          <span className="text-emerald-550 dark:text-emerald-450 font-medium">Within goal</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-center">
                    <span className={`px-4 py-1.5 rounded-full border text-xs font-bold tracking-wide flex items-center space-x-1.5 ${getStatusColor(results.scoreInfo.status)}`}>
                      <span className={`w-2 h-2 rounded-full ${
                        results.scoreInfo.status === 'Excellent' || results.scoreInfo.status === 'Low Impact' ? 'bg-emerald-500' :
                        results.scoreInfo.status === 'Moderate Impact' ? 'bg-yellow-500' :
                        results.scoreInfo.status === 'High Impact' ? 'bg-orange-500' :
                        'bg-red-550'
                      }`} />
                      <span>{results.scoreInfo.status}</span>
                    </span>
                  </div>
                </div>

                {/* Categories Metric Cards */}
                <div className="grid grid-cols-2 gap-4">
                  {(() => {
                    const transportStyle = getCategoryStyles('Transport', results.log.transportEmission);
                    return (
                      <div className={`p-4 text-left relative rounded-2xl ${transportStyle.bg}`}>
                        {transportStyle.badge}
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">Transport</div>
                        <div className="text-lg font-bold mt-2 text-slate-800 dark:text-white">
                          {results.log.transportEmission.toFixed(2)} kg
                        </div>
                      </div>
                    );
                  })()}
                  {(() => {
                    const electricityStyle = getCategoryStyles('Electricity', results.log.electricityEmission);
                    return (
                      <div className={`p-4 text-left relative rounded-2xl ${electricityStyle.bg}`}>
                        {electricityStyle.badge}
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">Electricity</div>
                        <div className="text-lg font-bold mt-2 text-slate-800 dark:text-white">
                          {results.log.electricityEmission.toFixed(2)} kg
                        </div>
                      </div>
                    );
                  })()}
                  {(() => {
                    const waterStyle = getCategoryStyles('Water', results.log.waterEmission);
                    return (
                      <div className={`p-4 text-left relative rounded-2xl ${waterStyle.bg}`}>
                        {waterStyle.badge}
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">Water</div>
                        <div className="text-lg font-bold mt-2 text-slate-800 dark:text-white">
                          {results.log.waterEmission.toFixed(3)} kg
                        </div>
                      </div>
                    );
                  })()}
                  {(() => {
                    const dietStyle = getCategoryStyles('Diet', results.log.foodEmission);
                    return (
                      <div className={`p-4 text-left relative rounded-2xl ${dietStyle.bg}`}>
                        {dietStyle.badge}
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">Diet</div>
                        <div className="text-lg font-bold mt-2 text-slate-800 dark:text-white">
                          {results.log.foodEmission.toFixed(2)} kg
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Carbon Footprint Breakdown Explanation Card */}
                <div className="glass-card p-6 space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-1.5 text-left">
                    <Sparkles className="w-5 h-5 text-forest dark:text-sage" />
                    <h3 className="text-sm font-semibold tracking-tight">Carbon Footprint Breakdown Math</h3>
                  </div>
                  <div className="text-xs space-y-2.5 font-light text-slate-600 dark:text-slate-350">
                    <p className="leading-relaxed">
                      Below is the transparent calculation breakdown of your logged day's footprint, showing exactly how your inputs are multiplied by standard emission factors:
                    </p>
                    <div className="space-y-2 font-mono text-[10px] bg-slate-50 dark:bg-black/25 p-3.5 rounded-xl border border-slate-100 dark:border-[#223026] text-left">
                      <div className="flex justify-between flex-wrap gap-y-1">
                        <span className="font-semibold text-forest dark:text-sage">🚗 Transport:</span>
                        <span>
                          {results.log.carKm} km car × 0.21 + {results.log.busKm} km bus × 0.08 = <strong className="text-slate-805 dark:text-white">{(results.log.transportEmission).toFixed(2)} kg CO₂</strong>
                        </span>
                      </div>
                      <div className="flex justify-between flex-wrap gap-y-1 border-t border-slate-100/50 dark:border-white/5 pt-1.5 mt-1.5">
                        <span className="font-semibold text-forest dark:text-sage">💡 Electricity & AC:</span>
                        <span>
                          {results.log.electricityKwh} kWh × 0.82 + {results.log.acHours} hrs AC × 1.50 = <strong className="text-slate-850 dark:text-white">{(results.log.electricityEmission).toFixed(2)} kg CO₂</strong>
                        </span>
                      </div>
                      <div className="flex justify-between flex-wrap gap-y-1 border-t border-slate-100/50 dark:border-white/5 pt-1.5 mt-1.5">
                        <span className="font-semibold text-forest dark:text-sage">💧 Water:</span>
                        <span>
                          {results.log.waterLiters} Liters × 0.0003 = <strong className="text-slate-850 dark:text-white">{(results.log.waterEmission).toFixed(4)} kg CO₂</strong>
                        </span>
                      </div>
                      <div className="flex justify-between flex-wrap gap-y-1 border-t border-slate-100/50 dark:border-white/5 pt-1.5 mt-1.5">
                        <span className="font-semibold text-forest dark:text-sage">🍎 Diet Profile ({results.log.foodType}):</span>
                        <span>
                          Base factor = <strong className="text-slate-850 dark:text-white">{(results.log.foodEmission).toFixed(2)} kg CO₂</strong>
                        </span>
                      </div>
                      <div className="flex justify-between flex-wrap gap-y-1 border-t border-forest/10 dark:border-sage/10 pt-2 mt-2 text-xs font-bold">
                        <span className="text-forest dark:text-sage">Total Emissions:</span>
                        <span className="text-slate-850 dark:text-white">
                          {(results.log.transportEmission + results.log.electricityEmission + results.log.waterEmission + results.log.foodEmission).toFixed(3)} kg CO₂
                        </span>
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-400 dark:text-slate-555 font-light mt-1.5 leading-relaxed">
                      Emission factors used: Car: 0.21 kg/km | Bus: 0.08 kg/km | Electricity: 0.82 kg/kWh | AC: 1.50 kg/hour | Water: 0.0003 kg/Liter | Vegan: 0.8 | Veg: 1.5 | Non-Veg: 3.0
                    </div>
                  </div>
                </div>

                {/* Offsets suggestions */}
                <div className="glass-card p-6 space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-1.5 text-left">
                    <Coffee className="w-5 h-5 text-forest dark:text-sage" />
                    <h3 className="text-sm font-semibold tracking-tight">Eco Offset Actions</h3>
                  </div>
                  <ul className="space-y-3">
                    {results.offsets && results.offsets.map((offset, idx) => {
                      const isObj = typeof offset === 'object' && offset !== null;
                      const text = isObj ? offset.text : offset;
                      const iconName = isObj ? offset.icon : 'Leaf';
                      const savings = isObj ? offset.savings : null;

                      const IconComponent = IconMap[iconName] || Leaf;

                      return (
                        <li key={idx} className="flex items-start justify-between space-x-2.5 p-2 bg-slate-50/50 dark:bg-[#111813]/30 border border-slate-100 dark:border-[#223026] rounded-xl text-xs text-slate-600 dark:text-slate-350 transition-all hover:bg-slate-100/50 dark:hover:bg-[#1c281f]/40">
                          <div className="flex items-start space-x-2.5 text-left">
                            <span className="p-1.5 bg-mint/55 dark:bg-forest/20 text-forest dark:text-sage rounded-lg mt-0.5 shrink-0">
                              <IconComponent className="w-4 h-4" />
                            </span>
                            <span className="font-light mt-1.5 leading-relaxed">{text}</span>
                          </div>
                          {savings !== null && (
                            <span className="shrink-0 text-[10px] font-bold bg-forest/10 text-forest dark:bg-sage/10 dark:text-sage px-2 py-1 rounded-lg mt-1">
                              Est. -{savings} kg
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="text-[10px] text-slate-400 dark:text-slate-550 border-t border-slate-50 dark:border-[#1C281F] pt-2 text-center">
                    * Proportional recommendations calculated from rolling 7-day habits.
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="space-y-6">
                <div className="glass-card p-8 text-center text-slate-400 dark:text-slate-550 flex flex-col items-center justify-center min-h-[220px] border-dashed border-2 border-slate-200 dark:border-[#223026] bg-transparent">
                  <Calculator className="w-12 h-12 stroke-1 text-slate-300 dark:text-slate-700 mb-3" />
                  <p className="text-sm font-light">No log loaded for this date.</p>
                  <p className="text-xs font-light mt-1 max-w-xs">
                    Fill out the form and submit your daily activities to check your footprint metrics and offset options.
                  </p>
                </div>

                {/* Static Math Equations Card */}
                <div className="glass-card p-6 space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-1.5 text-left">
                    <Sparkles className="w-5 h-5 text-forest dark:text-sage" />
                    <h3 className="text-sm font-semibold tracking-tight">Carbon Calculation Methodology</h3>
                  </div>
                  <div className="text-xs space-y-2.5 font-light text-slate-655 dark:text-slate-350">
                    <p className="leading-relaxed">
                      CarbonWise AI calculates your footprint by converting your logged activity units into carbon equivalents (kg CO₂). Here is how the calculator computes your daily totals:
                    </p>
                    <div className="space-y-2 font-mono text-[9px] bg-slate-50 dark:bg-black/25 p-3.5 rounded-xl border border-slate-100 dark:border-[#223026] text-left">
                      <div>
                        <span className="font-semibold text-forest dark:text-sage">🚗 Transport Formula:</span>
                        <div className="mt-0.5 text-slate-500">(Car km × 0.21 kg) + (Bus km × 0.08 kg)</div>
                      </div>
                      <div className="border-t border-slate-100/50 dark:border-white/5 pt-1.5 mt-1.5">
                        <span className="font-semibold text-forest dark:text-sage">💡 Electricity & AC Formula:</span>
                        <div className="mt-0.5 text-slate-500">(Electricity kWh × 0.82 kg) + (AC hours × 1.50 kg)</div>
                      </div>
                      <div className="border-t border-slate-100/50 dark:border-white/5 pt-1.5 mt-1.5">
                        <span className="font-semibold text-forest dark:text-sage">💧 Water Formula:</span>
                        <div className="mt-0.5 text-slate-500">Water Liters × 0.0003 kg</div>
                      </div>
                      <div className="border-t border-slate-100/50 dark:border-white/5 pt-1.5 mt-1.5">
                        <span className="font-semibold text-forest dark:text-sage">🍎 Dietary Profile Constants:</span>
                        <div className="mt-0.5 text-slate-500">Vegan: 0.80 kg | Vegetarian: 1.50 kg | Non-Vegetarian: 3.00 kg</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};

export default CalculatorPage;
