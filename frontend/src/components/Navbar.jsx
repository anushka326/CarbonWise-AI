import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, LogOut, Menu, X, Leaf, Award, Compass, Calculator, User as UserIcon } from 'lucide-react';

// New lotus-style overlapping leaves logo based on the user's uploaded image
export const LogoSvg = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      {/* Soft gradients for the lotus leaf logo */}
      <linearGradient id="lotusTop" x1="50" y1="0" x2="50" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C8E6C9" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#4CAF50" stopOpacity="0.75" />
      </linearGradient>
      
      <linearGradient id="lotusMid" x1="50" y1="0" x2="50" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#81C784" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#2E7D32" stopOpacity="0.75" />
      </linearGradient>

      <linearGradient id="lotusBottom" x1="50" y1="0" x2="50" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D4E157" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#689F38" stopOpacity="0.75" />
      </linearGradient>
      
      {/* Base almond leaf shape path template */}
      {/* M50 50 C38 35 38 10 50 2 C62 10 62 35 50 50 Z */}
    </defs>

    {/* Stacking order: back-to-front to create beautiful overlapping translucent layers */}
    
    {/* 1. Central Top Leaf (Pointing straight up) */}
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusTop)" 
    />
    
    {/* 2. Flanking Upper Leaves (Angle 25) */}
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusTop)" 
      transform="rotate(-25, 50, 50)" 
    />
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusTop)" 
      transform="rotate(25, 50, 50)" 
    />

    {/* 3. Middle Leaves (Angle 55) */}
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusMid)" 
      transform="rotate(-55, 50, 50)" 
    />
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusMid)" 
      transform="rotate(55, 50, 50)" 
    />

    {/* 4. Horizontal Outer Leaves (Angle 85) */}
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusMid)" 
      transform="rotate(-85, 50, 50)" 
    />
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusMid)" 
      transform="rotate(85, 50, 50)" 
    />

    {/* 5. Lower Diagonal Leaves (Angle 115) */}
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusBottom)" 
      transform="rotate(-115, 50, 50)" 
    />
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusBottom)" 
      transform="rotate(115, 50, 50)" 
    />

    {/* 6. Lowest Base Leaves (Angle 142) */}
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusBottom)" 
      transform="rotate(-142, 50, 50)" 
    />
    <path 
      d="M50 50 C38 34 38 8 50 0 C62 8 62 34 50 50 Z" 
      fill="url(#lotusBottom)" 
      transform="rotate(142, 50, 50)" 
    />
  </svg>
);

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load and apply theme
  useEffect(() => {
    const isDark = localStorage.getItem('dark_theme') === 'true' || 
                   (!('dark_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(isDark);
    if (isDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    localStorage.setItem('dark_theme', nextDark);
    if (nextDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: Compass },
    { name: 'Calculator', path: '/calculator', icon: Calculator },
    { name: 'AI Coach', path: '/coach', icon: Leaf },
    { name: 'Challenges', path: '/challenges', icon: Award },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#0C120D]/80 backdrop-blur-md border-b border-slate-100 dark:border-[#223026] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-2.5">
              <LogoSvg className="w-8 h-8" />
              <div className="text-left">
                <span className="text-lg font-bold text-slate-800 dark:text-white tracking-tight leading-none block">
                  CarbonWise <span className="text-forest dark:text-sage font-semibold">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-550 font-light block -mt-0.5">
                  Track. Reduce. Sustain.
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links (with filled active icons) */}
          {user && (
            <div className="hidden md:flex space-x-1 items-center">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-mint/80 text-forest dark:bg-forest/25 dark:text-sage shadow-sm border border-forest/10 dark:border-sage/10' 
                        : 'text-slate-655 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-[#152319]'
                    }`}
                  >
                    <Icon 
                      className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-105' : ''}`} 
                      fill={isActive ? "currentColor" : "none"} 
                    />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Right Side Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-[#1B2A20] transition-colors"
              aria-label="Toggle Theme"
            >
              {dark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-4 border-l border-slate-150 dark:border-[#223026] pl-4">
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-705 dark:text-slate-300">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-forest dark:text-sage font-semibold">
                    🏆 {user.points} pts
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3.5 py-2 bg-slate-50 hover:bg-red-50 hover:text-red-655 dark:bg-[#1B2A20] dark:hover:bg-red-950/20 text-slate-600 dark:text-slate-350 rounded-xl text-sm font-semibold transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-slate-600 dark:text-slate-350 text-sm font-semibold hover:text-forest dark:hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-forest hover:bg-forest-dark text-white rounded-xl text-sm font-semibold transition-colors duration-200 shadow-sm"
                >
                  Join Platform
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center space-x-2 md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-455 hover:bg-slate-155 dark:hover:bg-[#1C2C21] transition-colors"
            >
              {dark ? <Sun className="w-5 h-5 text-amber-450" /> : <Moon className="w-5 h-5" />}
            </button>
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-[#1C2C21] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 dark:border-[#223026] bg-white dark:bg-[#0C120D] px-4 pt-2 pb-4 space-y-1">
          {user ? (
            <>
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                      isActive 
                        ? 'bg-mint text-forest dark:bg-forest/20 dark:text-sage' 
                        : 'text-slate-655 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-[#152319]'
                    }`}
                  >
                    <Icon className="w-5 h-5" fill={isActive ? "currentColor" : "none"} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
              <div className="border-t border-slate-100 dark:border-[#223026] my-2 pt-2">
                <div className="px-4 py-2">
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-300">{user.name}</div>
                  <div className="text-xs text-forest dark:text-sage">🏆 {user.points} points | 🔥 Streak: {user.streakCount} days</div>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center space-x-3 px-4 py-3 text-red-650 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-base font-semibold transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 text-slate-600 dark:text-slate-300 font-semibold border border-slate-150 dark:border-[#223026] rounded-xl"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 bg-forest hover:bg-forest-dark text-white font-semibold rounded-xl"
              >
                Join Platform
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
