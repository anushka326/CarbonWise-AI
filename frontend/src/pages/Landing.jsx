import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Leaf, Shield, Award, Activity, Globe } from 'lucide-react';
import { LogoSvg } from '../components/Navbar';
import { motion } from 'framer-motion';

const Landing = () => {
  const { user } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="relative min-h-[80vh] flex flex-col justify-center py-6 sm:py-12 overflow-hidden">
      
      {/* Background Decorative Rings */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-forest/5 dark:bg-sage/5 rounded-full blur-3xl pointer-events-none"></div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
      >
        {/* Left Column (Content) */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 px-3 py-1 bg-mint text-forest dark:bg-forest/20 dark:text-sage rounded-full text-xs font-semibold tracking-wide">
            <Leaf className="w-3.5 h-3.5" />
            <span>AI-Powered Personal Footprint Tracking</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-800 dark:text-white leading-[1.1] tracking-tight">
            Meet <span className="text-forest dark:text-sage">CarbonWise AI</span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-xl font-light leading-relaxed">
            Measure your carbon footprint, understand your impact, and build a greener future with AI-powered sustainability insights. Track daily habits, earn badges, and join global reduction challenges.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-4 pt-2">
            <Link
              to={user ? "/calculator" : "/register"}
              className="flex items-center space-x-2 px-6 py-3.5 bg-forest hover:bg-forest-dark text-white rounded-xl font-medium shadow-sm transition-all smooth-hover"
            >
              <span>Calculate Footprint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={user ? "/dashboard" : "/login"}
              className="flex items-center justify-center px-6 py-3.5 bg-white dark:bg-[#141C16] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223026] rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-[#1B2A20] transition-colors"
            >
              View Dashboard
            </Link>
          </motion.div>

          {/* Quick core values */}
          <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100 dark:border-[#223026]">
            <div>
              <div className="text-2xl font-bold text-forest dark:text-sage">124.5k+</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">kg CO₂ Saved</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-forest dark:text-sage">12.4k+</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">Active Citizens</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-forest dark:text-sage">84.2k+</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">Challenges Logged</div>
            </div>
          </motion.div>
        </div>

        {/* Right Column (Illustration/Visualization) */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-5 flex justify-center items-center"
        >
          <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
            
            {/* Spinning orbit ring */}
            <div className="absolute inset-0 border-2 border-dashed border-forest/15 dark:border-sage/15 rounded-full animate-[spin_50s_linear_infinite]"></div>
            
            {/* Inner slower orbit ring */}
            <div className="absolute inset-8 border border-dotted border-forest/30 dark:border-sage/30 rounded-full animate-[spin_30s_linear_infinite_reverse]"></div>
            
            {/* Custom logo Earth illustration */}
            <div className="relative z-10 w-60 h-60 sm:w-80 sm:h-80 bg-white/70 dark:bg-[#111913]/70 backdrop-blur-md rounded-full border border-slate-100 dark:border-[#223026] flex items-center justify-center shadow-xl">
              <LogoSvg className="w-40 h-40 sm:w-56 sm:h-56 animate-[pulse_6s_ease-in-out_infinite]" />
            </div>

            {/* Float badges around the earth */}
            <div className="absolute top-12 left-6 bg-white dark:bg-[#141C16] p-3 rounded-xl border border-slate-100 dark:border-[#223026] shadow-md flex items-center space-x-2 animate-[bounce_5s_ease-in-out_infinite]">
              <Leaf className="w-4 h-4 text-forest dark:text-sage" />
              <span className="text-[10px] font-semibold">AI Coach</span>
            </div>
            
            <div className="absolute bottom-16 right-0 bg-white dark:bg-[#141C16] p-3 rounded-xl border border-slate-100 dark:border-[#223026] shadow-md flex items-center space-x-2 animate-[bounce_4s_ease-in-out_infinite_1s]">
              <Award className="w-4 h-4 text-forest dark:text-sage" />
              <span className="text-[10px] font-semibold">Streaks</span>
            </div>
            
            <div className="absolute bottom-6 left-12 bg-white dark:bg-[#141C16] p-3 rounded-xl border border-slate-100 dark:border-[#223026] shadow-md flex items-center space-x-2 animate-[bounce_6s_ease-in-out_infinite_2s]">
              <Activity className="w-4 h-4 text-forest dark:text-sage" />
              <span className="text-[10px] font-semibold">0g CO₂ Bike</span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Feature Summary Section */}
      <div className="mt-20 pt-10 border-t border-slate-100 dark:border-[#223026]">
        <h2 className="text-center text-xs font-semibold tracking-widest text-slate-450 dark:text-slate-500 uppercase mb-8">
          The CarbonWise Framework
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-6 flex flex-col items-start text-left">
            <div className="w-10 h-10 rounded-lg bg-mint dark:bg-forest/20 flex items-center justify-center text-forest dark:text-sage mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold mb-2">1. Precision Calculator</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              Track carbon outputs across Transport, Electricity, AC usage, Water, and Diet. Our calculator uses transparent parameters to detail your footprint.
            </p>
          </div>
          
          <div className="glass-card p-6 flex flex-col items-start text-left">
            <div className="w-10 h-10 rounded-lg bg-mint dark:bg-forest/20 flex items-center justify-center text-forest dark:text-sage mb-4">
              <Leaf className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold mb-2">2. AI-Coach Projections</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              Get direct tips from Gemini AI. Analyze weekly patterns, receive daily offsets, and obtain customized goals based on your historical behavior.
            </p>
          </div>

          <div className="glass-card p-6 flex flex-col items-start text-left">
            <div className="w-10 h-10 rounded-lg bg-mint dark:bg-forest/20 flex items-center justify-center text-forest dark:text-sage mb-4">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold mb-2">3. Habit Gamification</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              Complete sustainability challenges. Earn points and level-up your streaks to unlock milestone badges like Green Warrior or Planet Protector.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Landing;
