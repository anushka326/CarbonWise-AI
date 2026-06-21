import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth, API_URL } from '../context/AuthContext';
import { Compass, ArrowUpRight, ArrowDownRight, TrendingDown, Leaf, Target, Award, Sparkles, Trophy } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CardSkeleton, ChartSkeleton } from '../components/Skeletons';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [todayLog, setTodayLog] = useState(null);
  const [todayScore, setTodayScore] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        
        // Parallel requests
        const [analyticsRes, todayRes] = await Promise.allSettled([
          axios.get(`${API_URL}/carbon/analytics`),
          axios.get(`${API_URL}/carbon/log/${todayStr}`)
        ]);

        if (analyticsRes.status === 'fulfilled') {
          setData(analyticsRes.value.data);
        }

        if (todayRes.status === 'fulfilled' && todayRes.value.data.hasLog) {
          setTodayLog(todayRes.value.data.log);
          setTodayScore(todayRes.value.data.scoreInfo);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 text-left max-w-7xl mx-auto">
        <div className="h-8 bg-slate-200 dark:bg-[#223026] rounded w-1/4 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  const hasLogs = data && data.dailyEmissions && data.dailyEmissions.length > 0;

  // Chart Styling Constants
  const COLORS = ['#2E7D32', '#A5D6A7', '#4CAF50', '#81C784'];
  const DARK_COLORS = ['#3E8E41', '#81C784', '#1E4620', '#C8E6C9'];
  const isDark = document.body.classList.contains('dark');
  const activePalette = isDark ? DARK_COLORS : COLORS;

  return (
    <div className="space-y-8 text-left max-w-7xl mx-auto">
      
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center space-x-2.5">
            <Compass className="w-8 h-8 text-forest dark:text-sage" />
            <span>Sustainability Dashboard</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-1">
            Hi {user?.name || 'there'}, see your carbon reduction trends and ecological footprints.
          </p>
        </div>
        <div className="flex space-x-3">
          <Link
            to="/calculator"
            className="px-4 py-2.5 bg-forest hover:bg-forest-dark text-white rounded-xl text-sm font-semibold transition-all smooth-hover shadow-sm"
          >
            Log Today's Habits
          </Link>
          <Link
            to="/coach"
            className="px-4 py-2.5 bg-mint hover:bg-mint/80 text-forest dark:bg-forest/20 dark:text-sage dark:hover:bg-forest/30 rounded-xl text-sm font-semibold transition-all"
          >
            Consult AI Coach
          </Link>
        </div>
      </div>

      {!hasLogs ? (
        <div className="glass-card p-12 text-center max-w-2xl mx-auto flex flex-col items-center justify-center space-y-4 border-dashed border-2 border-slate-200 dark:border-[#223026]">
          <Leaf className="w-16 h-16 text-slate-350 dark:text-slate-600 animate-bounce" />
          <h2 className="text-xl font-bold text-slate-805 dark:text-white">Your sustainability log is empty</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md font-light leading-relaxed">
            CarbonWise AI helps you calculate, track, and reduce daily emissions. Make your first carbon calculator entry to construct your personalized dashboard.
          </p>
          <Link
            to="/calculator"
            className="inline-flex items-center space-x-2 px-5 py-3 bg-forest hover:bg-forest-dark text-white rounded-xl font-medium"
          >
            <span>Run First Calculator</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Main KPI Stats Grid (8 Cards for rich data overview) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Today's Footprint */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Today's Footprint</span>
                <span className="text-3xl font-black text-slate-800 dark:text-white block mt-1.5">
                  {todayLog ? `${todayLog.totalEmission.toFixed(1)}` : '0.0'}{' '}
                  <span className="text-sm font-medium text-slate-455 dark:text-slate-500">kg CO₂</span>
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-[#1E2C22] pt-2">
                {todayScore ? (
                  <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full flex items-center space-x-1 ${
                    todayScore.status === 'Excellent' || todayScore.status === 'Low Impact' ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-350' :
                    todayScore.status === 'Moderate Impact' ? 'bg-yellow-50 text-yellow-750 border-yellow-100 dark:bg-yellow-950/20 dark:text-yellow-350' :
                    todayScore.status === 'High Impact' ? 'bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-950/20 dark:text-orange-350' :
                    'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-350'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      todayScore.status === 'Excellent' || todayScore.status === 'Low Impact' ? 'bg-emerald-500' :
                      todayScore.status === 'Moderate Impact' ? 'bg-yellow-500' :
                      todayScore.status === 'High Impact' ? 'bg-orange-500' :
                      'bg-red-500'
                    }`} />
                    <span>{todayScore.status}</span>
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">Not logged today</span>
                )}
                <span className="text-[10px] text-slate-400 font-light">Goal: {user?.carbonGoal || 5} kg</span>
              </div>
            </div>
 
            {/* Card 2: Weekly Average & Trend */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Weekly Average</span>
                <span className="text-3xl font-black text-slate-800 dark:text-white block mt-1.5">
                  {data.kpis.weeklyAverage.toFixed(1)}{' '}
                  <span className="text-sm font-medium text-slate-455 dark:text-slate-500">kg CO₂</span>
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-[#1E2C22] pt-2 text-[10px]">
                <span className="text-slate-450 dark:text-slate-500">Trend:</span>
                <div>
                  {data.kpis.emissionTrend === 'Increasing' && (
                    <span className="text-red-600 dark:text-red-400 font-bold flex items-center">
                      <span className="mr-0.5">⬆</span> Increasing
                    </span>
                  )}
                  {data.kpis.emissionTrend === 'Decreasing' && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                      <span className="mr-0.5">⬇</span> Decreasing
                    </span>
                  )}
                  {data.kpis.emissionTrend === 'Stable' && (
                    <span className="text-slate-500 dark:text-slate-400 font-bold flex items-center">
                      <span className="mr-0.5">➡</span> Stable
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Card 3: Sustainability Score & Streak */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Sustainability Score</span>
                <span className="text-3xl font-black text-slate-800 dark:text-white block mt-1.5">
                  {data.kpis.sustainabilityScore || 75}{' '}
                  <span className="text-xs font-normal text-slate-455 dark:text-slate-550">/ 100</span>
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-[#1E2C22] pt-2 text-[10px]">
                <span className="text-slate-455 dark:text-slate-500 flex items-center">
                  🔥 Streak: <span className="font-bold text-orange-500 ml-1">{user?.streakCount || 0} days</span>
                </span>
                <span className={`font-bold ${
                  data.kpis.sustainabilityScoreTrend === 'Improving' ? 'text-emerald-600 dark:text-emerald-400' :
                  data.kpis.sustainabilityScoreTrend === 'Declining' ? 'text-red-600 dark:text-red-400' :
                  'text-slate-500'
                }`}>
                  {data.kpis.sustainabilityScoreTrend}
                </span>
              </div>
            </div>

            {/* Card 4: Best/Worst & Highest/Improvement Category */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Eco Categories</span>
                <div className="text-[10px] text-slate-700 dark:text-slate-350 flex justify-between">
                  <span>🔺 Highest Contributor:</span>
                  <span className="font-bold text-red-600 dark:text-red-405">{data.kpis.topRecurringSource}</span>
                </div>
                <div className="text-[10px] text-slate-700 dark:text-slate-350 flex justify-between">
                  <span>🌱 Biggest Improvement:</span>
                  <span className="font-bold text-emerald-650 dark:text-emerald-400">{data.kpis.biggestImprovementCategory}</span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-[#1E2C22] pt-2 text-[10px]">
                <span className="text-slate-450">Best: {data.kpis.bestDayValue} kg</span>
                <span className="text-slate-450">Worst: {data.kpis.worstDayValue} kg</span>
              </div>
            </div>

            {/* Card 5: Monthly Carbon Trend */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider block">Monthly Carbon Trend</span>
                <span className={`text-lg font-black block mt-2 ${
                  data.kpis.monthlyCarbonTrend?.includes('Improving') ? 'text-emerald-600 dark:text-emerald-400' :
                  data.kpis.monthlyCarbonTrend?.includes('Declining') ? 'text-red-600 dark:text-red-400' :
                  'text-slate-700 dark:text-slate-300'
                }`}>
                  {data.kpis.monthlyCarbonTrend || 'Stable (0%)'}
                </span>
              </div>
              <p className="text-[9px] text-slate-400 font-light mt-1.5 border-t border-slate-100 dark:border-[#1E2C22] pt-2">
                Emissions change vs prior cycle
              </p>
            </div>

            {/* Card 6: Goal Achievement Percentage */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider block">Goal Achievement Rate</span>
                <span className="text-3xl font-black text-slate-800 dark:text-white block mt-1">
                  {data.kpis.goalAchievementPercentage || 0}%
                </span>
              </div>
              {/* Progress bar */}
              <div className="mt-3 border-t border-slate-100 dark:border-[#1E2C22] pt-2">
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
                    style={{ width: `${data.kpis.goalAchievementPercentage || 0}%` }}
                  />
                </div>
                <span className="text-[8px] text-slate-400 font-light block mt-1">
                  Logged days under daily goal limit
                </span>
              </div>
            </div>

            {/* Card 7: Real-World Sustainability Impact */}
            <div className="glass-card p-6 flex flex-col justify-between smooth-hover text-left bg-gradient-to-br from-white to-slate-50/20 dark:from-[#141C16] dark:to-transparent border border-slate-150 dark:border-[#223026]">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-555 uppercase tracking-wider block">Real-World Equivalents</span>
                <div className="grid grid-cols-3 gap-1 mt-2 text-center">
                  <div className="bg-slate-50 dark:bg-[#1B2A20] p-1 rounded-lg">
                    <span className="text-xs block">🌳</span>
                    <span className="text-[9px] font-extrabold text-slate-700 dark:text-slate-350">{user?.sustainabilityStats?.treesEquivalent?.toFixed(1) || 0}</span>
                    <span className="text-[7px] text-slate-400 block font-light">trees</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#1B2A20] p-1 rounded-lg">
                    <span className="text-xs block">🚗</span>
                    <span className="text-[9px] font-extrabold text-slate-700 dark:text-slate-350">{user?.sustainabilityStats?.kmsAvoided?.toFixed(0) || 0}</span>
                    <span className="text-[7px] text-slate-400 block font-light">km</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#1B2A20] p-1 rounded-lg">
                    <span className="text-xs block">💡</span>
                    <span className="text-[9px] font-extrabold text-slate-700 dark:text-slate-350">{user?.sustainabilityStats?.kwhSaved?.toFixed(0) || 0}</span>
                    <span className="text-[7px] text-slate-400 block font-light">kWh</span>
                  </div>
                </div>
              </div>
              <div className="text-[8px] text-slate-400 font-light border-t border-slate-100 dark:border-[#1E2C22] pt-1.5 mt-1 text-center">
                Total CO₂ saved: {user?.sustainabilityStats?.totalCarbonSaved?.toFixed(1) || 0} kg
              </div>
            </div>

            {/* Card 8: Eco Score Points (Points card style) */}
            <div className="points-card-gradient p-6 rounded-2xl flex flex-col justify-between transform hover:scale-[1.02] transition-all duration-300 shadow-md text-left">
              <div>
                <span className="text-[10px] font-bold text-white/90 uppercase tracking-wider block">Accumulated Eco Score</span>
                <span className="text-4xl font-black block mt-2">
                  🏆 {user?.points || 0} <span className="text-xs font-semibold text-white/90">pts</span>
                </span>
              </div>
              <div className="text-[9px] text-white/90 font-light mt-2.5">
                Earned by claiming daily green challenges
              </div>
            </div>

          </div>

          {/* Core Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Chart 1: Daily emission line graph */}
            <div className="lg:col-span-8 glass-card p-6 h-[380px] flex flex-col smooth-hover">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-sm font-semibold tracking-tight text-slate-800 dark:text-white">Daily Footprint Trends</h3>
                  <p className="text-[10px] text-slate-400 font-light">Breakdown of transport, electricity, water, and food</p>
                </div>
                <span className="text-[10px] px-2.5 py-1 bg-slate-50 dark:bg-[#1C251F] border border-slate-100 dark:border-[#2A392F] rounded-lg">
                  Last 30 entries
                </span>
              </div>
              
              <div className="flex-1 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.dailyEmissions} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#223026' : '#F1F1F1'} />
                    <XAxis dataKey="date" stroke="#94A3B8" tickLine={false} />
                    <YAxis stroke="#94A3B8" tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: isDark ? '#141C16' : '#FFFFFF', 
                        borderColor: isDark ? '#223026' : '#E2E8F0',
                        color: isDark ? '#ECEFEF' : '#1E293B',
                        borderRadius: '12px'
                      }} 
                    />
                    <Legend iconType="circle" />
                    <Line type="monotone" dataKey="total" name="Total (kg)" stroke="#2E7D32" strokeWidth={2.5} activeDot={{ r: 6 }} dot={false} />
                    <Line type="monotone" dataKey="transport" name="Transport" stroke="#A5D6A7" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="electricity" name="Electricity" stroke="#F59E0B" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="water" name="Water" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Category distribution pie chart */}
            <div className="lg:col-span-4 glass-card p-6 h-[380px] flex flex-col smooth-hover">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-slate-800 dark:text-white">Category Distribution</h3>
                <p className="text-[10px] text-slate-400 font-light">Proportions of emission contributors</p>
              </div>
              
              <div className="flex-1 w-full text-xs relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categoryDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {data.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={activePalette[index % activePalette.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => `${value} kg CO₂`}
                      contentStyle={{ 
                        backgroundColor: isDark ? '#141C16' : '#FFFFFF', 
                        borderColor: isDark ? '#223026' : '#E2E8F0',
                        color: isDark ? '#ECEFEF' : '#1E293B',
                        borderRadius: '12px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Total text centered */}
                <div className="absolute text-center">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Top Source</div>
                  <div className="text-sm font-bold text-forest dark:text-sage mt-0.5">{data.kpis.topRecurringSource}</div>
                </div>
              </div>

              {/* Pie Legends */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-[#223026] text-xs">
                {data.categoryDistribution.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: activePalette[idx % activePalette.length] }}></span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{entry.name}: {entry.value.toFixed(0)} kg</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Secondary Stats Row: Weekly Bar Chart & Badges Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Chart 3: Weekly Emissions */}
            <div className="lg:col-span-6 glass-card p-6 h-[320px] flex flex-col smooth-hover">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-slate-800 dark:text-white">Weekly Average Emissions</h3>
                <p className="text-[10px] text-slate-400 font-light">Comparing average footprint (kg CO2) per week</p>
              </div>
              <div className="flex-1 w-full text-xs mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.weeklyEmissions} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#223026' : '#F1F1F1'} />
                    <XAxis dataKey="week" stroke="#94A3B8" tickLine={false} />
                    <YAxis stroke="#94A3B8" tickLine={false} />
                    <Tooltip 
                      formatter={(value) => `${value} kg CO₂/day`}
                      contentStyle={{ 
                        backgroundColor: isDark ? '#141C16' : '#FFFFFF', 
                        borderColor: isDark ? '#223026' : '#E2E8F0',
                        color: isDark ? '#ECEFEF' : '#1E293B',
                        borderRadius: '12px'
                      }} 
                    />
                    <Bar dataKey="avg" name="Avg Emission" fill="#2E7D32" radius={[4, 4, 0, 0]}>
                      {data.weeklyEmissions.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === data.weeklyEmissions.length - 1 ? '#2E7D32' : '#A5D6A7'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quick Goals & Gamification overview */}
            <div className="lg:col-span-6 glass-card p-6 h-[320px] flex flex-col justify-between smooth-hover">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#223026] pb-2 text-left">
                  <h3 className="text-sm font-semibold tracking-tight text-forest dark:text-sage">Gamified Milestones</h3>
                  <Link to="/challenges" className="text-xs text-forest dark:text-sage font-bold hover:underline">
                    View Challenges →
                  </Link>
                </div>
                
                <div className="space-y-4 mt-4">
                  {/* Goal limit */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-[#151D18] rounded-xl">
                    <div className="flex items-center space-x-2.5">
                      <Target className="w-4 h-4 text-forest dark:text-sage" />
                      <span className="text-xs font-semibold">Active Daily Goal Limit</span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 bg-mint dark:bg-forest/20 text-forest dark:text-sage rounded-lg">
                      {user?.carbonGoal || 5} kg CO₂
                    </span>
                  </div>

                  {/* Badges preview */}
                  <div className="space-y-2 text-left">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">Badges Earned ({user?.badges?.length || 0})</span>
                    <div className="flex flex-wrap gap-2">
                      {user?.badges && user.badges.length > 0 ? (
                        user.badges.slice(0, 3).map((badge) => (
                          <span 
                            key={badge.name} 
                            className="inline-flex items-center space-x-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-955/20 dark:text-amber-350 dark:border-amber-900/35 rounded-xl text-[10px] font-bold"
                            title={badge.description}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>{badge.name}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 font-light">No badges unlocked yet. Start completing challenges!</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="text-[10px] text-slate-400 font-light text-center border-t border-slate-50 dark:border-[#1F2C23] pt-2">
                Need reduction suggestions? Call the AI Coach for automated strategies.
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;
