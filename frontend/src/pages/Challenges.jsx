import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { Award, Flame, CheckCircle, RefreshCw, Trophy, Star, Shield, Sparkles, Car, Bike, Bus, Zap, Droplet, Coffee, Utensils, Wrench, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Custom Big Solid SVG Badges matching Image 1
export const EcoBeginnerIcon = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="30" fill="#FBC02D" stroke="#D84315" strokeWidth="4.5" />
    <path d="M50 8v12M50 80v12M8 50h12M80 50h12M20.3 20.3l8.5 8.5M71.2 71.2l8.5 8.5M20.3 79.7l8.5-8.5M71.2 28.8l8.5-8.5" stroke="#D84315" strokeWidth="7.5" strokeLinecap="round" />
    <circle cx="50" cy="50" r="18" fill="#FFF59D" />
    <path d="M50 58V44M44 42c4-2 6 0 6 3" stroke="#D84315" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const GreenWarriorIcon = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 85V35" stroke="#1B5E20" strokeWidth="8" strokeLinecap="round" />
    {/* Side Sprout Leaves */}
    <path d="M50 66C24 66 20 40 50 40Z" fill="#4CAF50" stroke="#1B5E20" strokeWidth="5.5" strokeLinejoin="round" />
    <path d="M50 52C76 52 80 26 50 26Z" fill="#4CAF50" stroke="#1B5E20" strokeWidth="5.5" strokeLinejoin="round" />
    {/* Sprout Tip */}
    <path d="M50 35C40 22 50 8 50 8C50 8 60 22 50 35Z" fill="#1B5E20" />
  </svg>
);

export const PlanetProtectorIcon = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="38" fill="#29B6F6" stroke="#01579B" strokeWidth="5.5" />
    <path d="M34 36c5-10 18-5 12 12M55 25c10-2 15 12 5 15M42 62c8 12 25 2 12-14" fill="#66BB6A" stroke="#1B5E20" strokeWidth="3.5" strokeLinejoin="round" />
    <circle cx="50" cy="50" r="38" stroke="#01579B" strokeWidth="5.5" />
  </svg>
);

const getVerificationRuleText = (code) => {
  switch (code) {
    case 'BIKE_KM_2': return 'Bike/Walk Distance >= 2 km today';
    case 'BUS_KM': return 'Bus/Public Transit Distance > 0 km today';
    case 'CARPOOL_FRIEND': return 'Car Distance > 0 km with shared ride';
    case 'COMBINE_ERRANDS': return 'Log any travel distance today';
    case 'AC_HOURS_LIMIT': return 'AC Usage <= 2 hours today';
    case 'ELEC_LIMIT': return 'Electricity Usage <= 5 kWh today';
    case 'AC_OFF': return 'AC Usage = 0 hours today';
    case 'NATURAL_LIGHT': return 'Electricity Usage <= 8 kWh today';
    case 'UNPLUG_DEVICES': return 'Electricity Usage <= 10 kWh today';
    case 'WATER_LIMIT': return 'Water Consumption <= 100 Liters today';
    case 'WATER_LIMIT_LOW': return 'Water Consumption <= 70 Liters today';
    case 'SHOWER_5MIN': return 'Water Consumption <= 120 Liters today';
    case 'TAP_OFF_BRUSH': return 'Water Consumption <= 150 Liters today';
    case 'DIET_VEG': return 'Dietary Profile = Vegetarian or Vegan today';
    case 'DIET_VEGAN': return 'Dietary Profile = Vegan today';
    case 'CHOOSE_LOCAL': return 'Dietary Profile = Vegetarian or Vegan today';
    case 'NO_FOOD_WASTE': return 'Log any Dietary Profile today';
    default: return 'Log activities for automated verification';
  }
};

