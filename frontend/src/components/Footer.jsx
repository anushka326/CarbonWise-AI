import React from 'react';
import { LogoSvg } from './Navbar';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-[#080D09] border-t border-slate-100 dark:border-[#1F2C23] py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <LogoSvg className="w-6 h-6" />
            <span className="text-sm font-semibold text-slate-800 dark:text-white">
              CarbonWise <span className="text-forest dark:text-sage font-medium">AI</span>
            </span>
          </div>
          <div className="text-center text-xs text-slate-400 dark:text-slate-500 font-light max-w-md">
            "The greatest threat to our planet is the belief that someone else will save it." <br className="hidden sm:inline" />
            — Robert Swan. Build a greener tomorrow starting today.
          </div>
          <div className="text-xs text-slate-400 dark:text-slate-500">
            © {new Date().getFullYear()} CarbonWise AI. Track. Reduce. Sustain.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
