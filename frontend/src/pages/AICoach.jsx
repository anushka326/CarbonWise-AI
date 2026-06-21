import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { Leaf, RefreshCw, Send, ArrowRight, Zap, Car, Coffee, HelpCircle, ShieldCheck } from 'lucide-react';
import { CoachSkeleton } from '../components/Skeletons';

const AICoach = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState(null);
  const [error, setError] = useState(null);

  const fetchSuggestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const res = await axios.post(`${API_URL}/ai/coach`, { date: todayStr });
      setSuggestions(res.data);
    } catch (err) {
      console.error("Error fetching AI suggestions:", err);
      setError("Unable to communicate with the AI Coach. Please make sure you have logged data first.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const getSourceIcon = (source) => {
    const src = (source || '').toLowerCase();
    if (src.includes('transport') || src.includes('car') || src.includes('travel')) {
      return <Car className="w-5 h-5 text-amber-500" />;
    }
    if (src.includes('electric') || src.includes('ac') || src.includes('air conditioning')) {
      return <Zap className="w-5 h-5 text-yellow-500" />;
    }
    return <Leaf className="w-5 h-5 text-forest" />;
  };

  return (
    <div className="space-y-8 text-left max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center space-x-2">
            <Leaf className="w-8 h-8 text-forest dark:text-sage" />
            <span>AI Sustainability Coach</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-1">
            Get personalized carbon observations and real-world reduction targets powered by Gemini AI.
          </p>
        </div>
        <button
          onClick={fetchSuggestions}
          disabled={loading}
          className="flex items-center space-x-1.5 px-4 py-2 bg-slate-50 border border-slate-200 dark:bg-[#1B2A20] dark:border-[#223026] text-slate-700 dark:text-slate-200 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Coach</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Chat Assistant Panel */}
        <div className="lg:col-span-8 space-y-6">
          {loading ? (
            <CoachSkeleton />
          ) : error ? (
            <div className="glass-card p-8 text-center space-y-4">
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={fetchSuggestions}
                className="px-4 py-2 bg-forest hover:bg-forest-dark text-white rounded-xl text-xs font-semibold"
              >
                Retry Request
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Message bubble from Coach */}
              <div className="flex items-start space-x-3.5">
                <div className="w-10 h-10 rounded-full bg-mint dark:bg-forest/20 flex items-center justify-center text-forest dark:text-sage font-bold shrink-0 border border-forest/10">
                  CW
                </div>
                <div className="glass-card p-6 flex-1 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#223026] pb-2">
                    <span className="text-xs font-bold text-slate-450 dark:text-slate-550 uppercase tracking-wide">Coach Insights</span>
                    <span className="text-[10px] text-slate-400">CarbonWise Coach v1.2</span>
                  </div>

                  {/* Key observation */}
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-light">
                    {suggestions.keyObservation}
                  </p>

                  {/* Priority Action Highlight */}
                  {suggestions.priorityAction && (
                    <div className="p-4 bg-orange-50/50 dark:bg-orange-950/10 border-l-4 border-l-orange-500 rounded-r-xl border border-y-slate-150 border-r-slate-150 dark:border-y-[#223026] dark:border-r-[#223026] text-left space-y-1.5">
                      <div className="text-[10px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">🔥 Priority Action for Today</div>
                      <div className="text-xs font-semibold text-slate-805 dark:text-white leading-relaxed">
                        {suggestions.priorityAction}
                      </div>
                    </div>
                  )}

                  {/* Source Flag */}
                  <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-[#151D18] rounded-xl border border-slate-150/50 dark:border-[#223026]">
                    <div className="p-2 bg-white dark:bg-[#0C120D] rounded-lg">
                      {getSourceIcon(suggestions.highestEmissionSource || suggestions.mainEmissionSource)}
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">Primary Contributor</div>
                      <div className="text-sm font-bold text-slate-808 dark:text-white flex justify-between items-center">
                        <span>{suggestions.highestEmissionSource || suggestions.mainEmissionSource}</span>
                        {suggestions.percentageContribution && (
                          <span className="text-[10px] bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300 px-2 py-0.5 rounded-full font-bold">
                            {suggestions.percentageContribution} of total
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions List */}
                  <div className="space-y-3 pt-2 text-left">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">Recommended Strategy</h4>
                    <ul className="space-y-3">
                      {suggestions.recommendedActions.map((action, idx) => (
                        <li key={idx} className="flex items-start space-x-3 text-xs text-slate-655 dark:text-slate-300 font-light leading-relaxed">
                          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-mint dark:bg-forest/20 text-forest dark:text-sage text-[10px] font-bold shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Daily Improvement Habits */}
                  {suggestions.dailyImprovementSuggestions && suggestions.dailyImprovementSuggestions.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-[#223026] text-left">
                      <h4 className="text-xs font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">Daily Improvement Habits</h4>
                      <ul className="space-y-3">
                        {suggestions.dailyImprovementSuggestions.map((item, idx) => (
                          <li key={idx} className="flex items-start space-x-3 text-xs text-slate-655 dark:text-slate-300 font-light leading-relaxed">
                            <span className="flex items-center justify-center w-5 h-5 rounded-lg bg-emerald-50 dark:bg-[#1E2E23] text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 font-bold">
                              ✓
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                </div>
              </div>

              {/* Chat Input Placeholder (For presentation elegance) */}
              <div className="glass-card p-3 flex items-center bg-slate-50/50 dark:bg-transparent">
                <input
                  type="text"
                  placeholder="Ask Coach details (e.g., 'How to cut AC costs?' or 'Vegan recipes')"
                  className="flex-1 px-4 py-2 bg-transparent text-slate-600 dark:text-slate-350 focus:outline-none text-xs font-light"
                  disabled
                />
                <button 
                  className="p-2 bg-forest/10 text-forest dark:bg-sage/10 dark:text-sage rounded-lg opacity-60 cursor-not-allowed"
                  disabled
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}
        </div>

        {/* Sidebar Projections & Forecasts */}
        {!loading && !error && suggestions && (
          <div className="lg:col-span-4 space-y-6">
            
            {/* Sustainability Score Gauge */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-forest dark:text-sage" />
                <h4 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider">Sustainability Score</h4>
              </div>
              <div className="flex items-center justify-center p-2">
                <div className="relative flex items-center justify-center">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle cx="48" cy="48" r="40" stroke="#F1F5F9" strokeWidth="8" fill="transparent" className="dark:stroke-[#223026]" />
                    <circle cx="48" cy="48" r="40" stroke="#2E7D32" strokeWidth="8" fill="transparent"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - (suggestions.sustainabilityScore || 75) / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-2xl font-black text-slate-800 dark:text-white">
                    {suggestions.sustainabilityScore || 75}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-slate-450 dark:text-slate-500 text-center font-light leading-relaxed">
                Based on your daily emission levels compared to your carbon goal limit.
              </p>
            </div>

            {/* Sustainability Grade Card */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#223026] pb-2">
                <h4 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider">Sustainability Grade</h4>
                <span className={`text-xl font-black px-3 py-1 rounded-xl shadow-sm ${
                  suggestions.sustainabilityGrade?.includes('A') ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                  suggestions.sustainabilityGrade === 'B' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                  suggestions.sustainabilityGrade === 'C' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-405' :
                  'bg-red-500/10 text-red-600 dark:text-red-400'
                }`}>
                  {suggestions.sustainabilityGrade || 'B'}
                </span>
              </div>
              {suggestions.gradeReason && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-light">
                  {suggestions.gradeReason}
                </p>
              )}
              {/* Transparency criteria */}
              <div className="text-[9px] text-slate-400 border-t border-slate-100 dark:border-[#223026] pt-2 space-y-1">
                <div className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Grading Scale:</div>
                <div className="grid grid-cols-2 gap-x-2">
                  <div>🏆 A+ : &le; 3.0 kg/day</div>
                  <div>🟢 A : 3.0 - 5.0 kg/day</div>
                  <div>🟢 B : 5.0 - 8.0 kg/day</div>
                  <div>🟡 C : 8.0 - 12.0 kg/day</div>
                  <div>🔴 D : &gt; 12.0 kg/day</div>
                </div>
              </div>
            </div>

            {/* What-If Analysis Scenarios */}
            {suggestions.whatIfAnalysis && suggestions.whatIfAnalysis.length > 0 && (
              <div className="glass-card p-6 space-y-4 bg-gradient-to-br from-white to-forest/5 dark:from-[#141C16] dark:to-forest/10 border border-forest/10">
                <div className="flex items-center space-x-2 border-b border-forest/10 dark:border-forest/20 pb-2">
                  <Leaf className="w-5 h-5 text-forest dark:text-sage" />
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">What-If Analysis</h4>
                </div>
                <ul className="space-y-3.5 text-xs text-slate-655 dark:text-slate-350 leading-relaxed font-light">
                  {suggestions.whatIfAnalysis.map((scenario, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-forest dark:text-sage font-bold select-none">•</span>
                      <span>{scenario}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Savings Estimate */}
            <div className="glass-card p-6 space-y-3 border-l-4 border-l-forest">
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest">
                Est. Carbon Savings
              </div>
              <p className="text-base font-bold text-slate-855 dark:text-white">
                {suggestions.estimatedCarbonSavings} <span className="text-[10px] text-slate-455 font-normal">/ week</span>
              </p>
              {suggestions.estimatedMonthlySavings && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-light mt-1">
                  Monthly projections: {suggestions.estimatedMonthlySavings}
                </p>
              )}
            </div>

            {/* Weekly Target limit */}
            {(suggestions.weeklyReductionTarget || suggestions.personalizedWeeklyGoal) && (
              <div className="glass-card p-6 space-y-3 border-l-4 border-l-emerald-500">
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest">
                  Weekly Goal
                </div>
                {suggestions.personalizedWeeklyGoal && (
                  <p className="text-xs font-bold text-forest dark:text-sage leading-relaxed mb-1.5">
                    🎯 {suggestions.personalizedWeeklyGoal}
                  </p>
                )}
                {suggestions.weeklyReductionTarget && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-450 font-light leading-relaxed">
                    Target: {suggestions.weeklyReductionTarget}
                  </p>
                )}
              </div>
            )}

            {/* Weekly trend summary */}
            <div className="glass-card p-6 space-y-3">
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest">
                Weekly Summary
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                {suggestions.weeklySummary}
              </p>
            </div>

            {/* Projections */}
            <div className="glass-card p-6 space-y-3">
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest">
                Future Projection
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                {suggestions.futureProjection}
              </p>
            </div>

            {/* Goal recommendation */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-forest dark:text-sage" />
                <h4 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider">Coach Daily Goal</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-455 font-light">
                We suggest tweaking your daily limit goal to:
              </p>
              <div className="text-center p-3 bg-mint/55 dark:bg-forest/15 rounded-xl border border-forest/10">
                <span className="text-2xl font-black text-forest dark:text-sage">
                  {suggestions.suggestedGoal} kg CO₂
                </span>
              </div>
              <p className="text-[10px] text-slate-450 text-center font-light">
                Update goal inside the Profile tab
              </p>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};

export default AICoach;