const Challenges = () => {
  const { user, refreshProfile } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [toast, setToast] = useState(null);

  // Auto-dismiss toast after 8 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchChallenges = async () => {
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const res = await axios.get(`${API_URL}/challenge/list/${todayStr}`);
      setChallenges(res.data);
    } catch (err) {
      console.error("Error fetching challenges:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const handleComplete = async (challengeId) => {
    setClaimingId(challengeId);
    setToast(null);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const res = await axios.post(`${API_URL}/challenge/complete`, {
        challengeId,
        date: todayStr
      });

      // Update state locally
      setChallenges(prev =>
        prev.map(c => c._id === challengeId ? { ...c, completed: true } : c)
      );

      setToast({ 
        type: 'success', 
        message: `Completed! You earned +${res.data.challenge.points} points.` 
      });
      await refreshProfile(); // Refresh points, streaks, badges
    } catch (err) {
      const errData = err.response?.data;
      if (errData && errData.requiredValue) {
        setToast({
          type: 'error',
          message: errData.message,
          currentValue: errData.currentValue,
          requiredValue: errData.requiredValue,
          correctiveGuidance: errData.correctiveGuidance
        });
      } else {
        setToast({ 
          type: 'error', 
          message: err.response?.data?.message || 'Failed to complete challenge',
          currentValue: 'N/A',
          requiredValue: 'Check criteria',
          correctiveGuidance: 'Please update your calculator inputs for today.'
        });
      }
    } finally {
      setClaimingId(null);
    }
  };

  const ALL_BADGES = [
    {
      name: 'Eco Beginner',
      description: 'Earned by logging your first carbon footprint entry.',
      gradientClass: 'badge-gold-gradient',
      icon: EcoBeginnerIcon,
      requirement: 'Create 1 footprint entry'
    },
    {
      name: 'Green Warrior',
      description: 'Awarded for completing 3 sustainability challenges.',
      gradientClass: 'badge-green-gradient',
      icon: GreenWarriorIcon,
      requirement: 'Complete 3 challenges'
    },
    {
      name: 'Planet Protector',
      description: 'Awarded for maintaining a 5-day challenge streak.',
      gradientClass: 'badge-blue-gradient',
      icon: PlanetProtectorIcon,
      requirement: 'Earn a 5-day streak'
    }
  ];

  const earnedBadgeNames = (user?.badges || []).map(b => b.name);

  return (
    <div className="space-y-8 text-left max-w-6xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center space-x-2.5">
          <Trophy className="w-8 h-8 text-forest dark:text-sage" />
          <span>Sustainability Challenges</span>
        </h1>
        <p className="text-sm text-slate-550 dark:text-slate-400 font-light mt-1">
          Participate in carbon reduction habits, claim daily challenge points, and earn ecological status badges.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Active Checklist Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-6 sm:p-8 space-y-6 bg-gradient-to-br from-white to-slate-50/30 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
            
            {(() => {
              const totalCount = challenges.length;
              const completedCount = challenges.filter(c => c.completed).length;
              const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
              
              return (
                <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 dark:border-[#223026] pb-3 gap-2">
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-forest dark:text-sage">Active Checklist</h3>
                    <span className="text-[9px] text-slate-400 font-light block">Resets daily</span>
                  </div>
                  <div className="flex items-center space-x-3 w-full sm:max-w-[240px]">
                    <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                      {completedCount}/{totalCount} Completed ({progressPercent}%)
                    </span>
                  </div>
                </div>
              );
            })()}

            {loading ? (
              <div className="h-48 flex items-center justify-center">
                <RefreshCw className="w-8 h-8 animate-spin text-forest dark:text-sage" />
              </div>
            ) : challenges.length === 0 ? (
              <p className="text-sm text-slate-400 font-light text-center py-6">
                No active challenges available.
              </p>
            ) : (
              <div className="space-y-4">
                {challenges.map((c) => {
                  const CategoryIcon = {
                    Transport: Car,
                    Electricity: Zap,
                    Water: Droplet,
                    Food: Coffee
                  }[c.category] || Sparkles;

                  const getDifficultyStyle = (diff) => {
                    switch (diff) {
                      case 'Easy': return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-350 dark:border-emerald-900/30';
                      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-955/20 dark:text-amber-350 dark:border-amber-900/30';
                      case 'Hard': return 'bg-red-50 text-red-705 border-red-100 dark:bg-red-955/20 dark:text-red-350 dark:border-red-900/30';
                      default: return 'bg-slate-50 text-slate-700 border-slate-100';
                    }
                  };

                  return (
                    <div 
                      key={c._id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-4 transition-all duration-300 ${
                        c.completed 
                          ? 'bg-slate-50/40 border-slate-100 text-slate-400 dark:bg-[#121A15]/40 dark:border-[#1E2C22] dark:text-slate-550 shadow-sm opacity-80' 
                          : 'bg-white border-slate-150 hover:border-slate-350 dark:bg-[#141C16] dark:border-[#223026] dark:hover:border-forest/50 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start space-x-3 text-left">
                        {/* Category Icon and Points badge */}
                        <div className="flex flex-col items-center space-y-1.5 shrink-0">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                            c.completed 
                              ? 'bg-slate-100 text-slate-400 dark:bg-[#223026]' 
                              : 'bg-mint text-forest dark:bg-forest/20 dark:text-sage'
                          }`}>
                            +{c.points}
                          </div>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-full border font-bold ${getDifficultyStyle(c.difficulty)}`}>
                            {c.difficulty}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className={`text-xs font-bold leading-snug flex items-center gap-1.5 ${c.completed ? 'line-through text-slate-400 dark:text-slate-555' : 'text-slate-800 dark:text-white'}`}>
                            <CategoryIcon className="w-3.5 h-3.5 text-forest dark:text-sage shrink-0" />
                            <span>{c.title}</span>
                          </div>
                          
                          {c.challengeDescription && (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal font-light">
                              <span className="font-semibold text-forest dark:text-sage">💡 Why this challenge?</span> {c.challengeDescription}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                            {c.estimatedSaving > 0 && (
                              <div className="text-[9px] font-bold text-forest dark:text-sage bg-forest/5 dark:bg-sage/5 border border-forest/10 px-2 py-0.5 rounded-md inline-block">
                                Est. -{c.estimatedSaving} kg CO₂ reduction
                              </div>
                            )}
                            <div className="text-[9px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md inline-block">
                              Rule: {getVerificationRuleText(c.criteriaCode)}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center sm:justify-end">
                        {c.completed ? (
                          <span className="flex items-center space-x-1 text-xs text-forest dark:text-sage font-bold">
                            <CheckCircle className="w-4 h-4 text-forest dark:text-sage" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleComplete(c._id)}
                            disabled={claimingId === c._id}
                            className="px-4 py-2 bg-forest hover:bg-forest-dark text-white rounded-xl text-xs font-bold transition-all smooth-hover disabled:opacity-50 w-full sm:w-auto"
                          >
                            {claimingId === c._id ? 'Verifying...' : 'Claim Points'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        </div>

        {/* Streaks & Badges Column */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Streaks Card */}
          <div className="glass-card p-6 flex items-center justify-between smooth-hover">
            <div className="space-y-1 text-left">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest block">Active Streak</span>
              <span className="text-3xl font-extrabold text-slate-850 dark:text-white block mt-1">
                {user?.streakCount || 0} Day{user?.streakCount !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-450 rounded-2xl">
              <Flame className="w-8 h-8 fill-orange-500 stroke-orange-500 animate-[bounce_3s_infinite]" />
            </div>
          </div>

          {/* Points Card (Green-to-Yellow Gradient) */}
          <div className="points-card-gradient p-6 rounded-2xl flex items-center justify-between transition-all duration-300 hover:scale-[1.01] hover:shadow-lg text-left">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-white/90 uppercase tracking-widest block">Accumulated Score</span>
              <span className="text-4xl font-black block mt-1.5">
                🏆 {user?.points || 0}
              </span>
            </div>
            <div className="text-[10px] text-white/90 font-light max-w-[120px] text-right leading-relaxed">
              Unlock milestone rewards by logging daily habits
            </div>
          </div>

          {/* Badges drawer */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-[#223026] pb-2 text-left">
              <Sparkles className="w-5 h-5 text-forest dark:text-sage" />
              <h3 className="text-sm font-semibold tracking-tight text-forest dark:text-sage">Eco Badges ({earnedBadgeNames.length}/{ALL_BADGES.length})</h3>
            </div>
            
            <div className="space-y-4">
              {ALL_BADGES.map((badge) => {
                const isEarned = earnedBadgeNames.includes(badge.name);
                const BadgeIcon = badge.icon;
                
                // Find earned date if available
                const userBadge = user?.badges?.find(b => b.name === badge.name);
                const earnedDate = userBadge 
                  ? new Date(userBadge.earnedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  : null;

                return (
                  <div 
                    key={badge.name}
                    className={`flex items-start space-x-4.5 p-4.5 rounded-2xl border transition-all duration-300 ${
                      isEarned 
                        ? `${badge.gradientClass} shadow-sm transform hover:scale-[1.01]` 
                        : 'bg-slate-50/50 border-slate-150 opacity-60 dark:bg-[#131915]/50 dark:border-[#1E2820]'
                    }`}
                  >
                    {/* Big Custom Badge Icon Wrapper */}
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                      isEarned 
                        ? 'bg-white/90 dark:bg-[#0C120D]/90' 
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}>
                      <BadgeIcon className="w-11 h-11" />
                    </div>
                    
                    <div className="flex-1 text-left">
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-bold ${isEarned ? 'text-slate-850 dark:text-white' : 'text-slate-500'}`}>
                          {badge.name}
                        </span>
                        {isEarned ? (
                          <span className="text-[8px] bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full">UNLOCKED</span>
                        ) : (
                          <span className="text-[8px] bg-slate-300 dark:bg-[#223026] text-slate-500 dark:text-slate-450 font-bold px-2.5 py-0.5 rounded-full">LOCKED</span>
                        )}
                      </div>
                      
                      <p className="text-[10px] text-slate-550 dark:text-slate-400 mt-1.5 font-light leading-relaxed">
                        {badge.description}
                      </p>
                      
                      <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-black/5 dark:border-white/5 text-[9px]">
                        <span className="text-slate-400 font-light">Req: {badge.requirement}</span>
                        {earnedDate && (
                          <span className="text-forest dark:text-sage font-medium">Earned: {earnedDate}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </div>

      {/* Floating Toast Notification Container */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white dark:bg-[#141C16] border rounded-2xl shadow-2xl p-4 space-y-3 ${
              toast.type === 'success' 
                ? 'border-emerald-250 dark:border-emerald-900/35' 
                : 'border-red-200 dark:border-red-900/35'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className={`flex items-center space-x-2 font-bold text-xs ${
                toast.type === 'success' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
              }`}>
                <span>{toast.type === 'success' ? '🎉 Challenge Completed!' : '⚠️ Challenge Verification Failed'}</span>
              </div>
              <button 
                onClick={() => setToast(null)} 
                className="text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-350"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              {toast.message}
            </p>

            {toast.type === 'error' && toast.currentValue !== undefined && (
              <>
                <div className="grid grid-cols-2 gap-2 p-2 bg-slate-50 dark:bg-black/20 rounded-lg">
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-semibold uppercase tracking-wider">Your Value</span>
                    <span className="font-extrabold text-slate-805 dark:text-white text-xs">{toast.currentValue}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-550 block font-semibold uppercase tracking-wider">Required Target</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-450 text-xs">{toast.requiredValue}</span>
                  </div>
                </div>
                <div className="text-left">
                  <span className="text-[9px] text-slate-450 dark:text-slate-500 block font-semibold uppercase tracking-wider">Corrective Action</span>
                  <p className="text-slate-655 dark:text-slate-400 leading-relaxed font-light text-[10px] mt-0.5">
                    {toast.correctiveGuidance}
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Challenges;
