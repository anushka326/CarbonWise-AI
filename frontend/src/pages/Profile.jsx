import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Target, Mail, Calendar, CheckSquare, Sparkles, Flame, Shield, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

// Import the big, solid custom SVG icons from Challenges page
import { EcoBeginnerIcon, GreenWarriorIcon, PlanetProtectorIcon } from './Challenges';

const Profile = () => {
  const { user, updateGoal, refreshProfile } = useAuth();
  const [goalInput, setGoalInput] = useState('5');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showGradeTooltip, setShowGradeTooltip] = useState(false);

  useEffect(() => {
    if (user && user.carbonGoal) {
      setGoalInput(String(user.carbonGoal));
    }
  }, [user]);

  // Refresh profile details on mount
  useEffect(() => {
    refreshProfile();
  }, []);

  const handleUpdateGoal = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const targetVal = parseFloat(goalInput);
    if (isNaN(targetVal) || targetVal <= 0) {
      setMessage({ type: 'error', text: 'Goal must be a positive number.' });
      setLoading(false);
      return;
    }

    const success = await updateGoal(targetVal);
    if (success) {
      setMessage({ type: 'success', text: 'Carbon limit goal updated successfully!' });
    } else {
      setMessage({ type: 'error', text: 'Failed to update goal.' });
    }
    setLoading(false);
  };

  const formattedDate = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'N/A';

  // Map badge names to corresponding styling configurations
  const getBadgeStyle = (name) => {
    switch (name) {
      case 'Eco Beginner':
        return {
          gradient: 'badge-gold-gradient',
          icon: EcoBeginnerIcon
        };
      case 'Green Warrior':
        return {
          gradient: 'badge-green-gradient',
          icon: GreenWarriorIcon
        };
      case 'Planet Protector':
        return {
          gradient: 'badge-blue-gradient',
          icon: PlanetProtectorIcon
        };
      default:
        return {
          gradient: 'badge-purple-gradient',
          icon: EcoBeginnerIcon
        };
    }
  };

  return (
    <div className="space-y-8 text-left max-w-5xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center space-x-2">
          <User className="w-8 h-8 text-forest dark:text-sage" />
          <span>User Profile & Settings</span>
        </h1>
        <p className="text-sm text-slate-555 dark:text-slate-400 font-light mt-1">
          Manage your daily carbon goal targets, check credentials, and review earned ecological achievements.
        </p>
      </div>

      {/* Sustainability Stats Cards Grid */}
      {user?.sustainabilityStats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {/* Stat 1: Total CO2 Reduced */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.05 }}
              className="glass-card p-4 border-l-4 border-l-forest text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300"
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider block">Total CO₂ Saved</span>
                <span className="text-xl font-black text-slate-805 dark:text-white block mt-1">
                  {user.sustainabilityStats.totalCarbonSaved.toFixed(1)} <span className="text-[10px] font-normal text-slate-400">kg</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-450 dark:text-slate-550 font-light mt-1.5 leading-tight">
                Emissions saved via challenges
              </p>
            </motion.div>

            {/* Stat 2: Sustainability Grade */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.08 }}
              className="glass-card p-4 border-l-4 border-l-purple-500 text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300 relative"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider block">Carbon Grade</span>
                  <div 
                    className="relative cursor-help"
                    onMouseEnter={() => setShowGradeTooltip(true)}
                    onMouseLeave={() => setShowGradeTooltip(false)}
                    onClick={() => setShowGradeTooltip(!showGradeTooltip)}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-350 dark:border-slate-700 flex items-center justify-center text-[8px] text-slate-455 font-bold">i</span>
                    {showGradeTooltip && (
                      <div className="absolute right-0 bottom-6 z-50 w-56 p-3 bg-white dark:bg-[#141C16] border border-slate-205 dark:border-[#223026] rounded-xl shadow-2xl text-[9px] text-slate-655 dark:text-slate-350 space-y-1.5">
                        <div className="font-bold text-forest dark:text-sage">Grading Scale:</div>
                        <div>• A+ = &le; 3.0 kg CO₂/day</div>
                        <div>• A = 3.0 - 5.0 kg CO₂/day</div>
                        <div>• B = 5.0 - 8.0 kg CO₂/day</div>
                        <div>• C = 8.0 - 12.0 kg CO₂/day</div>
                        <div>• D = &gt; 12.0 kg CO₂/day</div>
                        <div className="border-t border-slate-105 dark:border-[#223026] pt-1 mt-1 text-slate-400 font-light">Calculated based on your weekly rolling average.</div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-xl font-black text-purple-600 dark:text-purple-400 block mt-1">
                  {user.sustainabilityStats.sustainabilityGrade || 'B'}
                </span>
              </div>
              <p className="text-[9px] text-slate-455 dark:text-slate-550 font-light mt-1.5 leading-tight">
                Emissions letter grade
              </p>
            </motion.div>

            {/* Stat 3: Sustainability Score */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.12 }}
              className="glass-card p-4 border-l-4 border-l-teal-500 text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300 relative"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-555 uppercase tracking-wider block">Sustainability Score</span>
                  <div 
                    className="relative cursor-help"
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    onClick={() => setShowTooltip(!showTooltip)}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-350 dark:border-slate-700 flex items-center justify-center text-[8px] text-slate-455 font-bold">i</span>
                    {showTooltip && (
                      <div className="absolute right-0 bottom-6 z-50 w-56 p-3 bg-white dark:bg-[#141C16] border border-slate-205 dark:border-[#223026] rounded-xl shadow-2xl text-[9px] text-slate-655 dark:text-slate-350 space-y-1.5">
                        <div className="font-bold text-forest dark:text-sage">Score Weighting:</div>
                        <div>• 40% Footprint performance</div>
                        <div>• 20% Challenge completions</div>
                        <div>• 20% Consistency streak</div>
                        <div>• 20% Goal achievement rate</div>
                        <div className="border-t border-slate-100 dark:border-[#223026] pt-1 mt-1 font-bold">Classifications:</div>
                        <div>🟢 90-100: Excellent</div>
                        <div>🟢 70-89: Good</div>
                        <div>🟡 50-69: Moderate</div>
                        <div>🔴 0-49: Needs Improvement</div>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-455 block mt-1">
                  {user.sustainabilityStats.sustainabilityScore || 75} <span className="text-[10px] font-normal text-slate-400">/ 100</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-455 dark:text-slate-500 font-light mt-1.5 leading-tight">
                Weighted carbon rank
              </p>
            </motion.div>

            {/* Stat 4: Average Weekly Footprint */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.16 }}
              className="glass-card p-4 border-l-4 border-l-amber-500 text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300"
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Weekly Average</span>
                <span className="text-xl font-black text-slate-800 dark:text-white block mt-1">
                  {user.sustainabilityStats.weeklyAverage.toFixed(1)} <span className="text-[10px] font-normal text-slate-400">kg/day</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-450 dark:text-slate-550 font-light mt-1.5 leading-tight">
                Avg daily emissions (7d)
              </p>
            </motion.div>

            {/* Stat 5: Carbon Streak */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.2 }}
              className="glass-card p-4 border-l-4 border-l-orange-500 text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300"
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Streak</span>
                <span className="text-xl font-black text-orange-500 block mt-1">
                  🔥 {user.sustainabilityStats.streakCount} <span className="text-[10px] font-normal text-slate-400">Days</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-450 dark:text-slate-555 font-light mt-1.5 leading-tight">
                Streak of daily entries
              </p>
            </motion.div>

            {/* Stat 6: Trees Equivalent */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.24 }}
              className="glass-card p-4 border-l-4 border-l-sage text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300"
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-555 uppercase tracking-wider block">Trees Equivalent</span>
                <span className="text-xl font-black text-forest dark:text-sage block mt-1">
                  🌳 {user.sustainabilityStats.treesEquivalent.toFixed(2)}
                </span>
              </div>
              <p className="text-[9px] text-slate-455 dark:text-slate-500 font-light mt-1.5 leading-tight">
                Tree-year absorption
              </p>
            </motion.div>

            {/* Stat 7: Vehicle Kilometers Avoided */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.28 }}
              className="glass-card p-4 border-l-4 border-l-blue-500 text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300"
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-555 uppercase tracking-wider block">Avoided Driving</span>
                <span className="text-xl font-black text-blue-650 dark:text-blue-400 block mt-1">
                  🚗 {user.sustainabilityStats.kmsAvoided.toFixed(0)} <span className="text-[10px] font-normal text-slate-400">km</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-450 dark:text-slate-555 font-light mt-1.5 leading-tight">
                Gas car distance equivalent
              </p>
            </motion.div>

            {/* Stat 8: Electricity Saved */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.3, delay: 0.32 }}
              className="glass-card p-4 border-l-4 border-l-yellow-500 text-left flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300"
            >
              <div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-555 uppercase tracking-wider block">Power Saved</span>
                <span className="text-xl font-black text-yellow-650 dark:text-yellow-450 block mt-1">
                  💡 {user.sustainabilityStats.kwhSaved.toFixed(0)} <span className="text-[10px] font-normal text-slate-400">kWh</span>
                </span>
              </div>
              <p className="text-[9px] text-slate-455 dark:text-slate-500 font-light mt-1.5 leading-tight">
                Household power equivalent
              </p>
            </motion.div>
          </div>

          {/* Lifetime Impact Summary Section */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.35 }}
            className="glass-card p-6 bg-gradient-to-r from-mint/10 to-sage/10 dark:from-forest/10 dark:to-emerald-950/15 border border-forest/10 rounded-2xl text-left"
          >
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest dark:text-sage flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-forest dark:text-sage animate-pulse" />
              <span>Lifetime Environmental Impact Summary</span>
            </h3>
            <p className="text-xs text-slate-655 dark:text-slate-350 font-light leading-relaxed mb-4">
              Congratulations! Your logged actions and challenge completions have resulted in a cumulative reduction of <strong className="text-forest dark:text-sage">{user.sustainabilityStats.totalCarbonSaved.toFixed(1)} kg CO₂</strong>. Here is how your savings translate into real-world environmental terms:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-white/70 dark:bg-[#141C16]/70 rounded-xl border border-slate-100 dark:border-[#223026] flex items-start space-x-3">
                <span className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0 text-xl">🌳</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-805 dark:text-white">Trees Planted Equivalent</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-light leading-relaxed">
                    Equivalent to the annual carbon absorption of <strong className="text-slate-700 dark:text-slate-200">{user.sustainabilityStats.treesEquivalent.toFixed(2)}</strong> mature trees (assuming 22 kg CO₂/tree/year).
                  </p>
                </div>
              </div>
              <div className="p-4 bg-white/70 dark:bg-[#141C16]/70 rounded-xl border border-slate-100 dark:border-[#223026] flex items-start space-x-3">
                <span className="p-2.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg shrink-0 text-xl">🚗</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-805 dark:text-white">Vehicle Distance Avoided</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-light leading-relaxed">
                    Equivalent to avoiding <strong className="text-slate-700 dark:text-slate-200">{user.sustainabilityStats.kmsAvoided.toFixed(1)} km</strong> of driving in a standard gasoline car (at 0.21 kg CO₂/km).
                  </p>
                </div>
              </div>
              <div className="p-4 bg-white/70 dark:bg-[#141C16]/70 rounded-xl border border-slate-100 dark:border-[#223026] flex items-start space-x-3">
                <span className="p-2.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg shrink-0 text-xl">💡</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-805 dark:text-white">Household Electricity Saved</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-light leading-relaxed">
                    Equivalent to saving <strong className="text-slate-700 dark:text-slate-200">{user.sustainabilityStats.kwhSaved.toFixed(1)} kWh</strong> of home electricity generation (at 0.82 kg CO₂/kWh).
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Settings & Info Column */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* User Info Card */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-2 text-left">
              <User className="w-4 h-4 text-forest dark:text-sage" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-550">Account Credentials</h3>
            </div>
            
            <div className="space-y-4 text-left">
              <div>
                <span className="text-[10px] text-slate-400 block">Name</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-white">{user?.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4.5 h-4.5 text-forest dark:text-sage" />
                <div className="flex-1">
                  <span className="text-[10px] text-slate-400 block">Email Address</span>
                  <span className="text-xs text-slate-655 dark:text-slate-350 font-light select-all">{user?.email}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4.5 h-4.5 text-forest dark:text-sage" />
                <div className="flex-1">
                  <span className="text-[10px] text-slate-400 block">Member Since</span>
                  <span className="text-xs text-slate-655 dark:text-slate-350 font-light">{formattedDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Goal Setting Card */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-2 text-left">
              <Target className="w-4 h-4 text-forest dark:text-sage" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-550">Emission Goal Limits</h3>
            </div>
            
            {message && (
              <div className={`p-3.5 border rounded-xl text-xs ${
                message.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-350' 
                  : 'bg-red-50 border-red-100 text-red-800 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-350'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleUpdateGoal} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-655 dark:text-slate-350">
                  Daily Carbon Goal Limit (kg CO₂/day)
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="form-input"
                  required
                />
                <span className="text-[10px] text-slate-450 dark:text-slate-550 font-light leading-relaxed block mt-1.5">
                  Lowering your limit pushes the AI Coach to suggest tighter conservation targets.
                </span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-forest hover:bg-forest-dark text-white rounded-xl text-xs font-bold transition-all smooth-hover disabled:opacity-50"
              >
                {loading ? 'Updating Target...' : 'Update Carbon Goal'}
              </button>
            </form>
          </div>

        </div>

        {/* Badges & History Column */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Unlocked Badges */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-2 text-left">
              <Sparkles className="w-4 h-4 text-forest dark:text-sage" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-550">Unlocked Achievements</h3>
            </div>

            {user?.badges && user.badges.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user.badges.map((badge) => {
                  const style = getBadgeStyle(badge.name);
                  const BadgeIcon = style.icon;

                  return (
                    <div key={badge.name} className={`flex items-start space-x-4 p-4 border rounded-2xl text-left ${style.gradient} shadow-sm`}>
                      {/* Large Badge Container */}
                      <div className="w-16 h-16 rounded-2xl bg-white/90 dark:bg-[#0C120D]/90 flex items-center justify-center shrink-0 shadow-sm">
                        <BadgeIcon className="w-11 h-11" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-slate-800 dark:text-white">{badge.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-light leading-relaxed mt-1">{badge.description}</div>
                        <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-2">
                          Earned: {new Date(badge.earnedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-light text-center py-4">
                No badges earned yet. Claim sustainability checklist items to unlock achievements.
              </p>
            )}
          </div>

          {/* Activity Logs history list */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-2 text-left">
              <CheckSquare className="w-4 h-4 text-forest dark:text-sage" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">Completed Challenges Log</h3>
            </div>

            {user?.completedChallenges && user.completedChallenges.length > 0 ? (
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {user.completedChallenges.map((cc, index) => {
                  const challengeTitle = cc.challengeId?.title || 'Challenge Completed';
                  const points = cc.challengeId?.points || 0;
                  const category = cc.challengeId?.category || 'General';
                  const saving = cc.challengeId?.estimatedSaving || 0;

                  return (
                    <div key={index} className="flex items-center justify-between p-3.5 bg-white border border-slate-100 hover:border-slate-200 dark:bg-[#141C16] dark:border-[#223026] rounded-xl text-left text-xs shadow-sm transition-all hover:translate-x-0.5">
                      <div>
                        <div className="font-bold text-slate-800 dark:text-slate-250">
                          {challengeTitle}
                        </div>
                        <div className="text-[9px] text-slate-400 dark:text-slate-550 font-light mt-1 flex flex-wrap gap-x-2">
                          <span>Completed: {new Date(cc.completedAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>Category: {category}</span>
                          {saving > 0 && (
                            <>
                              <span>•</span>
                              <span className="text-forest dark:text-sage font-medium">Saved: {saving} kg CO₂</span>
                            </>
                          )}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-mint text-forest dark:bg-forest/20 dark:text-sage rounded-lg text-[10px] font-bold shrink-0">
                        +{points} pts
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-light text-center py-4">
                No challenge completions logged.
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default Profile;
